import { useDraggable } from "@dnd-kit/core";
import type { Idea } from "../../lib/types";

function formatCategory(cat: string | null): string {
  if (!cat) return '';
  return cat.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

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
      className={`min-w-[200px] cursor-grab rounded-lg border border-white/[0.06] bg-[#16213e] p-3 transition-shadow active:cursor-grabbing ${
        isDragging ? "z-50 opacity-50 shadow-lg" : "hover:border-white/10"
      }`}
      onClick={(e) => {
        if (!isDragging) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <p className="break-words text-sm font-medium text-[#eee]">{idea.name}</p>

      {idea.category && (
        <span className="mt-1.5 inline-block rounded bg-[#e94560]/10 px-1.5 py-0.5 text-xs text-[#e94560]">
          {formatCategory(idea.category)}
        </span>
      )}

      {idea.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-[#a0a0b8]">
          {idea.description}
        </p>
      )}
    </div>
  );
}
