import { useState } from "react";
import { X } from "lucide-react";

interface Alert {
  id: string;
  severity: "high" | "medium" | "low";
  message: string;
}

interface AlertStripProps {
  alerts: Alert[];
}

const severityStyles: Record<string, string> = {
  high: "bg-red-500/15 text-red-400 border border-red-500/30",
  medium: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  low: "bg-gray-500/15 text-gray-400 border border-gray-500/30",
};

export function AlertStrip({ alerts }: AlertStripProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visibleAlerts = alerts.filter((a) => !dismissed.has(a.id));

  if (visibleAlerts.length === 0) return null;

  function dismiss(id: string) {
    setDismissed((prev) => new Set(prev).add(id));
  }

  const displayAlerts = visibleAlerts.slice(0, 3);
  const overflowCount = visibleAlerts.length - displayAlerts.length;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {displayAlerts.map((alert) => (
        <div
          key={alert.id}
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${severityStyles[alert.severity]}`}
        >
          <span>{alert.message}</span>
          <button
            onClick={() => dismiss(alert.id)}
            className="hover:opacity-70 transition-opacity"
            aria-label={`Dismiss alert: ${alert.message}`}
          >
            <X size={14} />
          </button>
        </div>
      ))}
      {overflowCount > 0 && (
        <span className="text-xs text-[#a0a0b8]">+ {overflowCount} more</span>
      )}
    </div>
  );
}
