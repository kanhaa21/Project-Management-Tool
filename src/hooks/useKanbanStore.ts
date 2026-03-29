import { useState, useCallback } from "react";
import { Board, KanbanCard, KanbanList, DEFAULT_LISTS } from "@/types/kanban";

const generateId = () => Math.random().toString(36).substr(2, 9);

const createDefaultLists = (): KanbanList[] =>
  DEFAULT_LISTS.map((title) => ({
    id: generateId(),
    title,
    cards: [],
    isDefault: true,
  }));

const defaultBoards: Board[] = [
  {
    id: "board-1",
    title: "My Project Board",
    background: "210 78% 46%",
    starred: false,
    lists: [
      { id: "list-1", title: "Today", cards: [
        { id: "card-1", title: "Research project requirements", labels: [{ id: "green", color: "142 71% 45%" }], priority: "high", createdAt: new Date().toISOString() },
        { id: "card-2", title: "Create wireframes", labels: [{ id: "yellow", color: "48 96% 53%" }], priority: "medium", createdAt: new Date().toISOString() },
      ], isDefault: true },
      { id: "list-2", title: "Tomorrow", cards: [
        { id: "card-3", title: "Design landing page", labels: [{ id: "blue", color: "210 78% 46%" }], description: "Create responsive design for landing page", priority: "medium", createdAt: new Date().toISOString() },
      ], isDefault: true },
      { id: "list-3", title: "This Week", cards: [
        { id: "card-4", title: "Implement authentication", priority: "high", createdAt: new Date().toISOString() },
        { id: "card-5", title: "Code review for API endpoints", labels: [{ id: "purple", color: "262 52% 47%" }], createdAt: new Date().toISOString() },
      ], isDefault: true },
      { id: "list-4", title: "Later", cards: [
        { id: "card-6", title: "Project kickoff meeting", labels: [{ id: "green", color: "142 71% 45%" }], createdAt: new Date().toISOString() },
        { id: "card-7", title: "Define user stories", createdAt: new Date().toISOString() },
      ], isDefault: true },
    ],
  },
];

export function useKanbanStore() {
  const [boards, setBoards] = useState<Board[]>(defaultBoards);

  const addBoard = useCallback((title: string, background: string) => {
    const newBoard: Board = {
      id: generateId(),
      title,
      background,
      starred: false,
      lists: createDefaultLists(),
    };
    setBoards((prev) => [...prev, newBoard]);
    return newBoard.id;
  }, []);

  const updateBoard = useCallback((boardId: string, updates: Partial<Board>) => {
    setBoards((prev) => prev.map((b) => (b.id === boardId ? { ...b, ...updates } : b)));
  }, []);

  const deleteBoard = useCallback((boardId: string) => {
    setBoards((prev) => prev.filter((b) => b.id !== boardId));
  }, []);

  const addList = useCallback((boardId: string, title: string) => {
    const newList: KanbanList = { id: generateId(), title, cards: [] };
    setBoards((prev) =>
      prev.map((b) => (b.id === boardId ? { ...b, lists: [...b.lists, newList] } : b))
    );
  }, []);

  const updateList = useCallback((boardId: string, listId: string, title: string) => {
    setBoards((prev) =>
      prev.map((b) =>
        b.id === boardId
          ? { ...b, lists: b.lists.map((l) => (l.id === listId ? { ...l, title } : l)) }
          : b
      )
    );
  }, []);

  const deleteList = useCallback((boardId: string, listId: string) => {
    setBoards((prev) =>
      prev.map((b) =>
        b.id === boardId ? { ...b, lists: b.lists.filter((l) => l.id !== listId) } : b
      )
    );
  }, []);

  const moveList = useCallback((boardId: string, fromIndex: number, toIndex: number) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id !== boardId) return b;
        const lists = [...b.lists];
        const [moved] = lists.splice(fromIndex, 1);
        lists.splice(toIndex, 0, moved);
        return { ...b, lists };
      })
    );
  }, []);

  const addCard = useCallback((boardId: string, listId: string, title: string) => {
    const newCard: KanbanCard = { id: generateId(), title, createdAt: new Date().toISOString() };
    setBoards((prev) =>
      prev.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) =>
                l.id === listId ? { ...l, cards: [...l.cards, newCard] } : l
              ),
            }
          : b
      )
    );
  }, []);

  const updateCard = useCallback(
    (boardId: string, listId: string, cardId: string, updates: Partial<KanbanCard>) => {
      setBoards((prev) =>
        prev.map((b) =>
          b.id === boardId
            ? {
                ...b,
                lists: b.lists.map((l) =>
                  l.id === listId
                    ? { ...l, cards: l.cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c)) }
                    : l
                ),
              }
            : b
        )
      );
    },
    []
  );

  const deleteCard = useCallback((boardId: string, listId: string, cardId: string) => {
    setBoards((prev) =>
      prev.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) =>
                l.id === listId ? { ...l, cards: l.cards.filter((c) => c.id !== cardId) } : l
              ),
            }
          : b
      )
    );
  }, []);

  const moveCard = useCallback(
    (boardId: string, fromListId: string, toListId: string, cardId: string, toIndex: number) => {
      setBoards((prev) =>
        prev.map((b) => {
          if (b.id !== boardId) return b;
          const fromList = b.lists.find((l) => l.id === fromListId);
          if (!fromList) return b;
          const card = fromList.cards.find((c) => c.id === cardId);
          if (!card) return b;

          if (fromListId === toListId) {
            const list = b.lists.find((l) => l.id === fromListId)!;
            const cards = [...list.cards];
            const fromIdx = cards.findIndex((c) => c.id === cardId);
            cards.splice(fromIdx, 1);
            cards.splice(toIndex > fromIdx ? toIndex - 1 : toIndex, 0, card);
            return { ...b, lists: b.lists.map((l) => (l.id === fromListId ? { ...l, cards } : l)) };
          }

          const newLists = b.lists.map((l) => {
            if (l.id === fromListId) return { ...l, cards: l.cards.filter((c) => c.id !== cardId) };
            if (l.id === toListId) {
              const newCards = [...l.cards];
              newCards.splice(toIndex, 0, card);
              return { ...l, cards: newCards };
            }
            return l;
          });
          return { ...b, lists: newLists };
        })
      );
    },
    []
  );

  return {
    boards,
    addBoard,
    updateBoard,
    deleteBoard,
    addList,
    updateList,
    deleteList,
    moveList,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
  };
}
