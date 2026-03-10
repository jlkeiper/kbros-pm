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
        <h2 className="text-lg font-semibold text-[#f0f0f0]">Work Queue</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          Add Directive
        </button>
      </div>

      {showAddForm && (
        <div className="mb-4 space-y-3 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#666]">
              Title
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Directive title..."
              className="w-full rounded border border-[#2a2a2a] bg-[#0f0f0f] px-3 py-2 text-sm text-[#f0f0f0] outline-none focus:border-amber-500"
              autoFocus
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#666]">
              Description
            </label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Optional description..."
              rows={2}
              className="w-full rounded border border-[#2a2a2a] bg-[#0f0f0f] px-3 py-2 text-sm text-[#f0f0f0] outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#666]">
                Priority
              </label>
              <select
                value={newPriority}
                onChange={(e) =>
                  setNewPriority(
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

            <div>
              <label className="mb-1 block text-xs font-medium text-[#666]">
                Assignee
              </label>
              <input
                type="text"
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                placeholder="Optional..."
                className="w-full rounded border border-[#2a2a2a] bg-[#0f0f0f] px-3 py-2 text-sm text-[#f0f0f0] outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="rounded px-3 py-1.5 text-sm text-[#666] transition-colors hover:text-[#f0f0f0]"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-amber-400"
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
                <h3 className="text-sm font-medium text-[#666]">
                  {col.label}
                </h3>
                <span className="rounded-full bg-[#2a2a2a] px-1.5 py-0.5 text-xs text-[#666]">
                  {columnItems.length}
                </span>
              </div>
              <div className="space-y-2">
                {columnItems.map((item) => (
                  <QueueCard key={item.id} item={item} onUpdate={onUpdate} />
                ))}
                {columnItems.length === 0 && (
                  <div className="rounded-lg border border-dashed border-[#2a2a2a] px-4 py-8 text-center text-xs text-[#666]">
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
