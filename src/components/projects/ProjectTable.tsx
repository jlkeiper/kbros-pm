import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpDown } from "lucide-react";
import type { Project } from "../../lib/types";

interface ProjectTableProps {
  projects: Project[];
  taskCounts: Record<string, number>;
  blockerCounts: Record<string, number>;
}

type SortKey =
  | "name"
  | "status"
  | "priority"
  | "domain"
  | "last_activity"
  | "tasks"
  | "blockers";

const priorityOrder: Record<string, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const statusColors: Record<string, string> = {
  IN_PROGRESS: "text-green-400",
  PLANNING: "text-blue-400",
  PAUSED: "text-yellow-400",
  BLOCKED: "text-red-400",
  DEPLOYED: "text-emerald-400",
  TOOL: "text-purple-400",
  ARCHIVED: "text-neutral-400",
};

const priorityDotColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-green-500",
};

function formatRelativeDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export default function ProjectTable({
  projects,
  taskCounts,
  blockerCounts,
}: ProjectTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const sorted = [...projects].sort((a, b) => {
    const dir = sortAsc ? 1 : -1;
    switch (sortKey) {
      case "name":
        return dir * a.name.localeCompare(b.name);
      case "status":
        return dir * a.status.localeCompare(b.status);
      case "priority":
        return (
          dir *
          ((priorityOrder[a.priority] ?? 2) -
            (priorityOrder[b.priority] ?? 2))
        );
      case "domain":
        return dir * (a.domain ?? "").localeCompare(b.domain ?? "");
      case "last_activity": {
        const aTime = a.last_activity
          ? new Date(a.last_activity).getTime()
          : 0;
        const bTime = b.last_activity
          ? new Date(b.last_activity).getTime()
          : 0;
        return dir * (aTime - bTime);
      }
      case "tasks":
        return (
          dir * ((taskCounts[a.id] ?? 0) - (taskCounts[b.id] ?? 0))
        );
      case "blockers":
        return (
          dir *
          ((blockerCounts[a.id] ?? 0) - (blockerCounts[b.id] ?? 0))
        );
      default:
        return 0;
    }
  });

  const columns: { key: SortKey; label: string }[] = [
    { key: "name", label: "Name" },
    { key: "status", label: "Status" },
    { key: "priority", label: "Priority" },
    { key: "domain", label: "Domain" },
    { key: "last_activity", label: "Last Activity" },
    { key: "tasks", label: "Tasks" },
    { key: "blockers", label: "Blockers" },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/[0.06] bg-[#16213e]">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="cursor-pointer px-4 py-3 font-medium text-[#a0a0b8] transition-colors hover:text-[#eee]"
                onClick={() => handleSort(col.key)}
              >
                <span className="flex items-center gap-1">
                  {col.label}
                  <ArrowUpDown
                    className={`h-3.5 w-3.5 ${sortKey === col.key ? "text-[#e94560]" : ""}`}
                  />
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((project) => (
            <tr
              key={project.id}
              className="border-b border-white/[0.06] transition-colors last:border-b-0 hover:bg-[#16213e]"
            >
              <td className="px-4 py-3">
                <Link
                  to={`/projects/${project.id}`}
                  className="font-medium text-[#eee] hover:text-[#e94560]"
                >
                  {project.name}
                </Link>
              </td>
              <td className="min-w-[110px] whitespace-nowrap px-4 py-3">
                <span
                  className={
                    statusColors[project.status] ?? "text-neutral-400"
                  }
                >
                  {project.status === "IN_PROGRESS" ? "In Progress" : project.status.replace("_", " ")}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${priorityDotColors[project.priority] ?? "bg-neutral-500"}`}
                  />
                  <span className="capitalize text-[#eee]">
                    {project.priority}
                  </span>
                </span>
              </td>
              <td className="px-4 py-3">
                {project.domain ? (
                  <a
                    href={`https://${project.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#e94560] hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {project.domain}
                  </a>
                ) : (
                  <span className="text-[#a0a0b8]">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-[#a0a0b8]">
                {formatRelativeDate(project.last_activity)}
              </td>
              <td className="px-4 py-3 text-[#eee]">
                {taskCounts[project.id] ?? 0}
              </td>
              <td className="px-4 py-3">
                {(blockerCounts[project.id] ?? 0) > 0 ? (
                  <span className="text-red-400">
                    {blockerCounts[project.id]}
                  </span>
                ) : (
                  <span className="text-[#a0a0b8]">0</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
