import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, MoreHorizontal, Plus, X, Palette } from "lucide-react";
import { Board, KanbanCard as CardType } from "@/types/kanban";
import { KanbanListColumn } from "@/components/KanbanList";
import { CardModal } from "@/components/CardModal";
import { BottomNav, ActivePanel } from "@/components/BottomNav";
import { BoardBackgroundPicker } from "@/components/BoardBackground";

import {
  DndContext,
  closestCenter,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core";

import {
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";

interface BoardViewProps {
  boards: Board[];
  onAddList: (boardId: string, title: string) => void;
  onDeleteList: (boardId: string, listId: string) => void;
  onUpdateListTitle: (boardId: string, listId: string, title: string) => void;
  onAddCard: (boardId: string, listId: string, title: string) => void;
  onUpdateCard: (boardId: string, listId: string, cardId: string, updates: Partial<CardType>) => void;
  onDeleteCard: (boardId: string, listId: string, cardId: string) => void;
  onMoveCard: (boardId: string, fromListId: string, toListId: string, cardId: string, overCardId: string | null) => void;
  onUpdateBoard: (boardId: string, updates: Record<string, unknown>) => void;
  onDeleteBoard: (boardId: string) => void;
  onMoveList: (boardId: string, oldIndex: number, newIndex: number) => void;
  onPanelsChange?: (panels: ActivePanel[]) => void;
}

export function BoardView({
  boards,
  onAddList,
  onDeleteList,
  onUpdateListTitle,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onMoveCard,
  onUpdateBoard,
  onDeleteBoard,
  onMoveList,
  onPanelsChange,
}: BoardViewProps) {
  const { boardId } = useParams();
  const navigate    = useNavigate();
  const board       = boards.find((b) => b.id === boardId);

  const [activeList,    setActiveList]    = useState<any>(null);
  const [activeCard,    setActiveCard]    = useState<any>(null);
  const [editingCard,   setEditingCard]   = useState<{ card: CardType; listId: string } | null>(null);
  const [showBoardMenu, setShowBoardMenu] = useState(false);
  const [showBgPicker,  setShowBgPicker]  = useState(false);
  const [isAddingList,  setIsAddingList]  = useState(false);
  const [newListTitle,  setNewListTitle]  = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const menuRef   = useRef<HTMLDivElement>(null);
  const bgRef     = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowBoardMenu(false);
      }
      if (bgRef.current && !bgRef.current.contains(event.target as Node)) {
        setShowBgPicker(false);
      }
    };
    if (showBoardMenu || showBgPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showBoardMenu, showBgPicker]);

  if (!board) return null;

  // ── Background style ────────────────────────────────────────────────────────
  const boardBgStyle: React.CSSProperties =
    board.backgroundType === "image" && board.backgroundImage
      ? { backgroundImage: `url(${board.backgroundImage})`, backgroundSize: "cover", backgroundPosition: "center" }
      : {
          background: `linear-gradient(135deg,
            hsl(${board.background}),
            hsl(${board.background} / 0.9),
            hsl(${board.background} / 0.7),
            hsl(${board.background} / 0.5)
          )`,
        };

  const handleDragStart = (event: any) => {
    const { active } = event;
    if (active.data.current?.type === "list") {
      setActiveList(board.lists.find((l: any) => l.id === active.id));
    }
    if (active.data.current?.type === "card") {
      setActiveCard(active.data.current.card);
    }
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over) { setActiveList(null); setActiveCard(null); return; }

    const activeData = active.data.current;
    const overData   = over.data.current;

    if (activeData?.type === "list") {
      if (active.id !== over.id) {
        const oldIndex = board.lists.findIndex((l: any) => l.id === active.id);
        const newIndex = board.lists.findIndex((l: any) => l.id === over.id);
        onMoveList(board.id, oldIndex, newIndex);
      }
      setActiveList(null);
      return;
    }

    if (activeData?.type === "card") {
      const fromListId  = activeData.listId;
      const toListId: string  = overData?.type === "card" ? overData.listId : over.id;
      const overCardId: string | null = overData?.type === "card" ? over.id : null;
      if (!toListId) return;
      onMoveCard(board.id, fromListId, toListId, active.id, overCardId);
    }
    setActiveCard(null);
  };

  const handleAddList = () => {
    if (newListTitle.trim()) {
      onAddList(board.id, newListTitle.trim());
      setNewListTitle("");
      setIsAddingList(false);
    }
  };

  return (
    <>
      <div className="flex-1 flex flex-col overflow-hidden" style={boardBgStyle}>

        {/* ── HEADER ── */}
        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 bg-black/20
          backdrop-blur-sm relative z-30 flex-wrap">
          <h1 className="font-bold text-base sm:text-lg text-white truncate max-w-[140px] sm:max-w-[280px] md:max-w-none">
            {board.title}
          </h1>
          <button
            onClick={() => onUpdateBoard(board.id, { starred: !board.starred })}
            className="p-1 hover:scale-110 transition shrink-0"
          >
            <Star className={`h-4 w-4 ${board.starred ? "fill-yellow-400 text-yellow-400" : "text-white/70"}`} />
          </button>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {/* Background picker */}
            <div className="relative" ref={bgRef}>
              <button
                onClick={() => { setShowBgPicker((v) => !v); setShowBoardMenu(false); }}
                className="bg-white/20 hover:bg-white/30 px-2 sm:px-3 py-1.5 rounded text-sm
                  text-white flex items-center gap-1.5 transition-colors"
                title="Change background"
              >
                <Palette className="h-4 w-4" />
                <span className="hidden sm:inline">Background</span>
              </button>
              {showBgPicker && (
                <BoardBackgroundPicker
                  currentBackground={board.background}
                  currentBackgroundType={board.backgroundType}
                  currentBackgroundImage={board.backgroundImage}
                  onSelectColor={(color) =>
                    onUpdateBoard(board.id, { background: color, backgroundType: "gradient", backgroundImage: undefined })
                  }
                  onSelectImage={(url) =>
                    onUpdateBoard(board.id, { backgroundImage: url, backgroundType: "image" })
                  }
                  onClose={() => setShowBgPicker(false)}
                />
              )}
            </div>

            {/* Board menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => { setShowBoardMenu(!showBoardMenu); setShowBgPicker(false); }}
                className="bg-white/20 hover:bg-white/30 p-1.5 sm:px-3 sm:py-1.5 rounded text-sm text-white transition-colors"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {showBoardMenu && (
                <div className="absolute right-0 top-full mt-1 bg-[#2c333a] rounded-md shadow-lg
                  border border-white/10 z-[100] w-44 py-1">
                  <button
                    onClick={() => { onDeleteBoard(board.id); navigate("/"); }}
                    className="w-full text-left px-4 py-2 text-sm text-white
                      hover:bg-white/10 transition-colors"
                  >
                    Delete board
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── LISTS ── */}
        <div ref={scrollRef} className="flex-1 overflow-x-auto overflow-y-hidden p-2 sm:p-4 pb-24">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={board.lists.map((l: any) => l.id)}
              strategy={horizontalListSortingStrategy}
            >
              <div className="flex gap-2 sm:gap-3 items-start h-full">
                {board.lists.map((list: any) => (
                  <KanbanListColumn
                    key={list.id}
                    list={list}
                    listIndex={board.lists.indexOf(list)}
                    onAddCard={(listId: string, title: string) => onAddCard(board.id, listId, title)}
                    onDeleteList={(listId: string) => onDeleteList(board.id, listId)}
                    onUpdateListTitle={(listId: string, title: string) =>
                      onUpdateListTitle(board.id, listId, title)
                    }
                    onEditCard={(card: any, listId: string) => setEditingCard({ card, listId })}
                  />
                ))}

                {/* Add list */}
                <div className="w-[240px] sm:w-[272px] min-w-[240px] sm:min-w-[272px] shrink-0">
                  {isAddingList ? (
                    <div className="bg-white/20 backdrop-blur-md rounded-xl p-3 space-y-2
                      border border-white/30 shadow-lg">
                      <input
                        autoFocus
                        value={newListTitle}
                        onChange={(e) => setNewListTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter")  handleAddList();
                          if (e.key === "Escape") setIsAddingList(false);
                        }}
                        placeholder="List title..."
                        className="w-full px-3 py-1.5 rounded-lg outline-none text-sm
                          bg-white text-gray-800 placeholder-gray-400 focus:ring-2 ring-white/60"
                      />
                      <div className="flex gap-2 items-center">
                        <button onClick={handleAddList}
                          className="bg-white text-gray-800 font-semibold px-3 py-1.5
                            rounded-lg text-sm hover:bg-white/90 transition-colors">
                          Add list
                        </button>
                        <button
                          onClick={() => { setIsAddingList(false); setNewListTitle(""); }}
                          className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-colors">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsAddingList(true)}
                      className="group flex items-center gap-3 w-full px-4 py-3.5
                        rounded-xl border border-white/25 bg-white/10 hover:bg-white/20
                        backdrop-blur-sm text-white text-sm font-medium
                        shadow-sm hover:shadow-md transition-all duration-200 hover:border-white/40"
                    >
                      <span className="flex items-center justify-center h-6 w-6 rounded-md
                        bg-white/20 group-hover:bg-white/30 transition-colors shrink-0">
                        <Plus className="h-3.5 w-3.5 text-white" />
                      </span>
                      <span className="leading-none">Add new list</span>
                    </button>
                  )}
                </div>
              </div>
            </SortableContext>

            <DragOverlay>
              {activeList && (
                <div className="w-[272px] bg-white rounded-xl shadow-2xl p-3 opacity-80 scale-95 rotate-2">
                  {activeList.title}
                </div>
              )}
              {activeCard && (
                <div className="bg-[#37353E] text-white px-3 py-2 rounded-lg shadow-xl">
                  {activeCard.title}
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>

        {/* ── CARD MODAL — responsive bottom-sheet on mobile ── */}
        {editingCard && (
          <CardModal
            card={editingCard.card}
            listTitle={board.lists.find((l: any) => l.id === editingCard.listId)?.title ?? ""}
            onClose={() => setEditingCard(null)}
            onUpdate={(updates: Partial<CardType>) => {
              onUpdateCard(board.id, editingCard.listId, editingCard.card.id, updates);
            }}
            onDelete={() => {
              onDeleteCard(board.id, editingCard.listId, editingCard.card.id);
              setEditingCard(null);
            }}
          />
        )}
      </div>

      <BottomNav
        boards={boards}
        currentBoardId={boardId}
        onPanelsChange={onPanelsChange}
      />
    </>
  );
}