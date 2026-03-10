import { useState } from "react";
import { Plus } from "lucide-react";
import type { Task, TaskPriority } from "../../lib/types";
import TaskRow from "./TaskRow";

interface TaskListProps {
  tasks: Task[];
  onAdd: (task: {
    title: string;
    description?: string;
    priority: TaskPriority;
    assigned_to?: string;
  }) => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
}

const priorityOptions = ["high", "medium", "low"] as const;

export default function TaskList({ tasks, onAdd, onUpdate }: TaskListProps) {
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
      priority: newPriority,
      assigned_to: newAssignee.trim() || undefined,
    });
    setNewTitle("");
    setNewDescription("");
    setNewPriority("medium");
    setNewAssignee("");
    setShowAddForm(false);
  }

  return (
    <div>
      <div className="rounded-lg border border-white/[0.06] bg-[#1a1a2e]">
        {tasks.length === 0 && !showAddForm && (
          <div className="px-4 py-8 text-center text-sm text-[#a0a0b8]">
            No tasks yet
          </div>
        )}

        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onUpdate={onUpdate} />
        ))}

        {showAddForm && (
          <div className="space-y-3 border-t border-white/[0.06] bg-[#16213e] px-4 py-4 first:border-t-0">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Title
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Task title..."
                className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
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
                className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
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
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  placeholder="Optional..."
                  className="w-full rounded border border-white/[0.06] bg-[#16213e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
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
                Add Task
              </button>
            </div>
          </div>
        )}
      </div>

      {!showAddForm && (
        <button
          onClick={() => setShowAddForm(true)}
          className="mt-3 flex items-center gap-1.5 rounded px-3 py-1.5 text-sm text-[#a0a0b8] transition-colors hover:text-[#e94560]"
        >
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      )}
    </div>
  );
}
