import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, Zap, AlertTriangle, Clock, ListTodo } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { AlertStrip } from "../components/shared/AlertStrip";
import ProjectCard from "../components/projects/ProjectCard";
import { useProjects } from "../hooks/useProjects";
import { useAllBlockers } from "../hooks/useBlockers";
import { useQueue } from "../hooks/useQueue";
import { useLatestReport } from "../hooks/useReports";
import { supabase } from "../lib/supabase";
import type { Task, SiteHealth, Idea } from "../lib/types";

function usePipelineSummary() {
  const [counts, setCounts] = useState({ total: 0, viable: 0, building: 0, deployed: 0 });
  useEffect(() => {
    async function fetch() {
      const { data } = await supabase.from("ideas").select("id, stage");
      if (data) {
        const ideas = data as Pick<Idea, "id" | "stage">[];
        setCounts({
          total: ideas.length,
          viable: ideas.filter((i) => i.stage === "viable" || i.stage === "planned").length,
          building: ideas.filter((i) => i.stage === "building").length,
          deployed: ideas.filter((i) => i.stage === "deployed").length,
        });
      }
    }
    fetch();
  }, []);
  return counts;
}

interface AlertItem {
  id: string;
  severity: "high" | "medium" | "low";
  message: string;
}

export default function DashboardPage() {
  const pipeline = usePipelineSummary();
  const { projects, loading: projectsLoading } = useProjects();
  const { blockers } = useAllBlockers();
  const { items: queueItems } = useQueue();
  const { report } = useLatestReport();

  const [taskCounts, setTaskCounts] = useState<Record<string, number>>({});
  const [blockerCounts, setBlockerCounts] = useState<Record<string, number>>({});
  const [healthStatuses, setHealthStatuses] = useState<Record<string, "up" | "down" | "unknown">>({});

  useEffect(() => {
    async function fetchTasks() {
      const { data } = await supabase
        .from("tasks")
        .select("id, project_id");
      if (data) {
        const counts: Record<string, number> = {};
        for (const t of data as Pick<Task, "id" | "project_id">[]) {
          if (t.project_id) {
            counts[t.project_id] = (counts[t.project_id] ?? 0) + 1;
          }
        }
        setTaskCounts(counts);
      }
    }

    async function fetchBlockerCounts() {
      const { data } = await supabase
        .from("blockers")
        .select("id, project_id")
        .is("resolved_at", null);
      if (data) {
        const counts: Record<string, number> = {};
        for (const b of data as { id: string; project_id: string | null }[]) {
          if (b.project_id) {
            counts[b.project_id] = (counts[b.project_id] ?? 0) + 1;
          }
        }
        setBlockerCounts(counts);
      }
    }

    async function fetchHealth() {
      const { data } = await supabase
        .from("site_health")
        .select("project_id, status_code, checked_at")
        .order("checked_at", { ascending: false });
      if (data) {
        const statuses: Record<string, "up" | "down" | "unknown"> = {};
        const seen = new Set<string>();
        for (const row of data as Pick<SiteHealth, "project_id" | "status_code" | "checked_at">[]) {
          const pid = row.project_id;
          if (pid && !seen.has(pid)) {
            seen.add(pid);
            if (row.status_code === null) {
              statuses[pid] = "unknown";
            } else if (row.status_code >= 200 && row.status_code < 400) {
              statuses[pid] = "up";
            } else {
              statuses[pid] = "down";
            }
          }
        }
        setHealthStatuses(statuses);
      }
    }

    fetchTasks();
    fetchBlockerCounts();
    fetchHealth();
  }, []);

  const veraStatus: "ok" | "error" | null = report
    ? (report.alerts && Array.isArray(report.alerts) && report.alerts.length > 0 ? "error" : "ok")
    : null;

  const alerts: AlertItem[] = [
    ...blockers.map((b) => ({
      id: `blocker-${b.id}`,
      severity: b.severity,
      message: b.description,
    })),
    ...(report?.alerts && Array.isArray(report.alerts)
      ? (report.alerts as { severity?: string; message?: string }[])
          .filter((a): a is { severity: string; message: string } => Boolean(a.severity && a.message))
          .map((a, i) => ({
            id: `vera-${i}`,
            severity: (a.severity === "high" || a.severity === "medium" || a.severity === "low" ? a.severity : "medium") as "high" | "medium" | "low",
            message: a.message,
          }))
      : []),
  ];

  const nonArchived = projects.filter((p) => p.status !== "ARCHIVED");
  const activeCount = projects.filter((p) => p.status === "IN_PROGRESS").length;
  const staleCount = projects.filter((p) => p.stale).length;
  const queuedCount = queueItems.filter((i) => i.status === "queued").length;

  const topQueueItems = queueItems
    .filter((i) => i.status === "queued")
    .slice(0, 3);

  const stats = [
    { label: "Total Projects", value: projects.length, icon: FolderKanban },
    { label: "Active", value: activeCount, icon: Zap },
    { label: "Stale", value: staleCount, icon: Clock },
    { label: "Open Blockers", value: blockers.length, icon: AlertTriangle },
    { label: "Queue Depth", value: queuedCount, icon: ListTodo },
  ];

  if (projectsLoading) {
    return (
      <AppLayout
        pageTitle="Dashboard"
        topBarProps={{ lastRunAt: report?.created_at ?? null, veraStatus }}
      >
        <div className="flex items-center justify-center py-20">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#e94560] border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      pageTitle="Dashboard"
      topBarProps={{ lastRunAt: report?.created_at ?? null, veraStatus }}
    >
      {alerts.length > 0 && (
        <div className="mb-6">
          <AlertStrip alerts={alerts} />
        </div>
      )}

      <Link
        to="/ideas"
        className="mb-6 flex items-center gap-3 rounded-lg border border-white/[0.06] bg-[#16213e] px-4 py-2.5 text-sm text-[#a0a0b8] transition-colors hover:border-white/10"
      >
        <span>💡 {pipeline.total} ideas in pipeline</span>
        <span className="text-white/20">|</span>
        <span>✅ {pipeline.viable} viable</span>
        <span className="text-white/20">|</span>
        <span>🚧 {pipeline.building} building</span>
        <span className="text-white/20">|</span>
        <span>🚀 {pipeline.deployed} deployed</span>
      </Link>

      <div className="mb-6 grid grid-cols-5 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-white/[0.06] bg-[#16213e] p-4"
          >
            <div className="mb-2 flex items-center gap-2 text-[#a0a0b8]">
              <stat.icon className="h-4 w-4" />
              <span className="text-xs font-medium">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-[#eee]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <h2 className="mb-4 text-lg font-semibold text-[#eee]">Projects</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {nonArchived.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              taskCount={taskCounts[project.id] ?? 0}
              blockerCount={blockerCounts[project.id] ?? 0}
              healthStatus={healthStatuses[project.id] ?? "unknown"}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#eee]">Work Queue</h2>
          <Link
            to="/queue"
            className="text-sm text-[#e94560] hover:text-[#ff6b81]"
          >
            View All
          </Link>
        </div>
        {topQueueItems.length === 0 ? (
          <p className="text-sm text-[#a0a0b8]">No queued items</p>
        ) : (
          <div className="space-y-2">
            {topQueueItems.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-white/[0.06] bg-[#16213e] p-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-[#eee]">
                    {item.title}
                  </p>
                  {item.assigned_to && (
                    <p className="text-xs text-[#a0a0b8]">{item.assigned_to}</p>
                  )}
                </div>
                <span className="rounded-full bg-[#e94560]/15 px-2 py-0.5 text-xs font-medium text-[#e94560]">
                  {item.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
