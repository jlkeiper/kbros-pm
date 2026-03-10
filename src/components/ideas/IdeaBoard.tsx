import { useState } from "react";
import { DndContext, DragOverlay, closestCenter } from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import type { Idea, IdeaStage } from "../../lib/types";
import IdeaCard from "./IdeaCard";

function formatCategory(cat: string | null): string {
  if (!cat) return '';
  return cat.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

interface IdeaBoardProps {
  ideas: Idea[];
  onUpdateStage: (id: string, stage: IdeaStage) => void;
  onAdd: (idea: {
    name: string;
    description?: string;
    category?: string;
    stage?: IdeaStage;
  }) => void;
}

const stages: { key: IdeaStage; label: string }[] = [
  { key: "raw", label: "Raw" },
  { key: "scouted", label: "Scouted" },
  { key: "viable", label: "Viable" },
  { key: "planned", label: "Planned" },
  { key: "building", label: "Building" },
  { key: "deployed", label: "Deployed" },
];

function StageColumn({
  stage,
  label,
  ideas,
  onCardClick,
}: {
  stage: IdeaStage;
  label: string;
  ideas: Idea[];
  onCardClick: (idea: Idea) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[200px] min-w-[220px] w-[220px] rounded-lg border border-white/[0.06] bg-[#1a1a2e] p-3 transition-colors ${
        isOver ? "border-[#e94560]/50 bg-[#e94560]/5" : ""
      }`}
    >
      <div className="mb-3 flex items-center gap-2">
        <h3 className="text-sm font-medium text-[#a0a0b8]">{label}</h3>
        <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-xs text-[#a0a0b8]">
          {ideas.length}
        </span>
      </div>
      <div className="space-y-2">
        {ideas.map((idea) => (
          <IdeaCard
            key={idea.id}
            idea={idea}
            onClick={() => onCardClick(idea)}
          />
        ))}
      </div>
    </div>
  );
}

export default function IdeaBoard({
  ideas,
  onUpdateStage,
  onAdd,
}: IdeaBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newStage, setNewStage] = useState<IdeaStage>("raw");

  const activeIdea = activeId ? ideas.find((i) => i.id === activeId) : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const ideaId = String(active.id);
    const newStageValue = String(over.id) as IdeaStage;
    const idea = ideas.find((i) => i.id === ideaId);
    if (idea && idea.stage !== newStageValue) {
      onUpdateStage(ideaId, newStageValue);
    }
  }

  function handleAdd() {
    if (!newName.trim()) return;
    onAdd({
      name: newName.trim(),
      description: newDescription.trim() || undefined,
      category: newCategory.trim() || undefined,
      stage: newStage,
    });
    setNewName("");
    setNewDescription("");
    setNewCategory("");
    setNewStage("raw");
    setShowAddForm(false);
  }

  function handleCardClick(_idea: Idea) {
    // Placeholder for future detail view
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#eee]">Ideas Pipeline</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 rounded bg-[#e94560] px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-[#ff6b81]"
        >
          <Plus className="h-4 w-4" />
          Add Idea
        </button>
      </div>

      {showAddForm && (
        <div className="mb-4 space-y-3 rounded-lg border border-white/[0.06] bg-[#16213e] p-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
              Name
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Idea name..."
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
                Category
              </label>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Optional..."
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#a0a0b8]">
                Stage
              </label>
              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as IdeaStage)}
                className="w-full rounded border border-white/[0.06] bg-[#1a1a2e] px-3 py-2 text-sm text-[#eee] outline-none focus:border-[#e94560]"
              >
                {stages.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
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

      <DndContext
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-6 gap-3">
          {stages.map((stage) => (
            <StageColumn
              key={stage.key}
              stage={stage.key}
              label={stage.label}
              ideas={ideas.filter((i) => i.stage === stage.key)}
              onCardClick={handleCardClick}
            />
          ))}
        </div>

        <DragOverlay>
          {activeIdea ? (
            <div className="rounded-lg border border-[#e94560]/50 bg-[#16213e] p-3 shadow-xl">
              <p className="text-sm font-medium text-[#eee]">
                {activeIdea.name}
              </p>
              {activeIdea.category && (
                <span className="mt-1.5 inline-block rounded bg-[#e94560]/10 px-1.5 py-0.5 text-xs text-[#e94560]">
                  {formatCategory(activeIdea.category)}
                </span>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
