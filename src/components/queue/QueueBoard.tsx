import { useState } from "react";
import { Plus } from "lucide-react";
import type { WorkQueueItem, QueueStatus, TaskPriority } from "../../lib/types";
import QueueCard from "./QueueCard";

interface QueueBoardProps {
  items: WorkQueueItem[];
  onAdd: (item: {
    title: string;
    description?: string;
    project_id?: string;
    assigned_to?: string;
    priority?: TaskPriority;
  }) => void;
  onUpdate: (id: string, updates: Partial<WorkQueueItem>) => void;
}

const columns: { key: QueueStatus; label: string }[] = [
  { key: "queued", label: "Queued" },
  { key: "in_progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

const priorityOptions = ["high", "medium", "low"] as const;

export default function QueueBoard({
  items,
  onAdd,
  onUpdate,
}: QueueBoardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("medium");
  const [newAssignee, setNewAssignee] = useState("");

  function handleAdd() {
    if (!newTitle.trim()) return;
    onAdd({
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      assigned_to: newAssignee.trim() || undefined,
      priority: newPriority,
    });
    setNewTitle("");
    setNewDescription("");
    setNewPriority("medium");
    setNewAssignee("");
    setShowAddForm(false);
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#eee]">Work Queue</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 rounded bg-[#e94560] px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-[#ff6b81]"
        >
          <Plus className="h-4 w-4" />
          Add Directive
        </button>
      </div>

      {showAddForm && (
        <div className="mb-4 space-y-3 rounded-lg border border-white/[0.06] bg-[#16213e] p-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Title
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Directive title..."
              className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              autoFocus
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Description
            </label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Optional description..."
              rows={2}
              className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Priority
              </label>
              <select
                value={newPriority}
                onChange={(e) =>
                  setNewPriority(
                    e.target.value as (typeof priorityOptions)[number],
                  )
                }
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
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
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                placeholder="Optional..."
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="rounded px-3 py-1.5 text-sm text-[#a0a0b8] transition-colors hover:text-[#eee]"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              className="rounded bg-[#e94560] px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-[#ff6b81]"
            >
              Add
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        {columns.map((col) => {
          const columnItems = items.filter((i) => i.status === col.key);
          return (
            <div key={col.key}>
              <div className="mb-3 flex items-center gap-2">
                <h3 className="text-sm font-medium text-[#a0a0b8]">
                  {col.label}
                </h3>
                <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-xs text-[#a0a0b8]">
                  {columnItems.length}
                </span>
              </div>
              <div className="space-y-2">
                {columnItems.map((item) => (
                  <QueueCard key={item.id} item={item} onUpdate={onUpdate} />
                ))}
                {columnItems.length === 0 && (
                  <div className="rounded-lg border border-dashed border-white/[0.06] px-4 py-8 text-center text-xs text-[#a0a0b8]">
                    No items
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
