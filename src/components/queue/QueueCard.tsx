import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { WorkQueueItem, QueueStatus, TaskPriority } from "../../lib/types";

interface QueueCardProps {
  item: WorkQueueItem;
  onUpdate: (id: string, updates: Partial<WorkQueueItem>) => void;
}

const priorityDotColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-green-500",
};

const statusMoves: Record<string, { label: string; to: QueueStatus }[]> = {
  queued: [{ label: "Start", to: "in_progress" }],
  in_progress: [
    { label: "Back to Queue", to: "queued" },
    { label: "Complete", to: "done" },
  ],
  done: [{ label: "Reopen", to: "queued" }],
};

const priorityOptions = ["high", "medium", "low"] as const;

export default function QueueCard({ item, onUpdate }: QueueCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDescription, setEditDescription] = useState(
    item.description ?? "",
  );
  const [editPriority, setEditPriority] = useState<TaskPriority>(item.priority);

  function handleSave() {
    onUpdate(item.id, {
      title: editTitle,
      description: editDescription || null,
      priority: editPriority,
    });
    setExpanded(false);
  }

  const moves = statusMoves[item.status] ?? [];

  return (
    <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-3">
      <div
        className="flex cursor-pointer items-start gap-2"
        onClick={() => setExpanded(!expanded)}
      >
        <span
          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${priorityDotColors[item.priority] ?? "bg-neutral-500"}`}
        />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[#f0f0f0]">{item.title}</p>
          <div className="mt-1 flex items-center gap-2">
            {item.project_id && (
              <span className="rounded bg-[#2a2a2a] px-1.5 py-0.5 text-xs text-[#666]">
                Project
              </span>
            )}
            <span className="rounded-full bg-[#2a2a2a] px-1.5 py-0.5 text-xs text-[#666]">
              {item.assigned_to}
            </span>
          </div>
        </div>

        {expanded ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#666]" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-[#666]" />
        )}
      </div>

      {expanded && (
        <div className="mt-3 space-y-3 border-t border-[#2a2a2a] pt-3">
          <div className="flex gap-2">
            {moves.map((move) => (
              <button
                key={move.to}
                onClick={() => onUpdate(item.id, { status: move.to })}
                className="rounded bg-[#2a2a2a] px-2.5 py-1 text-xs text-[#f0f0f0] transition-colors hover:bg-[#3a3a3a]"
              >
                {move.label}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#666]">
              Title
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded border border-[#2a2a2a] bg-[#0f0f0f] px-3 py-2 text-sm text-[#f0f0f0] outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#666]">
              Description
            </label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={2}
              className="w-full rounded border border-[#2a2a2a] bg-[#0f0f0f] px-3 py-2 text-sm text-[#f0f0f0] outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#666]">
              Priority
            </label>
            <select
              value={editPriority}
              onChange={(e) =>
                setEditPriority(
                  e.target.value as (typeof priorityOptions)[number],
                )
              }
              className="w-full rounded border border-[#2a2a2a] bg-[#0f0f0f] px-3 py-2 text-sm text-[#f0f0f0] outline-none focus:border-amber-500"
            >
              {priorityOptions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setExpanded(false)}
              className="rounded px-3 py-1.5 text-sm text-[#666] transition-colors hover:text-[#f0f0f0]"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-amber-400"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
