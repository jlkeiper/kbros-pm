import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Plus } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Modal } from "../components/shared/Modal";
import ProjectTable from "../components/projects/ProjectTable";
import { useProjects, useCreateProject } from "../hooks/useProjects";
import { supabase } from "../lib/supabase";
import type { ProjectStatus, ProjectPriority } from "../lib/types";

const statusOptions: ProjectStatus[] = [
  "IN_PROGRESS",
  "PLANNING",
  "PAUSED",
  "BLOCKED",
  "DEPLOYED",
  "TOOL",
  "ARCHIVED",
];

const priorityOptions: ProjectPriority[] = ["high", "medium", "low"];

export default function ProjectsPage() {
  const { projects, loading, refetch } = useProjects();
  const { createProject, loading: creating } = useCreateProject();

  const [filterStatus, setFilterStatus] = useState<ProjectStatus | "all">("all");
  const [filterPriority, setFilterPriority] = useState<ProjectPriority | "all">("all");
  const [filterStale, setFilterStale] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formDomain, setFormDomain] = useState("");
  const [formRepo, setFormRepo] = useState("");
  const [formStatus, setFormStatus] = useState<ProjectStatus>("PLANNING");
  const [formPriority, setFormPriority] = useState<ProjectPriority>("medium");

  const [taskCounts, setTaskCounts] = useState<Record<string, number>>({});
  const [blockerCounts, setBlockerCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    async function fetchCounts() {
      const [tasksRes, blockersRes] = await Promise.all([
        supabase.from("tasks").select("id, project_id"),
        supabase.from("blockers").select("id, project_id").is("resolved_at", null),
      ]);

      if (tasksRes.data) {
        const tc: Record<string, number> = {};
        for (const t of tasksRes.data as { id: string; project_id: string | null }[]) {
          if (t.project_id) {
            tc[t.project_id] = (tc[t.project_id] ?? 0) + 1;
          }
        }
        setTaskCounts(tc);
      }

      if (blockersRes.data) {
        const bc: Record<string, number> = {};
        for (const b of blockersRes.data as { id: string; project_id: string | null }[]) {
          if (b.project_id) {
            bc[b.project_id] = (bc[b.project_id] ?? 0) + 1;
          }
        }
        setBlockerCounts(bc);
      }
    }
    fetchCounts();
  }, []);

  const filtered = projects.filter((p) => {
    if (filterStatus !== "all" && p.status !== filterStatus) return false;
    if (filterPriority !== "all" && p.priority !== filterPriority) return false;
    if (filterStale && !p.stale) return false;
    return true;
  });

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!formId.trim() || !formName.trim()) return;
    try {
      await createProject({
        id: formId.trim(),
        name: formName.trim(),
        description: formDescription.trim() || null,
        domain: formDomain.trim() || null,
        repo: formRepo.trim() || null,
        status: formStatus,
        priority: formPriority,
        primary_dev: null,
        stale: false,
        last_activity: null,
        highlights: [],
        target_date: null,
      } as Parameters<typeof createProject>[0]);
      setShowModal(false);
      resetForm();
      refetch();
    } catch {
      // error handled by hook
    }
  }

  function resetForm() {
    setFormId("");
    setFormName("");
    setFormDescription("");
    setFormDomain("");
    setFormRepo("");
    setFormStatus("PLANNING");
    setFormPriority("medium");
  }

  if (loading) {
    return (
      <AppLayout pageTitle="Projects">
        <div className="flex items-center justify-center py-20">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#e94560] border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout pageTitle="Projects">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as ProjectStatus | "all")}
            className="rounded border border-white/[0.06] bg-[#16213e] px-3 py-1.5 text-sm text-[#eee] outline-none focus:border-[#e94560]"
          >
            <option value="all">All Statuses</option>
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as ProjectPriority | "all")}
            className="rounded border border-white/[0.06] bg-[#16213e] px-3 py-1.5 text-sm text-[#eee] outline-none focus:border-[#e94560]"
          >
            <option value="all">All Priorities</option>
            {priorityOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 text-sm text-[#a0a0b8]">
            <input
              type="checkbox"
              checked={filterStale}
              onChange={(e) => setFilterStale(e.target.checked)}
              className="rounded accent-[#e94560]"
            />
            Stale only
          </label>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded bg-[#e94560] px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-[#ff6b81]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      <ProjectTable
        projects={filtered}
        taskCounts={taskCounts}
        blockerCounts={blockerCounts}
      />

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title="New Project"
      >
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              ID (slug)
            </label>
            <input
              type="text"
              value={formId}
              onChange={(e) => setFormId(e.target.value)}
              placeholder="my-project"
              required
              className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Name
            </label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="My Project"
              required
              className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Description
            </label>
            <textarea
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Optional description..."
              rows={2}
              className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Domain
              </label>
              <input
                type="text"
                value={formDomain}
                onChange={(e) => setFormDomain(e.target.value)}
                placeholder="example.com"
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Repo
              </label>
              <input
                type="text"
                value={formRepo}
                onChange={(e) => setFormRepo(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Status
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as ProjectStatus)}
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Priority
              </label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as ProjectPriority)}
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              >
                {priorityOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
              className="rounded px-3 py-1.5 text-sm text-[#a0a0b8] transition-colors hover:text-[#eee]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded bg-[#e94560] px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-[#ff6b81] disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
