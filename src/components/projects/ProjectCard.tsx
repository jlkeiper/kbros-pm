import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, ListTodo, Clock, Target } from "lucide-react";
import type { Project } from "../../lib/types";

interface ProjectCardProps {
  project: Project;
  taskCount: number;
  blockerCount: number;
  healthStatus: "up" | "down" | "unknown";
}

function formatTargetDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const statusColors: Record<string, string> = {
  IN_PROGRESS: "bg-green-500/20 text-green-400",
  PLANNING: "bg-blue-500/20 text-blue-400",
  PAUSED: "bg-yellow-500/20 text-yellow-400",
  BLOCKED: "bg-red-500/20 text-red-400",
  DEPLOYED: "bg-emerald-500/20 text-emerald-400",
  TOOL: "bg-purple-500/20 text-purple-400",
  ARCHIVED: "bg-neutral-500/20 text-neutral-400",
};

const priorityColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-green-500",
};

const healthDotColors: Record<string, string> = {
  up: "bg-green-500",
  down: "bg-red-500",
  unknown: "bg-neutral-500",
};

function formatRelativeDate(dateStr: string | null): string {
  if (!dateStr) return "No activity";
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

export default function ProjectCard({
  project,
  taskCount,
  blockerCount,
  healthStatus,
}: ProjectCardProps) {
  const borderClass =
    blockerCount > 0
      ? "border-l-red-500"
      : project.stale
        ? "border-l-amber-500"
        : "border-l-transparent";

  return (
    <Link
      to={`/projects/${project.id}`}
      className={`block rounded-lg border border-white/[0.06] bg-[#16213e] p-4 border-l-2 ${borderClass} hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 transition-all duration-150`}
    >
      <div className="mb-2 flex items-center justify-between">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[project.status] ?? "bg-neutral-500/20 text-neutral-400"}`}
        >
          {project.status.replace("_", " ")}
        </span>
        <span
          className={`h-2.5 w-2.5 rounded-full ${priorityColors[project.priority] ?? "bg-neutral-500"}`}
          title={`${project.priority} priority`}
        />
      </div>

      <h3 className="mb-1 text-lg font-semibold text-[#eee]">
        {project.name}
      </h3>

      {project.domain && (
        <div className="mb-1 flex items-center gap-1.5 text-sm text-[#a0a0b8]">
          <span
            className={`h-2 w-2 rounded-full ${healthDotColors[healthStatus]}`}
          />
          <span>{project.domain}</span>
        </div>
      )}

      {project.description && (
        <p className="mb-2 line-clamp-2 text-sm text-[#a0a0b8]">
          {project.description}
        </p>
      )}

      {project.highlights && project.highlights.length > 0 && (
        <div className="mb-3 space-y-0.5">
          {project.highlights.slice(0, 3).map((h, i) => (
            <p key={i} className="text-xs text-[#a0a0b8]">
              <span className="mr-1.5">&#8226;</span>{h}
            </p>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 text-xs text-[#a0a0b8]">
        <span className="flex items-center gap-1">
          <ListTodo className="h-3.5 w-3.5" />
          {taskCount}
        </span>
        {blockerCount > 0 ? (
          <span className="flex items-center gap-1 text-red-400">
            <AlertTriangle className="h-3.5 w-3.5" />
            {blockerCount}
          </span>
        ) : (
          <span className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            0
          </span>
        )}
        {project.target_date && (
          <span className="flex items-center gap-1">
            <Target className="h-3.5 w-3.5" />
            {formatTargetDate(project.target_date)}
          </span>
        )}
        <span className="ml-auto flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {formatRelativeDate(project.last_activity)}
        </span>
      </div>
    </Link>
  );
}
