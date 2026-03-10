import { useState } from "react";
import { AppLayout } from "../components/layout/AppLayout";
import { Badge } from "../components/shared/Badge";
import { useReports } from "../hooks/useReports";

export default function ReportsPage() {
  const [filter, setFilter] = useState<"full" | "all">("all");
  const { reports, loading } = useReports(filter);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [showRawIds, setShowRawIds] = useState<Set<string>>(new Set());

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleRaw(id: string) {
    setShowRawIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  if (loading) {
    return (
      <AppLayout pageTitle="Vera Reports">
        <div className="flex items-center justify-center py-20">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#e94560] border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout pageTitle="Vera Reports">
      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={() => setFilter("all")}
          className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
            filter === "all"
              ? "bg-[#e94560] text-black"
              : "text-[#a0a0b8] hover:text-[#eee]"
          }`}
        >
          All Runs
        </button>
        <button
          onClick={() => setFilter("full")}
          className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
            filter === "full"
              ? "bg-[#e94560] text-black"
              : "text-[#a0a0b8] hover:text-[#eee]"
          }`}
        >
          Full Runs Only
        </button>
      </div>

      {reports.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#a0a0b8]">No reports found</p>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-lg border border-white/[0.06] bg-[#16213e]"
            >
              <button
                onClick={() => toggleExpand(report.id)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm text-[#eee]">
                    {new Date(report.created_at).toLocaleString()}
                  </span>
                  <Badge
                    label={report.run_type}
                    variant={report.run_type === "full" ? "default" : "muted"}
                  />
                  {Array.isArray(report.alerts) && report.alerts.length > 0 && (
                    <Badge label={`${report.alerts.length} alerts`} variant="danger" />
                  )}
                </div>
                <span className="text-xs text-[#a0a0b8]">
                  {expandedIds.has(report.id) ? "Collapse" : "Expand"}
                </span>
              </button>

              {expandedIds.has(report.id) && (
                <div className="border-t border-white/[0.06] px-4 py-3 space-y-3">
                  {report.summary && (
                    <div>
                      <h4 className="mb-1 text-xs font-medium text-[#a0a0b8]">
                        Summary
                      </h4>
                      <p className="text-sm text-[#eee]">{report.summary}</p>
                    </div>
                  )}

                  {Array.isArray(report.alerts) && report.alerts.length > 0 && (
                    <div>
                      <h4 className="mb-1 text-xs font-medium text-[#a0a0b8]">
                        Alerts
                      </h4>
                      <div className="space-y-1">
                        {(report.alerts as { severity?: string; message?: string }[]).map(
                          (alert, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-2 rounded bg-red-500/10 px-3 py-1.5 text-xs"
                            >
                              {alert.severity && (
                                <Badge
                                  label={alert.severity}
                                  variant={
                                    alert.severity === "high"
                                      ? "danger"
                                      : alert.severity === "medium"
                                        ? "warning"
                                        : "muted"
                                  }
                                />
                              )}
                              <span className="text-red-400">
                                {alert.message ?? JSON.stringify(alert)}
                              </span>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => toggleRaw(report.id)}
                    className="text-xs text-[#e94560] hover:text-[#ff6b81]"
                  >
                    {showRawIds.has(report.id) ? "Hide Raw JSON" : "Show Raw JSON"}
                  </button>

                  {showRawIds.has(report.id) && (
                    <pre className="max-h-64 overflow-auto rounded bg-[#1a1a2e] p-3 text-xs text-[#a0a0b8]">
                      {JSON.stringify(report.raw, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
