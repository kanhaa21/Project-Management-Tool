import { Star, User } from "lucide-react";
import { Link } from "react-router-dom";
import { Board } from "@/types/kanban";

interface BoardsHomeProps {
  boards: Board[];
  onToggleStar: (boardId: string) => void;
  onCreateBoard: () => void;
}

export function BoardsHome({ boards, onToggleStar, onCreateBoard }: BoardsHomeProps) {
  const starredBoards = boards.filter((b) => b.starred);

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Starred boards */}
        {starredBoards.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Star className="h-5 w-5 text-star fill-star" />
              <h2 className="font-bold text-base">Starred boards</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {starredBoards.map((board) => (
                <BoardTile key={board.id} board={board} onToggleStar={onToggleStar} />
              ))}
            </div>
          </section>
        )}

        {/* All boards */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <User className="h-5 w-5 text-muted-foreground" />
            <h2 className="font-bold text-base">Your boards</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {boards.map((board) => (
              <BoardTile key={board.id} board={board} onToggleStar={onToggleStar} />
            ))}
            {/* Create new board tile */}
            <button
              onClick={onCreateBoard}
              className="bg-muted rounded-lg h-24 flex items-center justify-center text-sm text-muted-foreground hover:bg-muted/70 transition-colors"
            >
              Create new board
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function BoardTile({ board, onToggleStar }: { board: Board; onToggleStar: (id: string) => void }) {
  return (
    <Link
      to={`/board/${board.id}`}
      className="rounded-lg h-24 relative overflow-hidden group block"
      style={{ backgroundColor: `hsl(${board.background})` }}
    >
      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
      <div className="relative p-3 flex flex-col justify-between h-full">
        <span className="font-bold text-sm text-white truncate">{board.title}</span>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleStar(board.id);
          }}
          className="self-end opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Star
            className={`h-4 w-4 ${board.starred ? "fill-star text-star" : "text-white/70 hover:text-white"}`}
          />
        </button>
      </div>
    </Link>
  );
}
