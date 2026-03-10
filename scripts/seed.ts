import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { readFileSync } from "fs";
import { resolve } from "path";

// Load environment from .env.seed at project root
dotenv.config({ path: resolve(import.meta.dirname, "..", ".env.seed") });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.seed"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// ── Read seed files ──────────────────────────────────────────────────────────

const root = resolve(import.meta.dirname, "..");

const projectsSeed = JSON.parse(
  readFileSync(resolve(root, "projects-seed.json"), "utf-8")
);
const ideasSeed = JSON.parse(
  readFileSync(resolve(root, "ideas-seed.json"), "utf-8")
);

// ── Seed projects ────────────────────────────────────────────────────────────

async function seedProjects() {
  const projects = projectsSeed.projects.map(
    (p: {
      id: string;
      name: string;
      description?: string;
      domain?: string;
      repo?: string;
      status: string;
      priority: string;
      primaryDev?: string;
      stale?: boolean;
      lastActivity?: string;
    }) => ({
      id: p.id,
      name: p.name,
      description: p.description ?? null,
      domain: p.domain ?? null,
      repo: p.repo ?? null,
      status: p.status,
      priority: p.priority,
      primary_dev: p.primaryDev ?? null,
      stale: p.stale ?? false,
      last_activity: p.lastActivity ?? null,
    })
  );

  console.log(`Upserting ${projects.length} projects...`);
  const { error } = await supabase
    .from("projects")
    .upsert(projects, { onConflict: "id" });

  if (error) {
    console.error("Error upserting projects:", error.message);
    process.exit(1);
  }
  console.log(`  Done: ${projects.length} projects upserted.`);
}

// ── Seed blockers ────────────────────────────────────────────────────────────

async function seedBlockers() {
  // Collect all blockers from project seed data
  const blockers: { project_id: string; description: string; severity: string }[] = [];

  for (const p of projectsSeed.projects) {
    if (p.blockers && p.blockers.length > 0) {
      for (const text of p.blockers) {
        blockers.push({
          project_id: p.id,
          description: text,
          severity: "medium",
        });
      }
    }
  }

  if (blockers.length === 0) {
    console.log("No blockers to seed.");
    return;
  }

  // Delete existing blockers first to avoid duplicates on re-run
  console.log("Clearing existing blockers...");
  const { error: delError } = await supabase
    .from("blockers")
    .delete()
    .not("id", "is", null); // delete all rows

  if (delError) {
    console.error("Error clearing blockers:", delError.message);
    process.exit(1);
  }

  console.log(`Inserting ${blockers.length} blockers...`);
  const { error } = await supabase.from("blockers").insert(blockers);

  if (error) {
    console.error("Error inserting blockers:", error.message);
    process.exit(1);
  }
  console.log(`  Done: ${blockers.length} blockers inserted.`);
}

// ── Seed ideas ───────────────────────────────────────────────────────────────

function formatCategoryName(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function seedIdeas() {
  // Delete all existing ideas first (uuid PK, no natural key for upsert)
  console.log("Clearing existing ideas...");
  const { error: delError } = await supabase
    .from("ideas")
    .delete()
    .not("id", "is", null);

  if (delError) {
    console.error("Error clearing ideas:", delError.message);
    process.exit(1);
  }

  const ideas: {
    name: string;
    description: string | null;
    stage: string;
    category: string | null;
    notes: string | null;
    source: string | null;
  }[] = [];

  // Viable concepts
  for (const concept of ideasSeed.viableConcepts) {
    ideas.push({
      name: concept.name,
      description: concept.description ?? null,
      stage: concept.stage.toLowerCase(), // "Viable" -> "viable"
      category: null,
      notes: concept.notes ?? null,
      source: "seed",
    });
  }

  // Raw ideas by category
  for (const [slug, count] of Object.entries(ideasSeed.rawIdeas)) {
    ideas.push({
      name: formatCategoryName(slug),
      description: null,
      stage: "raw",
      category: slug,
      notes: `${count} ideas in this category`,
      source: "seed",
    });
  }

  console.log(`Inserting ${ideas.length} ideas (${ideasSeed.viableConcepts.length} viable, ${Object.keys(ideasSeed.rawIdeas).length} raw categories)...`);
  const { error } = await supabase.from("ideas").insert(ideas);

  if (error) {
    console.error("Error inserting ideas:", error.message);
    process.exit(1);
  }
  console.log(`  Done: ${ideas.length} ideas inserted.`);
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("=== KBros PM Seed Script ===\n");
  console.log(`Supabase URL: ${supabaseUrl}\n`);

  await seedProjects();
  await seedBlockers();
  await seedIdeas();

  console.log("\n=== Seed complete! ===");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
