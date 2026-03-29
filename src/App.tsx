import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { BoardsHome } from "@/pages/BoardsHome";
import { BoardView } from "@/pages/BoardView";
import { Navbar } from "@/components/Navbar";
import { WorkspaceSidebar } from "@/components/WorkspaceSidebar";
import { CreateBoardModal } from "@/components/CreateBoardModal";
import NotFound from "./pages/NotFound";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { KanbanCard as CardType } from "@/types/kanban";
import { ActivePanel, PANEL_W } from "@/components/BottomNav";

const queryClient = new QueryClient();

function buildCard(raw: any): any {
  return {
    ...raw,
    dueDate:     raw?.due_date    ?? raw?.dueDate    ?? undefined,
    labels:      raw?.labels      ?? [],
    checklist:   raw?.checklist   ?? [],
    members:     raw?.members     ?? [],
    priority:    raw?.priority    ?? undefined,
    description: raw?.description ?? undefined,
  };
}

function buildBoard(raw: any, lists: any[]): any {
  return {
    ...raw,
    starred:    raw?.starred    ?? false,
    background: raw?.background ?? "210 78% 46%",
    lists: (lists || []).map((l: any) => ({
      ...l,
      cards: (l.cards || []).map(buildCard),
    })),
  };
}

function AppInner() {
  const navigate = useNavigate();

  const [boards,           setBoards]           = useState<any[]>([]);
  const [loading,          setLoading]          = useState(true);
  const [showCreate,       setShowCreate]       = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // Mobile: sidebar drawer open/closed
  const [sidebarOpen,      setSidebarOpen]      = useState(false);
  const [openPanels,       setOpenPanels]       = useState<ActivePanel[]>([]);

  const prevSidebarCollapsed = useRef(sidebarCollapsed);

  // On mobile (< 768px) collapse sidebar by default
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const handler = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setSidebarCollapsed(true);
        setSidebarOpen(false);
      }
    };
    if (mq.matches) setSidebarCollapsed(true);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Auto-collapse sidebar when bottom-nav panels open
  useEffect(() => {
    if (openPanels.length > 0) {
      prevSidebarCollapsed.current = sidebarCollapsed;
      setSidebarCollapsed(true);
      setSidebarOpen(false);
    } else {
      setSidebarCollapsed(prevSidebarCollapsed.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openPanels.length]);

  const TRANSITION = "margin-left 0.26s cubic-bezier(0.4, 0, 0.2, 1)";

  const boardsRef = useRef<any[]>([]);
  useEffect(() => { boardsRef.current = boards; }, [boards]);

  // ── FETCH ──────────────────────────────────────────────────────────────────
  const fetchBoards = useCallback(async () => {
    setLoading(true);
    try {
      const { data: rawBoards, error: bErr } = await supabase
        .from("boards").select("*").order("created_at", { ascending: true });
      if (bErr) throw bErr;
      if (!rawBoards || rawBoards.length === 0) { setBoards([]); return; }

      const boardIds = rawBoards.map((b: any) => b.id);
      const { data: rawLists, error: lErr } = await supabase
        .from("lists").select("*").in("board_id", boardIds).order("position", { ascending: true });
      if (lErr) throw lErr;

      const listIds = (rawLists || []).map((l: any) => l.id);
      let rawCards: any[] = [];
      if (listIds.length > 0) {
        const { data: cardData, error: cErr } = await supabase
          .from("cards").select("*").in("list_id", listIds).order("position", { ascending: true });
        if (cErr) throw cErr;
        rawCards = cardData || [];
      }

      const listsWithCards = (rawLists || []).map((l: any) => ({
        ...l,
        cards: rawCards.filter((c: any) => c.list_id === l.id).map(buildCard),
      }));

      setBoards(rawBoards.map((b: any) =>
        buildBoard(b, listsWithCards.filter((l: any) => l.board_id === b.id))
      ));
    } catch (err) {
      console.error("fetchBoards error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBoards(); }, [fetchBoards]);

  // ── TOGGLE STAR ────────────────────────────────────────────────────────────
  const handleToggleStar = useCallback(async (id: string) => {
    const board = boardsRef.current.find((b) => b.id === id);
    if (!board) return;
    const updated = !board.starred;
    setBoards((prev) => prev.map((b) => b.id === id ? { ...b, starred: updated } : b));
    const { error } = await supabase.from("boards").update({ starred: updated }).eq("id", id);
    if (error) {
      console.error("toggleStar error:", error);
      setBoards((prev) => prev.map((b) => b.id === id ? { ...b, starred: !updated } : b));
    }
  }, []);

  // ── UPDATE BOARD ───────────────────────────────────────────────────────────
  const handleUpdateBoard = useCallback(async (boardId: string, updates: any) => {
    setBoards((prev) => prev.map((b) => b.id === boardId ? { ...b, ...updates } : b));
    const db: Record<string, unknown> = {};
    if (updates.title      !== undefined) db.title      = updates.title;
    if (updates.starred    !== undefined) db.starred    = updates.starred;
    if (updates.background !== undefined) db.background = updates.background;
    const { error } = await supabase.from("boards").update(db).eq("id", boardId);
    if (error) { console.error("updateBoard error:", error); fetchBoards(); }
  }, [fetchBoards]);

  // ── DELETE BOARD ───────────────────────────────────────────────────────────
  const handleDeleteBoard = useCallback(async (boardId: string) => {
    setBoards((prev) => prev.filter((b) => b.id !== boardId));
    const { error } = await supabase.from("boards").delete().eq("id", boardId);
    if (error) { console.error("deleteBoard error:", error); fetchBoards(); }
  }, [fetchBoards]);

  // ── ADD LIST ───────────────────────────────────────────────────────────────
  const handleAddList = useCallback(async (boardId: string, title: string) => {
    const board = boardsRef.current.find((b) => b.id === boardId);
    if (!board) return;
    const position = board.lists.length;
    const { data, error } = await supabase
      .from("lists").insert([{ board_id: boardId, title, position }]).select("*").single();
    if (error) { console.error("addList error:", error); return; }
    setBoards((prev) => prev.map((b) =>
      b.id === boardId ? { ...b, lists: [...b.lists, { ...data, cards: [] }] } : b
    ));
  }, []);

  // ── DELETE LIST ────────────────────────────────────────────────────────────
  const handleDeleteList = useCallback(async (boardId: string, listId: string) => {
    setBoards((prev) => prev.map((b) =>
      b.id === boardId ? { ...b, lists: b.lists.filter((l: any) => l.id !== listId) } : b
    ));
    const { error } = await supabase.from("lists").delete().eq("id", listId);
    if (error) { console.error("deleteList error:", error); fetchBoards(); }
  }, [fetchBoards]);

  // ── UPDATE LIST TITLE ──────────────────────────────────────────────────────
  const handleUpdateListTitle = useCallback(async (boardId: string, listId: string, title: string) => {
    setBoards((prev) => prev.map((b) =>
      b.id === boardId
        ? { ...b, lists: b.lists.map((l: any) => l.id === listId ? { ...l, title } : l) }
        : b
    ));
    const { error } = await supabase.from("lists").update({ title }).eq("id", listId);
    if (error) { console.error("updateListTitle error:", error); fetchBoards(); }
  }, [fetchBoards]);

  // ── ADD CARD ───────────────────────────────────────────────────────────────
  const handleAddCard = useCallback(async (boardId: string, listId: string, title: string) => {
    const board = boardsRef.current.find((b) => b.id === boardId);
    const list  = board?.lists.find((l: any) => l.id === listId);
    if (!list) return;
    const position = list.cards.length;
    const { data, error } = await supabase
      .from("cards").insert([{ list_id: listId, title, position }]).select("*").single();
    if (error) { console.error("addCard error:", error); return; }
    setBoards((prev) => prev.map((b) =>
      b.id === boardId
        ? { ...b, lists: b.lists.map((l: any) =>
            l.id === listId ? { ...l, cards: [...l.cards, buildCard(data)] } : l
          )}
        : b
    ));
  }, []);

  // ── UPDATE CARD ────────────────────────────────────────────────────────────
  const handleUpdateCard = useCallback(async (
    boardId: string, listId: string, cardId: string, updates: Partial<CardType>
  ) => {
    setBoards((prev) => prev.map((b) =>
      b.id === boardId
        ? { ...b, lists: b.lists.map((l: any) =>
            l.id === listId
              ? { ...l, cards: l.cards.map((c: any) => c.id === cardId ? { ...c, ...updates } : c) }
              : l
          )}
        : b
    ));

    const db: Record<string, unknown> = {};
    if ("title"       in updates) db.title       = updates.title;
    if ("description" in updates) db.description = updates.description ?? null;
    if ("labels"      in updates) db.labels      = updates.labels;
    if ("dueDate"     in updates) db.due_date    = updates.dueDate ?? null;
    if ("checklist"   in updates) db.checklist   = updates.checklist;
    if ("priority"    in updates) db.priority    = updates.priority ?? null;
    if ("members"     in updates) db.members     = updates.members;

    const { error } = await supabase.from("cards").update(db).eq("id", cardId);
    if (error) { console.error("updateCard error:", error); fetchBoards(); }
  }, [fetchBoards]);

  // ── DELETE CARD ────────────────────────────────────────────────────────────
  const handleDeleteCard = useCallback(async (boardId: string, listId: string, cardId: string) => {
    setBoards((prev) => prev.map((b) =>
      b.id === boardId
        ? { ...b, lists: b.lists.map((l: any) =>
            l.id === listId ? { ...l, cards: l.cards.filter((c: any) => c.id !== cardId) } : l
          )}
        : b
    ));
    const { error } = await supabase.from("cards").delete().eq("id", cardId);
    if (error) { console.error("deleteCard error:", error); fetchBoards(); }
  }, [fetchBoards]);

  // ── MOVE CARD ──────────────────────────────────────────────────────────────
  const handleMoveCard = useCallback(async (
    boardId: string, fromListId: string, toListId: string, cardId: string, overCardId: string | null
  ) => {
    let updatedLists: any[] = [];
    setBoards((prev) => {
      const next = prev.map((b) => {
        if (b.id !== boardId) return b;
        let movedCard: any = null;
        const withoutCard = b.lists.map((l: any) => {
          if (l.id !== fromListId) return l;
          movedCard = l.cards.find((c: any) => c.id === cardId);
          return { ...l, cards: l.cards.filter((c: any) => c.id !== cardId) };
        });
        if (!movedCard) return b;
        const withCard = withoutCard.map((l: any) => {
          if (l.id !== toListId) return l;
          const cards = [...l.cards];
          if (overCardId) {
            const idx = cards.findIndex((c: any) => c.id === overCardId);
            cards.splice(idx >= 0 ? idx : cards.length, 0, movedCard);
          } else {
            cards.push(movedCard);
          }
          return { ...l, cards };
        });
        updatedLists = withCard;
        return { ...b, lists: withCard };
      });
      return next;
    });

    try {
      if (fromListId !== toListId) {
        await supabase.from("cards").update({ list_id: toListId }).eq("id", cardId);
      }
      const affected = updatedLists.filter((l: any) => l.id === fromListId || l.id === toListId);
      await Promise.all(
        affected.flatMap((l: any) =>
          l.cards.map((c: any, i: number) =>
            supabase.from("cards").update({ position: i }).eq("id", c.id)
          )
        )
      );
    } catch (err) {
      console.error("moveCard error:", err);
      fetchBoards();
    }
  }, [fetchBoards]);

  // ── MOVE LIST ──────────────────────────────────────────────────────────────
  const handleMoveList = useCallback(async (boardId: string, oldIndex: number, newIndex: number) => {
    const board = boardsRef.current.find((b) => b.id === boardId);
    if (!board) return;
    const lists = [...board.lists];
    const [moved] = lists.splice(oldIndex, 1);
    lists.splice(newIndex, 0, moved);
    setBoards((prev) => prev.map((b) => b.id === boardId ? { ...b, lists } : b));
    try {
      await Promise.all(
        lists.map((l: any, i: number) =>
          supabase.from("lists").update({ position: i }).eq("id", l.id)
        )
      );
    } catch (err) {
      console.error("moveList error:", err);
      fetchBoards();
    }
  }, [fetchBoards]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#1d2125]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#4a9eff] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Loading boards…</p>
        </div>
      </div>
    );
  }

  const panelOffset = openPanels.length * PANEL_W;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#1d2125]">
      {/* Navbar — always full width, passes openSidebar for mobile hamburger */}
      <Navbar
        onCreateBoard={() => setShowCreate(true)}
        boards={boards}
        onOpenSidebar={() => setSidebarOpen(true)}
      />

      {/*
        LAYOUT LAYER
        Desktop: sidebar + content side by side, shifted right by panel offset
        Mobile:  sidebar is a fixed drawer overlay, content is full width
      */}
      <div
        className="flex flex-1 overflow-hidden"
        style={{
          marginLeft: panelOffset,
          transition: TRANSITION,
        }}
      >
        {/* ── MOBILE SIDEBAR BACKDROP ── */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── SIDEBAR ── */}
        {/* Desktop: in-flow. Mobile: fixed drawer sliding in from left */}
        <div
          className={`
            fixed inset-y-0 left-0 z-[160] md:relative md:z-auto
            transition-transform duration-300 ease-out
            md:translate-x-0
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          `}
          // On desktop we let the sidebar control its own width via its own classes
        >
          <WorkspaceSidebar
            boards={boards}
            onToggleStar={handleToggleStar}
            onCreateBoard={() => { setShowCreate(true); setSidebarOpen(false); }}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
            onClose={() => setSidebarOpen(false)}
          />
        </div>

        {/* ── MAIN CONTENT ── */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <Routes>
            <Route
              path="/"
              element={
                <BoardsHome
                  boards={boards}
                  onToggleStar={handleToggleStar}
                  onCreateBoard={() => setShowCreate(true)}
                />
              }
            />
            <Route
              path="/board/:boardId"
              element={
                <BoardView
                  boards={boards}
                  onAddList={handleAddList}
                  onAddCard={handleAddCard}
                  onDeleteBoard={handleDeleteBoard}
                  onUpdateBoard={handleUpdateBoard}
                  onDeleteList={handleDeleteList}
                  onUpdateListTitle={handleUpdateListTitle}
                  onUpdateCard={handleUpdateCard}
                  onDeleteCard={handleDeleteCard}
                  onMoveCard={handleMoveCard}
                  onMoveList={handleMoveList}
                  onPanelsChange={setOpenPanels}
                />
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>

      {showCreate && (
        <CreateBoardModal
          onClose={() => setShowCreate(false)}
          onCreate={async (title: string, bg: string) => {
            const { data, error } = await supabase
              .from("boards")
              .insert([{ title, background: bg, starred: false }])
              .select("*")
              .single();
            if (error) {
              console.error("createBoard error:", error);
            } else if (data) {
              setBoards((prev) => [...prev, buildBoard(data, [])]);
              navigate(`/board/${data.id}`);
            }
            setShowCreate(false);
          }}
        />
      )}
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AppInner />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;