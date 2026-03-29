import { useState, useRef, useEffect } from "react";
import {
  MoreHorizontal,
  Plus,
  X,
  Pencil,
  GripHorizontal,
  Search,
  Copy,
  ArrowRight,
  Layers,
  ArrowUpDown,
  Eye,
  EyeOff,
  ChevronRight,
  Check,
} from "lucide-react";
import { KanbanList as ListType, KanbanCard as CardType } from "@/types/kanban";
import { KanbanCardItem } from "./KanbanCard";
import {
  useSortable,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const listColorStore = new Map<string, string>();

const LIST_COLORS = [
  "#bfdbfe",
  "#bbf7d0",
  "#fde68a",
  "#fbcfe8",
  "#ddd6fe",
  "#a5f3fc",
];

function assignColor(listId: string, listIndex: number): string {
  if (listColorStore.has(listId)) return listColorStore.get(listId)!;
  const allAssigned = Array.from(listColorStore.values());
  const prevColor = listIndex > 0 ? allAssigned[allAssigned.length - 1] : null;
  let idx = listIndex % LIST_COLORS.length;
  if (LIST_COLORS[idx] === prevColor) {
    idx = (idx + 1) % LIST_COLORS.length;
  }
  listColorStore.set(listId, LIST_COLORS[idx]);
  return LIST_COLORS[idx];
}

type SortOption = "title" | "dueDate" | "priority";

interface KanbanListProps {
  list: ListType;
  listIndex: number;
  onAddCard: (listId: string, title: string) => void;
  onDeleteList: (listId: string) => void;
  onUpdateListTitle: (listId: string, title: string) => void;
  onEditCard: (card: CardType, listId: string) => void;
  onCopyList?: (listId: string) => void;
  onMoveList?: (listId: string) => void;
  onMoveAllCards?: (listId: string) => void;
  onSortCards?: (listId: string, sortBy: SortOption) => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  title: "A–Z",
  dueDate: "Date",
  priority: "Priority",
};

function MenuItem({
  icon: Icon,
  label,
  onClick,
  rightIcon: RightIcon,
  badge,
  danger,
  stopProp,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  rightIcon?: React.ElementType;
  badge?: string;
  danger?: boolean;
  stopProp: (e: React.PointerEvent) => void;
}) {
  return (
    <button
      onPointerDown={stopProp}
      onClick={onClick}
      className={`flex items-center w-full px-3 py-2 text-sm gap-2.5 text-left transition-colors
        ${danger
          ? "text-red-400 hover:bg-red-500/10"
          : "text-gray-200 hover:bg-white/10"
        }`}
    >
      <Icon className={`h-4 w-4 shrink-0 ${danger ? "text-red-400" : "text-gray-400"}`} />
      <span className="flex-1 leading-snug">{label}</span>
      {badge && (
        <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded-full text-gray-400">
          {badge}
        </span>
      )}
      {RightIcon && <RightIcon className="h-3.5 w-3.5 text-gray-500 shrink-0" />}
    </button>
  );
}

export function KanbanListColumn({
  list,
  listIndex,
  onAddCard,
  onDeleteList,
  onUpdateListTitle,
  onEditCard,
  onCopyList,
  onMoveList,
  onMoveAllCards,
  onSortCards,
}: KanbanListProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: list.id, data: { type: "list" } });

  const listBg = assignColor(list.id, listIndex);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? "none" : "transform 200ms cubic-bezier(0.2, 0, 0, 1)",
    backgroundColor: listBg,
  };

  const [isAddingCard, setIsAddingCard]     = useState(false);
  const [newCardTitle, setNewCardTitle]     = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle]           = useState(list.title);
  const [isDeleting, setIsDeleting]         = useState(false);

  const [showMenu, setShowMenu]       = useState(false);
  const [showSortSub, setShowSortSub] = useState(false);

  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [sortBy, setSortBy]           = useState<SortOption | null>(null);
  const [isWatching, setIsWatching]   = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchRef   = useRef<HTMLInputElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (isAddingCard) textareaRef.current?.focus(); }, [isAddingCard]);
  useEffect(() => { if (isSearching)  searchRef.current?.focus();   }, [isSearching]);

  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setShowMenu(false);
        setShowSortSub(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showMenu]);

  const displayCards = (() => {
    let cards = [...list.cards];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      cards = cards.filter((c) => c.title.toLowerCase().includes(q));
    }
    if (sortBy === "title") {
      cards.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "dueDate") {
      cards.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else if (sortBy === "priority") {
      const rank: Record<string, number> = { high: 0, medium: 1, low: 2 };
      cards.sort(
        (a, b) => (rank[a.priority ?? ""] ?? 3) - (rank[b.priority ?? ""] ?? 3)
      );
    }
    return cards;
  })();

  const closeMenu = () => { setShowMenu(false); setShowSortSub(false); };

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(list.id, newCardTitle.trim());
      setNewCardTitle("");
      setIsAddingCard(false);
    }
  };

  const handleTitleSave = () => {
    if (editTitle.trim()) onUpdateListTitle(list.id, editTitle.trim());
    setIsEditingTitle(false);
  };

  const handleDelete = () => {
    setIsDeleting(true);
    closeMenu();
    setTimeout(() => onDeleteList(list.id), 900);
  };

  const handleSort = (option: SortOption) => {
    const next = sortBy === option ? null : option;
    setSortBy(next);
    if (next) onSortCards?.(list.id, next);
    closeMenu();
  };

  const stopProp = (e: React.PointerEvent) => e.stopPropagation();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`
        flex flex-col rounded-xl border border-gray-200
        transition-all duration-[900ms] ease-in-out
        ${isDeleting
          ? "opacity-0 scale-90 w-0 min-w-0 mx-0 px-0 overflow-hidden"
          : isDragging
          ? "opacity-60 scale-95 shadow-2xl rotate-1 z-50 w-[272px] min-w-[272px] overflow-hidden"
          : "hover:shadow-lg w-[272px] min-w-[272px]"
        }
      `}
    >
      {/* ── Inner wrapper: NO overflow-hidden so dropdown escapes freely ── */}
      <div
        className={`flex flex-col h-full rounded-xl
          transition-opacity duration-500 ${isDeleting ? "opacity-0" : "opacity-100"}`}
      >

        {/* ── HEADER ─────────────────────────────────────────────────────────── */}
        <div
          {...listeners}
          className="flex items-center gap-1 px-3 py-2 rounded-t-xl
            cursor-grab active:cursor-grabbing hover:bg-black/5 select-none"
        >
          <GripHorizontal className="h-3.5 w-3.5 text-gray-400 shrink-0" />

          {isEditingTitle ? (
            <input
              autoFocus
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleTitleSave}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTitleSave();
                if (e.key === "Escape") setIsEditingTitle(false);
              }}
              onPointerDown={stopProp}
              className="font-semibold text-sm bg-white rounded px-2 py-1
                outline-none ring-2 ring-primary flex-1"
            />
          ) : (
            <span className="font-semibold text-sm flex-1 px-1 truncate">
              {list.title}
            </span>
          )}

          <div className="flex items-center gap-1 shrink-0">
            {sortBy && (
              <span className="text-[9px] font-semibold bg-black/10 px-1.5 py-0.5
                rounded-full text-gray-600 whitespace-nowrap">
                {SORT_LABELS[sortBy]}
              </span>
            )}

            <button
              onPointerDown={stopProp}
              onClick={() => { setEditTitle(list.title); setIsEditingTitle(true); }}
              className="p-1 rounded hover:bg-gray-200"
              title="Rename list"
            >
              <Pencil className="h-4 w-4" />
            </button>

            {/* ── THREE-DOT PANEL ──────────────────────────────────────────── */}
            <div className="relative" ref={menuWrapRef}>
              <button
                onPointerDown={stopProp}
                onClick={() => { setShowMenu((v) => !v); setShowSortSub(false); }}
                className="p-1 rounded hover:bg-gray-200"
                title="List actions"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>

              {showMenu && (
                <div
                  className="fixed z-[9999] w-60
                    bg-[#282b2e] rounded-xl shadow-2xl border border-white/10"
                  style={{
                    top: menuWrapRef.current
                      ? menuWrapRef.current.getBoundingClientRect().bottom + 8
                      : 0,
                    right: menuWrapRef.current
                      ? window.innerWidth - menuWrapRef.current.getBoundingClientRect().right
                      : 0,
                  }}
                >
                  {/* Panel header */}
                  <div className="flex items-center justify-between px-3 py-2.5
                    border-b border-white/10">
                    {showSortSub ? (
                      <button
                        onPointerDown={stopProp}
                        onClick={() => setShowSortSub(false)}
                        className="flex items-center gap-1 text-sm font-semibold
                          text-gray-300 hover:text-white"
                      >
                        <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                        Sort by
                      </button>
                    ) : (
                      <span className="text-sm font-semibold text-gray-100">
                        List actions
                      </span>
                    )}
                    <button
                      onPointerDown={stopProp}
                      onClick={closeMenu}
                      className="p-0.5 rounded hover:bg-white/10"
                    >
                      <X className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>

                  {showSortSub ? (
                    <div className="py-1">
                      {(
                        [
                          { label: "Title (A–Z)", value: "title"    as SortOption },
                          { label: "Due date",    value: "dueDate"  as SortOption },
                          { label: "Priority",    value: "priority" as SortOption },
                        ] as const
                      ).map(({ label, value }) => (
                        <button
                          key={value}
                          onPointerDown={stopProp}
                          onClick={() => handleSort(value)}
                          className="flex items-center justify-between w-full px-3 py-2
                            text-sm text-gray-200 hover:bg-white/10 transition-colors text-left"
                        >
                          {label}
                          {sortBy === value && (
                            <Check className="h-3.5 w-3.5 text-green-400 shrink-0" />
                          )}
                        </button>
                      ))}

                      {sortBy && (
                        <>
                          <div className="my-1 border-t border-white/10" />
                          <button
                            onPointerDown={stopProp}
                            onClick={() => { setSortBy(null); closeMenu(); }}
                            className="flex items-center w-full px-3 py-2 text-sm
                              text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            Clear sort
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="py-1">
                      <MenuItem
                        icon={Search}
                        label="Search cards"
                        stopProp={stopProp}
                        onClick={() => { closeMenu(); setIsSearching(true); }}
                      />
                      <MenuItem
                        icon={Plus}
                        label="Add card"
                        stopProp={stopProp}
                        onClick={() => { closeMenu(); setIsAddingCard(true); }}
                      />

                      <div className="my-1 border-t border-white/10" />

                      <MenuItem
                        icon={Copy}
                        label="Copy list"
                        stopProp={stopProp}
                        onClick={() => { onCopyList?.(list.id); closeMenu(); }}
                      />
                      <MenuItem
                        icon={ArrowRight}
                        label="Move list"
                        stopProp={stopProp}
                        onClick={() => { onMoveList?.(list.id); closeMenu(); }}
                      />
                      <MenuItem
                        icon={Layers}
                        label="Move all cards in this list"
                        stopProp={stopProp}
                        onClick={() => { onMoveAllCards?.(list.id); closeMenu(); }}
                      />

                      <div className="my-1 border-t border-white/10" />

                      <MenuItem
                        icon={ArrowUpDown}
                        label="Sort by..."
                        rightIcon={ChevronRight}
                        badge={sortBy ? SORT_LABELS[sortBy] : undefined}
                        stopProp={stopProp}
                        onClick={() => setShowSortSub(true)}
                      />
                      <MenuItem
                        icon={isWatching ? EyeOff : Eye}
                        label={isWatching ? "Unwatch" : "Watch"}
                        badge={isWatching ? "Watching" : undefined}
                        stopProp={stopProp}
                        onClick={() => { setIsWatching((v) => !v); closeMenu(); }}
                      />

                      <div className="my-1 border-t border-white/10" />

                      <MenuItem
                        icon={X}
                        label="Delete list"
                        danger
                        stopProp={stopProp}
                        onClick={handleDelete}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SEARCH BAR ─────────────────────────────────────────────────────── */}
        {isSearching && (
          <div className="px-2 pt-1.5 pb-0.5" onPointerDown={stopProp}>
            <div
              className="flex items-center gap-1.5 bg-white rounded-lg
                px-2 py-1.5 border border-gray-300 focus-within:ring-2 ring-primary"
            >
              <Search className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") { setSearchQuery(""); setIsSearching(false); }
                }}
                placeholder="Search cards..."
                className="flex-1 text-xs outline-none bg-transparent min-w-0"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-gray-400 hover:text-gray-600"
                  title="Clear"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
              <button
                onClick={() => { setSearchQuery(""); setIsSearching(false); }}
                className="text-gray-400 hover:text-gray-600 border-l border-gray-200 pl-1.5 ml-0.5"
                title="Close search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ── CARDS ──────────────────────────────────────────────────────────── */}
        <SortableContext
          items={list.cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex-1 overflow-y-auto px-2 pb-1 pt-1 space-y-2">
            {displayCards.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4 italic">
                {searchQuery.trim()
                  ? `No cards match "${searchQuery}"`
                  : "No cards yet"}
              </p>
            ) : (
              displayCards.map((card) => (
                <div key={card.id} onPointerDown={stopProp}>
                  <KanbanCardItem
                    card={card}
                    listId={list.id}
                    onEdit={(c) => onEditCard(c, list.id)}
                  />
                </div>
              ))
            )}
          </div>
        </SortableContext>

        {/* ── ADD CARD ───────────────────────────────────────────────────────── */}
        <div className="px-2 pb-2" onPointerDown={stopProp}>
          {isAddingCard ? (
            <div className="space-y-2">
              <textarea
                ref={textareaRef}
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAddCard();
                  }
                  if (e.key === "Escape") { setIsAddingCard(false); setNewCardTitle(""); }
                }}
                placeholder="Enter a title..."
                rows={2}
                className="w-full bg-white rounded-lg px-3 py-2 text-sm outline-none
                  border focus:ring-2 ring-primary resize-none"
              />
              <div className="flex gap-2 items-center">
                <button
                  onClick={handleAddCard}
                  className="bg-primary text-white px-3 py-1 rounded text-sm font-medium"
                >
                  Add card
                </button>
                <button
                  onClick={() => { setIsAddingCard(false); setNewCardTitle(""); }}
                  className="p-1 rounded hover:bg-black/10 text-gray-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsAddingCard(true)}
              className="flex items-center gap-1 text-sm hover:bg-black/5
                px-2 py-1.5 rounded w-full text-gray-600"
            >
              <Plus className="h-4 w-4" />
              Add a card
            </button>
          )}
        </div>

      </div>
    </div>
  );
}