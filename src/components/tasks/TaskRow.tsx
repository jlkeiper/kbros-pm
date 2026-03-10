import { useState } from "react";
import { ChevronDown, ChevronRight, Check } from "lucide-react";
import type { Task } from "../../lib/types";

interface TaskRowProps {
  task: Task;
  onUpdate: (id: string, updates: Partial<Task>) => void;
}

const priorityColors: Record<string, string> = {
  high: "bg-red-500/20 text-red-400",
  medium: "bg-[#e94560]/20 text-amber-400",
  low: "bg-green-500/20 text-green-400",
};

const statusOptions = ["open", "in_progress", "done", "cancelled"] as const;
const priorityOptions = ["high", "medium", "low"] as const;

export default function TaskRow({ task, onUpdate }: TaskRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(
    task.description ?? "",
  );
  const [editPriority, setEditPriority] = useState(task.priority);
  const [editAssignee, setEditAssignee] = useState(task.assigned_to ?? "");
  const [editStatus, setEditStatus] = useState(task.status);

  const isDone = task.status === "done";

  function handleCheckbox() {
    const newStatus = isDone ? "open" : "done";
    onUpdate(task.id, { status: newStatus });
  }

  function handleSave() {
    onUpdate(task.id, {
      title: editTitle,
      description: editDescription || null,
      priority: editPriority,
      assigned_to: editAssignee || null,
      status: editStatus,
    });
    setExpanded(false);
  }

  return (
    <div className="border-b border-white/[0.06] last:border-b-0">
      <div
        className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-[#16213e]"
        onClick={() => setExpanded(!expanded)}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleCheckbox();
          }}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
            isDone
              ? "border-green-500 bg-green-500/20 text-green-400"
              : "border-white/[0.06] hover:border-[#666]"
          }`}
        >
          {isDone && <Check className="h-3 w-3" />}
        </button>

        <span
          className={`flex-1 text-sm ${isDone ? "text-[#a0a0b8] line-through" : "text-[#eee]"}`}
        >
          {task.title}
        </span>

        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityColors[task.priority] ?? ""}`}
        >
          {task.priority}
        </span>

        {task.assigned_to && (
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-[#a0a0b8]">
            {task.assigned_to}
          </span>
        )}

        {expanded ? (
          <ChevronDown className="h-4 w-4 text-[#a0a0b8]" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[#a0a0b8]" />
        )}
      </div>

      {expanded && (
        <div className="space-y-3 border-t border-white/[0.06] bg-[#16213e] px-4 py-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Title
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Description
            </label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={3}
              className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Priority
              </label>
              <select
                value={editPriority}
                onChange={(e) =>
                  setEditPriority(
                    e.target.value as (typeof priorityOptions)[number],
                  )
                }
                className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              >
                {priorityOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Assignee
              </label>
              <input
                type="text"
                value={editAssignee}
                onChange={(e) => setEditAssignee(e.target.value)}
                className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Status
              </label>
              <select
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(
                    e.target.value as (typeof statusOptions)[number],
                  )
                }
                className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setExpanded(false)}
              className="rounded px-3 py-1.5 text-sm text-[#a0a0b8] transition-colors hover:text-[#eee]"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="rounded bg-[#e94560] px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-[#ff6b81]"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
