import { useDraggable } from "@dnd-kit/core";
import type { Idea } from "../../lib/types";

interface IdeaCardProps {
  idea: Idea;
  onClick: () => void;
}

export default function IdeaCard({ idea, onClick }: IdeaCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: idea.id,
    });

  const style = transform
    ? {
        transform: `translate(${transform.x}px, ${transform.y}px)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`cursor-grab rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-3 transition-shadow active:cursor-grabbing ${
        isDragging ? "z-50 opacity-50 shadow-lg" : "hover:border-[#3a3a3a]"
      }`}
      onClick={(e) => {
        if (!isDragging) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <p className="text-sm font-medium text-[#f0f0f0]">{idea.name}</p>

      {idea.category && (
        <span className="mt-1.5 inline-block rounded bg-amber-500/10 px-1.5 py-0.5 text-xs text-amber-500">
          {idea.category}
        </span>
      )}

      {idea.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-[#666]">
          {idea.description}
        </p>
      )}
    </div>
  );
}
