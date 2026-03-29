import { useState } from "react";
import { Pencil, AlignLeft, CheckSquare, Clock, Flag, Paperclip, MessageSquare } from "lucide-react";
import { KanbanCard as CardType, PRIORITY_COLORS } from "@/types/kanban";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface KanbanCardProps {
  card: CardType;
  listId: string;
  onEdit: (card: CardType) => void;
}

export function KanbanCardItem({ card, listId, onEdit }: KanbanCardProps) {
  const [showEdit,   setShowEdit]   = useState(false);
  const [completed,  setCompleted]  = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card, listId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const checklistTotal = card.checklist?.length ?? 0;
  const checklistDone  = card.checklist?.filter((c) => c.completed).length ?? 0;

  const hasCover       = card.coverImage || card.coverColor;
  const attachCount    = card.attachments?.length ?? 0;
  const commentCount   = card.comments?.length    ?? 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseEnter={() => setShowEdit(true)}
      onMouseLeave={() => setShowEdit(false)}
      className={`
        relative group rounded-lg cursor-pointer
        border border-white/5
        bg-[#37353E]
        text-gray-200
        shadow-sm overflow-hidden
        transition-all duration-200 ease-out
        hover:shadow-lg hover:-translate-y-0.5 hover:bg-[#252529]
        ${isDragging ? "opacity-50 scale-95" : ""}
      `}
      onClick={() => onEdit(card)}
    >
      {/* ── COVER ─────────────────────────────────────────────────────── */}
      {hasCover && (
        <div className="w-full h-24 overflow-hidden shrink-0">
          {card.coverImage ? (
            <img
              src={card.coverImage}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{ backgroundColor: `hsl(${card.coverColor})` }}
            />
          )}
        </div>
      )}

      {/* ── CARD BODY ─────────────────────────────────────────────────── */}
      <div className="px-3 py-2">

        {/* CHECK */}
        <div
          className="absolute left-2 top-2 opacity-0 group-hover:opacity-100
            transition-all duration-200"
          style={{ top: hasCover ? "calc(6rem + 8px)" : "8px" }}
          onClick={(e) => {
            e.stopPropagation();
            setCompleted(!completed);
          }}
        >
          <div
            className={`h-5 w-5 rounded-full border-2 flex items-center justify-center
              ${completed ? "bg-green-500 border-green-500" : "border-gray-500"}`}
          >
            {completed && <span className="text-white text-xs">✓</span>}
          </div>
        </div>

        {/* Labels */}
        {(card.labels?.length ?? 0) > 0 && (
          <div className="flex gap-1 mb-1.5 flex-wrap ml-6">
            {card.labels!.map((label) => (
              <span
                key={label.id}
                className="h-2 w-10 rounded-full"
                style={{ backgroundColor: `hsl(${label.color})` }}
              />
            ))}
          </div>
        )}

        {/* Title */}
        <span
          className={`text-sm leading-snug block ml-6 ${
            completed ? "line-through text-gray-500" : ""
          }`}
        >
          {card.title}
        </span>

        {/* Badges */}
        <div className="flex items-center gap-2.5 mt-1.5 flex-wrap ml-6">
          {card.priority && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded text-white flex items-center gap-1"
              style={{ backgroundColor: `hsl(${PRIORITY_COLORS[card.priority]})` }}
            >
              <Flag className="h-2.5 w-2.5" />
              {card.priority}
            </span>
          )}

          {card.dueDate && (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(card.dueDate).toLocaleDateString()}
            </span>
          )}

          {card.description && (
            <AlignLeft className="h-3.5 w-3.5 text-gray-400" />
          )}

          {checklistTotal > 0 && (
            <span className="text-xs flex items-center gap-1">
              <CheckSquare className="h-3 w-3" />
              {checklistDone}/{checklistTotal}
            </span>
          )}

          {/* ── NEW badges ─────────────────────────────────────────────── */}
          {attachCount > 0 && (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Paperclip className="h-3 w-3" />
              {attachCount}
            </span>
          )}

          {commentCount > 0 && (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {commentCount}
            </span>
          )}
        </div>
      </div>

      {/* EDIT BUTTON */}
      <div
        className={`absolute top-1 right-1 ${
          showEdit ? "opacity-100 scale-100" : "opacity-0 scale-90"
        } transition-all duration-150`}
        style={{ top: hasCover ? "calc(6rem + 4px)" : "4px" }}
      >
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onEdit(card); }}
          className="p-1 rounded bg-[#2a2a2e] hover:bg-[#323238]"
        >
          <Pencil className="h-3 w-3 text-gray-300" />
        </button>
      </div>
    </div>
  );
}