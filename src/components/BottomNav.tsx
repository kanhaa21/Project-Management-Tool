import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Inbox, CalendarDays, Layout, Shuffle, Search, X,
  ChevronLeft, ChevronRight, Star, Check, Clock, AlertCircle,
} from "lucide-react";
import { Board } from "@/types/kanban";

// ─── Exported constants & types ────────────────────────────────────────────────
export const PANEL_W = 280;
export type ActivePanel = "inbox" | "planner" | "board";

interface BottomNavProps {
  boards: Board[];
  currentBoardId?: string;
  onPanelsChange?: (panels: ActivePanel[]) => void;
}

// ─── Fake data ──────────────────────────────────────────────────────────────────
const INBOX_ITEMS = [
  { id: "1", from: "Jordan Lee",  avatar: "JL", color: "from-orange-400 to-amber-500",  text: "moved 'Q3 Roadmap' to Done",       time: "2m ago", read: false },
  { id: "2", from: "Sara Chen",   avatar: "SC", color: "from-sky-400 to-blue-500",       text: "commented on 'Design System'",      time: "1h ago", read: false },
  { id: "3", from: "Mike Torres", avatar: "MT", color: "from-fuchsia-400 to-purple-500", text: "added you to 'Marketing Q4'",       time: "3h ago", read: true  },
  { id: "4", from: "Priya Nair",  avatar: "PN", color: "from-emerald-400 to-teal-500",   text: "due date changed on 'API audit'",   time: "5h ago", read: true  },
  { id: "5", from: "Alex Kim",    avatar: "AK", color: "from-rose-400 to-pink-500",      text: "mentioned you in 'Sprint Review'",  time: "1d ago", read: true  },
];

const CALENDAR_EVENTS: Record<number, { title: string; color: string; board: string }[]> = {
  3:  [{ title: "Design review",    color: "#4a9eff", board: "Design System"   }],
  7:  [{ title: "Sprint planning",  color: "#7c3aed", board: "Product Roadmap" }],
  12: [{ title: "API audit due",    color: "#dc2626", board: "Engineering"     }],
  15: [{ title: "Q4 kickoff",       color: "#059669", board: "Strategy"        }],
  19: [{ title: "Token audit",      color: "#d97706", board: "Design System"   }],
  22: [{ title: "Stakeholder sync", color: "#4a9eff", board: "Product Roadmap" }],
  28: [{ title: "Release v2.1",     color: "#7c3aed", board: "Engineering"     }],
};

// ─── Mini Avatar ───────────────────────────────────────────────────────────────
function MiniAvatar({ initials, gradient }: { initials: string; gradient: string }) {
  return (
    <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${gradient}
      flex items-center justify-center text-[10px] font-bold text-white shrink-0`}>
      {initials}
    </div>
  );
}

// ─── SidePanel shell ───────────────────────────────────────────────────────────
function SidePanel({
  title, onClose, children, leftOffset,
}: {
  title: string; onClose: () => void; children: React.ReactNode; leftOffset: number;
}) {
  return (
    <>
      <style>{`
        @keyframes bnavSlideIn {
          from { transform: translateX(-100%); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }
      `}</style>
      <div
        className="fixed top-0 bottom-0 z-[200] flex flex-col bg-[#1a1d21]
          border-r border-white/10 shadow-2xl overflow-hidden"
        style={{
          left:      leftOffset,
          width:     PANEL_W,
          maxWidth:  "calc(100vw - 48px)",
          animation: "bnavSlideIn 0.26s cubic-bezier(0.4, 0, 0.2, 1) both",
        }}
      >
        <div className="flex items-center justify-between px-4 shrink-0 border-b border-white/10 bg-[#161a1e]"
          style={{ height: 48 }}>
          <h2 className="text-sm font-semibold text-white tracking-tight">{title}</h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-gray-500 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#ffffff1a_transparent]">
          {children}
        </div>
      </div>
    </>
  );
}

// ─── Inbox Panel ───────────────────────────────────────────────────────────────
function InboxPanel({ onClose, leftOffset }: { onClose: () => void; leftOffset: number }) {
  const [items, setItems] = useState(INBOX_ITEMS);
  const unread = items.filter((i) => !i.read).length;

  const markRead    = (id: string) => setItems((p) => p.map((i) => i.id === id ? { ...i, read: true } : i));
  const markAllRead = () => setItems((p) => p.map((i) => ({ ...i, read: true })));

  return (
    <SidePanel title="Inbox" onClose={onClose} leftOffset={leftOffset}>
      <div className="px-4 py-2.5 flex items-center justify-between border-b border-white/5 bg-[#1e2226]">
        <span className="text-xs text-gray-500">
          {unread > 0 ? `${unread} unread` : "All caught up 🎉"}
        </span>
        {unread > 0 && (
          <button onClick={markAllRead} className="text-xs text-[#4a9eff] hover:text-blue-300 transition-colors">
            Mark all read
          </button>
        )}
      </div>
      <div className="divide-y divide-white/5">
        {items.map((item) => (
          <div key={item.id} onClick={() => markRead(item.id)}
            className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors
              hover:bg-white/5 ${!item.read ? "bg-[#4a9eff]/5" : ""}`}>
            <MiniAvatar initials={item.avatar} gradient={item.color} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm leading-snug ${item.read ? "text-gray-400" : "text-gray-100"}`}>
                <span className="font-medium">{item.from}</span>{" "}
                <span className="text-gray-400">{item.text}</span>
              </p>
              <p className="text-[11px] text-gray-600 mt-0.5 flex items-center gap-1">
                <Clock className="h-3 w-3" /> {item.time}
              </p>
            </div>
            {!item.read && <div className="w-2 h-2 rounded-full bg-[#4a9eff] shrink-0 mt-1.5" />}
          </div>
        ))}
      </div>
    </SidePanel>
  );
}

// ─── Planner Panel ─────────────────────────────────────────────────────────────
const DAYS   = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function PlannerPanel({ onClose, leftOffset }: { onClose: () => void; leftOffset: number }) {
  const today = new Date();
  const [year,     setYear]     = useState(today.getFullYear());
  const [month,    setMonth]    = useState(today.getMonth());
  const [selected, setSelected] = useState<number | null>(today.getDate());
  const [markedDates, setMarkedDates] = useState<Record<number, string>>(
    Object.fromEntries(
      Object.keys(CALENDAR_EVENTS).map((d) => [Number(d), CALENDAR_EVENTS[Number(d)][0].color])
    )
  );

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
    setSelected(null);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
    setSelected(null);
  };

  const toggleMark = (day: number) => {
    setSelected(day);
    setMarkedDates((prev) => {
      const n = { ...prev };
      if (n[day]) delete n[day]; else n[day] = "#4a9eff";
      return n;
    });
  };

  const selectedEvents = selected ? (CALENDAR_EVENTS[selected] ?? []) : [];
  const isToday = (d: number) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <SidePanel title="Planner" onClose={onClose} leftOffset={leftOffset}>
      <div className="px-3 pt-3 pb-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-white">{MONTHS[month]} {year}</span>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 mb-1">
          {DAYS.map((d) => (
            <div key={d} className="text-center text-[9px] font-semibold text-gray-600 py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-0.5">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isSelected  = selected === day;
            const markColor   = markedDates[day];
            return (
              <button key={day} onClick={() => toggleMark(day)}
                className={`relative flex flex-col items-center justify-center h-8 w-full rounded-lg
                  text-xs font-medium transition-all
                  ${isSelected
                    ? "bg-[#4a9eff] text-white scale-105"
                    : isToday(day)
                    ? "bg-white/10 text-white ring-1 ring-[#4a9eff]/60"
                    : "text-gray-300 hover:bg-white/8"
                  }`}>
                {day}
                {markColor && !isSelected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full" style={{ backgroundColor: markColor }} />
                )}
              </button>
            );
          })}
        </div>
        {selected && (
          <div className="mt-3 border-t border-white/8 pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
              {MONTHS[month]} {selected}
            </p>
            {selectedEvents.length > 0 ? (
              <div className="space-y-1.5">
                {selectedEvents.map((ev, i) => (
                  <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ev.color }} />
                    <span className="text-xs text-gray-200 flex-1 truncate">{ev.title}</span>
                    <span className="text-[10px] text-gray-500 shrink-0">{ev.board}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-2.5 py-2 rounded-lg border border-dashed border-white/10">
                <span className="text-[11px] text-gray-500">No events — click to mark</span>
              </div>
            )}
          </div>
        )}
      </div>
    </SidePanel>
  );
}

// ─── Board Panel ───────────────────────────────────────────────────────────────
function BoardPanel({ boards, currentBoardId, onClose, leftOffset }: {
  boards: Board[]; currentBoardId?: string; onClose: () => void; leftOffset: number;
}) {
  const currentBoard = boards.find((b) => b.id === currentBoardId);

  if (!currentBoard) {
    return (
      <SidePanel title="Board" onClose={onClose} leftOffset={leftOffset}>
        <div className="px-4 py-8 text-center text-gray-500 text-sm">No board selected.</div>
      </SidePanel>
    );
  }

  const totalCards = currentBoard.lists.reduce((s, l) => s + l.cards.length, 0);

  return (
    <SidePanel title="Board" onClose={onClose} leftOffset={leftOffset}>
      <div className="h-14 w-full shrink-0" style={{ backgroundColor: `hsl(${currentBoard.background})` }}>
        <div className="h-full bg-black/20 flex items-end px-4 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-sm truncate">{currentBoard.title}</span>
            {currentBoard.starred && <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400 shrink-0" />}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 px-3 py-3 border-b border-white/8">
        {[
          { label: "Lists",   value: currentBoard.lists.length },
          { label: "Cards",   value: totalCards },
          { label: "Members", value: 3 },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white/5 rounded-xl px-2 py-2 text-center">
            <p className="text-base font-bold text-white">{value}</p>
            <p className="text-[10px] text-gray-500">{label}</p>
          </div>
        ))}
      </div>
      <div className="px-3 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-600 mb-2">Lists</p>
        <div className="space-y-1.5">
          {currentBoard.lists.map((list) => (
            <div key={list.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5">
              <span className="text-xs text-gray-300 truncate">{list.title}</span>
              <span className="text-[10px] text-gray-600 bg-white/5 px-2 py-0.5 rounded-full shrink-0 ml-2">
                {list.cards.length}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SidePanel>
  );
}

// ─── Switch Board Dialog ──────────────────────────────────────────────────────
function SwitchBoardDialog({ boards, currentBoardId, onClose, onSelect }: {
  boards: Board[]; currentBoardId?: string; onClose: () => void; onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 80); }, []);

  const filtered = boards.filter((b) => b.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-[300] flex items-end justify-center pb-[72px] px-3" onClick={onClose}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-[440px] bg-[#1a1d21] border border-white/10
          rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ animation: "bnavSlideIn 0.2s cubic-bezier(0.4,0,0.2,1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <h2 className="text-sm font-semibold text-white">Switch board</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-4 py-2.5 border-b border-white/8">
          <div className="flex items-center gap-2.5 bg-white/6 border border-white/10 rounded-xl px-3 py-2
            focus-within:border-[#4a9eff]/50 transition-colors">
            <Search className="h-3.5 w-3.5 text-gray-500 shrink-0" />
            <input ref={inputRef} type="text" placeholder="Search boards..."
              value={query} onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm text-gray-200 placeholder:text-gray-600 outline-none" />
            {query && (
              <button onClick={() => setQuery("")}>
                <X className="h-3.5 w-3.5 text-gray-500 hover:text-gray-300 transition-colors" />
              </button>
            )}
          </div>
        </div>
        <div className="overflow-y-auto max-h-[340px] py-2 [scrollbar-width:thin] [scrollbar-color:#ffffff1a_transparent]">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <AlertCircle className="h-8 w-8 text-gray-700 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No boards match &quot;{query}&quot;</p>
            </div>
          ) : (
            filtered.map((board) => {
              const isActive = board.id === currentBoardId;
              return (
                <button key={board.id} onClick={() => onSelect(board.id)}
                  className={`flex items-center gap-3 w-full px-4 py-2.5 transition-colors text-left
                    ${isActive ? "bg-[#4a9eff]/10" : "hover:bg-white/5"}`}>
                  <div className="w-8 h-7 rounded-md shrink-0" style={{ backgroundColor: `hsl(${board.background})` }} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isActive ? "text-[#4a9eff]" : "text-gray-200"}`}>{board.title}</p>
                    <p className="text-[11px] text-gray-600">
                      {board.lists.length} list{board.lists.length !== 1 ? "s" : ""} ·{" "}
                      {board.lists.reduce((s, l) => s + l.cards.length, 0)} cards
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {board.starred && <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />}
                    {isActive && (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-[#4a9eff]
                        bg-[#4a9eff]/15 px-2 py-0.5 rounded-full">
                        <Check className="h-2.5 w-2.5" /> Current
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Bottom Nav ────────────────────────────────────────────────────────────────
export function BottomNav({ boards, currentBoardId, onPanelsChange }: BottomNavProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activePanels,    setActivePanels]    = useState<ActivePanel[]>([]);
  const [showSwitchBoard, setShowSwitchBoard] = useState(false);

  const unreadInbox = INBOX_ITEMS.filter((i) => !i.read).length;
  const isOnBoard   = location.pathname.startsWith("/board/");

  useEffect(() => {
    onPanelsChange?.(activePanels);
  }, [activePanels, onPanelsChange]);

  const toggle = useCallback((panel: ActivePanel) => {
    setActivePanels((prev) =>
      prev.includes(panel) ? prev.filter((p) => p !== panel) : [...prev, panel]
    );
  }, []);

  const closePanel = useCallback((panel: ActivePanel) => {
    setActivePanels((prev) => prev.filter((p) => p !== panel));
  }, []);

  const closeAll = useCallback(() => {
    setActivePanels([]);
    setShowSwitchBoard(false);
  }, []);

  const handleSelectBoard = (id: string) => {
    navigate(`/board/${id}`);
    setShowSwitchBoard(false);
    setActivePanels([]);
  };

  const NAV_ITEMS: {
    key: ActivePanel;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    disabled?: boolean;
  }[] = [
    { key: "inbox",   label: "Inbox",   icon: <Inbox        className="h-4 w-4" />, badge: unreadInbox > 0 ? unreadInbox : undefined },
    { key: "planner", label: "Planner", icon: <CalendarDays className="h-4 w-4" /> },
    { key: "board",   label: "Board",   icon: <Layout       className="h-4 w-4" />, disabled: !isOnBoard },
  ];

  return (
    <>
      {/* Side panels */}
      {activePanels.map((panel, index) => {
        const leftOffset = index * PANEL_W;
        if (panel === "inbox")   return <InboxPanel   key="inbox"   onClose={() => closePanel("inbox")}   leftOffset={leftOffset} />;
        if (panel === "planner") return <PlannerPanel key="planner" onClose={() => closePanel("planner")} leftOffset={leftOffset} />;
        if (panel === "board")   return <BoardPanel   key="board"   boards={boards} currentBoardId={currentBoardId} onClose={() => closePanel("board")} leftOffset={leftOffset} />;
        return null;
      })}

      {/* Switch board modal */}
      {showSwitchBoard && (
        <SwitchBoardDialog
          boards={boards}
          currentBoardId={currentBoardId}
          onClose={closeAll}
          onSelect={handleSelectBoard}
        />
      )}

      {/* Bottom nav bar — responsive: full width on mobile, pill on desktop */}
      <div className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-[250]
        flex items-center gap-0.5 sm:gap-1
        bg-[#1a1d21]/95 backdrop-blur-xl border border-white/10
        rounded-xl sm:rounded-2xl px-1.5 sm:px-2 py-1 sm:py-1.5
        shadow-2xl shadow-black/50
        max-w-[calc(100vw-2rem)]">

        {NAV_ITEMS.map((item) => {
          const isActive = activePanels.includes(item.key);
          return (
            <button
              key={item.key}
              onClick={() => !item.disabled && toggle(item.key)}
              disabled={item.disabled}
              title={item.disabled ? "Open a board first" : item.label}
              className={`relative flex items-center gap-1.5 sm:gap-2
                px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl
                text-xs sm:text-sm font-medium transition-all duration-150 select-none
                ${item.disabled
                  ? "opacity-30 cursor-not-allowed text-gray-500"
                  : isActive
                  ? "bg-[#2a3a52] text-[#4a9eff]"
                  : "text-gray-400 hover:bg-white/8 hover:text-white"
                }`}
            >
              {item.icon}
              <span className="hidden xs:inline sm:inline">{item.label}</span>

              {isActive && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-[#4a9eff]" />
              )}

              {item.badge != null && !isActive && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1
                  bg-rose-500 text-white text-[9px] font-bold rounded-full
                  flex items-center justify-center leading-none">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="w-px h-5 sm:h-6 bg-white/10 mx-0.5 sm:mx-1" />

        <button
          onClick={() => { setActivePanels([]); setShowSwitchBoard(true); }}
          className={`flex items-center gap-1.5 sm:gap-2
            px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl
            text-xs sm:text-sm font-medium transition-all duration-150 select-none
            ${showSwitchBoard
              ? "bg-[#2a3a52] text-[#4a9eff]"
              : "text-gray-400 hover:bg-white/8 hover:text-white"
            }`}
        >
          <Shuffle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="hidden xs:inline sm:inline">Switch</span>
        </button>
      </div>
    </>
  );
}