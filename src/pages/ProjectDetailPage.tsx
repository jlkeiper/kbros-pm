import { useState } from "react";
import type { FormEvent } from "react";
import { useParams, Link } from "react-router-dom";
import { Plus, CheckCircle2 } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import ProjectDetail from "../components/projects/ProjectDetail";
import TaskList from "../components/tasks/TaskList";
import { Badge } from "../components/shared/Badge";
import { useProject } from "../hooks/useProjects";
import { useTasks, useCreateTask, useUpdateTask } from "../hooks/useTasks";
import {
  useBlockers,
  useCreateBlocker,
  useResolveBlocker,
} from "../hooks/useBlockers";
import { useSiteHealth } from "../hooks/useSiteHealth";
import { useReports } from "../hooks/useReports";
import type { BlockerSeverity, Task } from "../lib/types";

export default function ProjectDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { project, loading: projectLoading } = useProject(id);
  const { tasks, refetch: refetchTasks } = useTasks(id);
  const { blockers, refetch: refetchBlockers } = useBlockers(id);
  const { createTask } = useCreateTask();
  const { updateTask } = useUpdateTask();
  const { createBlocker } = useCreateBlocker();
  const { resolveBlocker } = useResolveBlocker();
  const { healthChecks } = useSiteHealth(id);
  const { reports } = useReports();

  const [blockerDesc, setBlockerDesc] = useState("");
  const [blockerSeverity, setBlockerSeverity] = useState<BlockerSeverity>("medium");
  const [showBlockerForm, setShowBlockerForm] = useState(false);
  const [expandedReports, setExpandedReports] = useState<Set<string>>(new Set());
  const [showRawReports, setShowRawReports] = useState<Set<string>>(new Set());

  if (projectLoading || !project) {
    return (
      <AppLayout pageTitle={project?.name ?? "Project"}>
        <div className="flex items-center justify-center py-20">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#e94560] border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  async function handleAddTask(task: {
    title: string;
    description?: string;
    priority: Task["priority"];
    assigned_to?: string;
  }) {
    await createTask({
      project_id: id,
      title: task.title,
      description: task.description ?? null,
      status: "open",
      priority: task.priority,
      assigned_to: task.assigned_to ?? null,
    });
    refetchTasks();
  }

  async function handleUpdateTask(taskId: string, updates: Partial<Task>) {
    await updateTask(taskId, updates);
    refetchTasks();
  }

  async function handleAddBlocker(e: FormEvent) {
    e.preventDefault();
    if (!blockerDesc.trim()) return;
    await createBlocker({
      project_id: id,
      description: blockerDesc.trim(),
      severity: blockerSeverity,
    });
    setBlockerDesc("");
    setBlockerSeverity("medium");
    setShowBlockerForm(false);
    refetchBlockers();
  }

  async function handleResolve(blockerId: string) {
    await resolveBlocker(blockerId);
    refetchBlockers();
  }

  function toggleReport(reportId: string) {
    setExpandedReports((prev) => {
      const next = new Set(prev);
      if (next.has(reportId)) {
        next.delete(reportId);
      } else {
        next.add(reportId);
      }
      return next;
    });
  }

  function toggleRaw(reportId: string) {
    setShowRawReports((prev) => {
      const next = new Set(prev);
      if (next.has(reportId)) {
        next.delete(reportId);
      } else {
        next.add(reportId);
      }
      return next;
    });
  }

  const tasksContent = (
    <TaskList
      tasks={tasks}
      onAdd={handleAddTask}
      onUpdate={handleUpdateTask}
    />
  );

  const blockersContent = (
    <div>
      <div className="space-y-2">
        {blockers.length === 0 && !showBlockerForm && (
          <p className="py-8 text-center text-sm text-[#a0a0b8]">No blockers</p>
        )}
        {blockers.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#16213e] p-3"
          >
            <div className="flex items-center gap-3">
              <Badge
                label={b.severity}
                variant={
                  b.severity === "high"
                    ? "danger"
                    : b.severity === "medium"
                      ? "warning"
                      : "muted"
                }
              />
              <span
                className={`text-sm ${b.resolved_at ? "text-[#a0a0b8] line-through" : "text-[#eee]"}`}
              >
                {b.description}
              </span>
            </div>
            {!b.resolved_at && (
              <button
                onClick={() => handleResolve(b.id)}
                className="flex items-center gap-1 rounded px-2 py-1 text-xs text-green-400 transition-colors hover:bg-green-500/10"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Resolve
              </button>
            )}
          </div>
        ))}
      </div>

      {showBlockerForm ? (
        <form
          onSubmit={handleAddBlocker}
          className="mt-3 space-y-3 rounded-lg border border-white/[0.06] bg-[#16213e] p-4"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Description
            </label>
            <input
              type="text"
              value={blockerDesc}
              onChange={(e) => setBlockerDesc(e.target.value)}
              placeholder="Describe the blocker..."
              className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Severity
            </label>
            <select
              value={blockerSeverity}
              onChange={(e) => setBlockerSeverity(e.target.value as BlockerSeverity)}
              className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowBlockerForm(false)}
              className="rounded px-3 py-1.5 text-sm text-[#a0a0b8] transition-colors hover:text-[#eee]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-[#e94560] px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-[#ff6b81]"
            >
              Add Blocker
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowBlockerForm(true)}
          className="mt-3 flex items-center gap-1.5 rounded px-3 py-1.5 text-sm text-[#a0a0b8] transition-colors hover:text-[#e94560]"
        >
          <Plus className="h-4 w-4" />
          Add Blocker
        </button>
      )}
    </div>
  );

  const healthContent = (
    <div>
      {healthChecks.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#a0a0b8]">
          No health checks recorded
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.06] bg-[#16213e]">
              <tr>
                <th className="px-4 py-3 font-medium text-[#a0a0b8]">URL</th>
                <th className="px-4 py-3 font-medium text-[#a0a0b8]">Status</th>
                <th className="px-4 py-3 font-medium text-[#a0a0b8]">Checked At</th>
              </tr>
            </thead>
            <tbody>
              {healthChecks.map((hc) => (
                <tr
                  key={hc.id}
                  className="border-b border-white/[0.06] last:border-b-0"
                >
                  <td className="px-4 py-3 text-[#eee]">{hc.url}</td>
                  <td className="px-4 py-3">
                    {hc.status_code !== null ? (
                      <span
                        className={
                          hc.status_code >= 200 && hc.status_code < 400
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {hc.status_code}
                      </span>
                    ) : (
                      <span className="text-[#a0a0b8]">--</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#a0a0b8]">
                    {new Date(hc.checked_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const recentReports = reports.slice(0, 10);

  const veraContent = (
    <div>
      {recentReports.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#a0a0b8]">No reports yet</p>
      ) : (
        <div className="space-y-3">
          {recentReports.map((r) => (
            <div
              key={r.id}
              className="rounded-lg border border-white/[0.06] bg-[#16213e]"
            >
              <button
                onClick={() => toggleReport(r.id)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm text-[#a0a0b8]">
                    {new Date(r.created_at).toLocaleString()}
                  </span>
                  <Badge
                    label={r.run_type}
                    variant={r.run_type === "full" ? "default" : "muted"}
                  />
                </div>
                <span className="text-xs text-[#a0a0b8]">
                  {expandedReports.has(r.id) ? "Collapse" : "Expand"}
                </span>
              </button>
              {expandedReports.has(r.id) && (
                <div className="border-t border-white/[0.06] px-4 py-3 space-y-3">
                  {r.summary && (
                    <p className="text-sm text-[#eee]">{r.summary}</p>
                  )}
                  {Array.isArray(r.alerts) && r.alerts.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-medium text-[#a0a0b8]">
                        Alerts
                      </h4>
                      {(r.alerts as { severity?: string; message?: string }[]).map(
                        (a, i) => (
                          <div
                            key={i}
                            className="rounded bg-red-500/10 px-3 py-1.5 text-xs text-red-400"
                          >
                            {a.message ?? JSON.stringify(a)}
                          </div>
                        ),
                      )}
                    </div>
                  )}
                  <button
                    onClick={() => toggleRaw(r.id)}
                    className="text-xs text-[#e94560] hover:text-[#ff6b81]"
                  >
                    {showRawReports.has(r.id) ? "Hide Raw JSON" : "Show Raw JSON"}
                  </button>
                  {showRawReports.has(r.id) && (
                    <pre className="max-h-64 overflow-auto rounded bg-[#1a1a2e] p-3 text-xs text-[#a0a0b8]">
                      {JSON.stringify(r.raw, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <AppLayout pageTitle={project.name}>
      <div className="mb-4 text-sm text-[#a0a0b8]">
        <Link to="/projects" className="hover:text-[#eee] transition-colors">Projects</Link>
        <span className="mx-1.5">/</span>
        <span className="text-[#eee]">{project.name}</span>
      </div>
      <ProjectDetail
        project={project}
        tasksContent={tasksContent}
        blockersContent={blockersContent}
        healthContent={healthContent}
        veraContent={veraContent}
      />
    </AppLayout>
  );
}
