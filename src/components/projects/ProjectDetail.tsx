import { useState } from "react";
import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import type { Project } from "../../lib/types";

interface ProjectDetailProps {
  project: Project;
  tasksContent: ReactNode;
  blockersContent: ReactNode;
  healthContent: ReactNode;
  veraContent: ReactNode;
}

type Tab = "overview" | "tasks" | "blockers" | "health" | "vera";

const tabs: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "tasks", label: "Tasks" },
  { key: "blockers", label: "Blockers" },
  { key: "health", label: "Health" },
  { key: "vera", label: "Vera Notes" },
];

const statusColors: Record<string, string> = {
  IN_PROGRESS: "bg-green-500/20 text-green-400",
  PLANNING: "bg-blue-500/20 text-blue-400",
  PAUSED: "bg-yellow-500/20 text-yellow-400",
  BLOCKED: "bg-red-500/20 text-red-400",
  DEPLOYED: "bg-emerald-500/20 text-emerald-400",
  TOOL: "bg-purple-500/20 text-purple-400",
  ARCHIVED: "bg-neutral-500/20 text-neutral-400",
};

const priorityDotColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-green-500",
};

export default function ProjectDetail({
  project,
  tasksContent,
  blockersContent,
  healthContent,
  veraContent,
}: ProjectDetailProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  return (
    <div>
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-3">
          <h1 className="text-2xl font-bold text-[#eee]">
            {project.name}
          </h1>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[project.status] ?? "bg-neutral-500/20 text-neutral-400"}`}
          >
            {project.status.replace("_", " ")}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${priorityDotColors[project.priority] ?? "bg-neutral-500"}`}
            />
            <span className="text-sm capitalize text-[#a0a0b8]">
              {project.priority}
            </span>
          </span>
        </div>
        {project.primary_dev && (
          <p className="text-sm text-[#a0a0b8]">Dev: {project.primary_dev}</p>
        )}
      </div>

      <div className="mb-6 flex gap-1 border-b border-white/[0.06]">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "border-b-2 border-[#e94560] text-[#e94560]"
                : "text-[#a0a0b8] hover:text-[#eee]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div>
        {activeTab === "overview" && (
          <div className="space-y-6">
            {project.description && (
              <div>
                <h3 className="mb-2 text-sm font-medium text-[#a0a0b8]">
                  Description
                </h3>
                <p className="text-[#eee]">{project.description}</p>
              </div>
            )}

            {project.highlights && project.highlights.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-medium text-[#a0a0b8]">
                  Recent highlights
                </h3>
                <ul className="space-y-1">
                  {project.highlights.map((h, i) => (
                    <li key={i} className="text-sm text-[#a0a0b8]">
                      • {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {project.domain && (
                <div className="rounded-lg border border-white/[0.06] bg-[#16213e] p-4">
                  <h3 className="mb-1 text-sm font-medium text-[#a0a0b8]">
                    Domain
                  </h3>
                  <a
                    href={`https://${project.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[#e94560] hover:underline"
                  >
                    {project.domain}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              {project.repo && (
                <div className="rounded-lg border border-white/[0.06] bg-[#16213e] p-4">
                  <h3 className="mb-1 text-sm font-medium text-[#a0a0b8]">
                    Repository
                  </h3>
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[#e94560] hover:underline"
                  >
                    {project.repo.replace("https://github.com/", "")}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg border border-white/[0.06] bg-[#16213e] p-4">
                <h3 className="mb-1 text-sm font-medium text-[#a0a0b8]">
                  Created
                </h3>
                <p className="text-[#eee]">
                  {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#16213e] p-4">
                <h3 className="mb-1 text-sm font-medium text-[#a0a0b8]">
                  Updated
                </h3>
                <p className="text-[#eee]">
                  {new Date(project.updated_at).toLocaleDateString()}
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#16213e] p-4">
                <h3 className="mb-1 text-sm font-medium text-[#a0a0b8]">
                  Last Activity
                </h3>
                <p className="text-[#eee]">
                  {project.last_activity
                    ? new Date(project.last_activity).toLocaleDateString()
                    : "None"}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "tasks" && tasksContent}
        {activeTab === "blockers" && blockersContent}
        {activeTab === "health" && healthContent}
        {activeTab === "vera" && veraContent}
      </div>
    </div>
  );
}
