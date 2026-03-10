import { Circle } from "lucide-react";

interface TopBarProps {
  pageTitle: string;
  lastRunAt: string | null;
  veraStatus: "ok" | "error" | null;
}

function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffSeconds = Math.floor((now - then) / 1000);

  if (diffSeconds < 60) return "just now";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  return `${Math.floor(diffSeconds / 86400)}d ago`;
}

export function TopBar({ pageTitle, lastRunAt, veraStatus }: TopBarProps) {
  const dotColor =
    veraStatus === "ok"
      ? "text-green-500"
      : veraStatus === "error"
        ? "text-red-500"
        : "text-[#666]";

  return (
    <header className="fixed top-0 left-[240px] right-0 h-[56px] bg-[#1a1a1a] border-b border-[#2a2a2a] flex items-center justify-between px-6 z-10">
      <h2 className="text-lg font-semibold text-[#f0f0f0]">{pageTitle}</h2>

      <div className="flex items-center gap-2 text-sm">
        <span className="text-[#666]">Vera</span>
        <Circle size={8} className={`fill-current ${dotColor}`} />
        <span className="text-[#666]">
          {lastRunAt ? formatRelativeTime(lastRunAt) : "No data"}
        </span>
      </div>
    </header>
  );
}
