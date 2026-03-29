import { useState } from "react";
import { X } from "lucide-react";
import { BOARD_BACKGROUNDS } from "@/types/kanban";

interface CreateBoardModalProps {
  onClose: () => void;
  onCreate: (title: string, background: string) => void;
}

export function CreateBoardModal({ onClose, onCreate }: CreateBoardModalProps) {
  const [title, setTitle] = useState("");
  const [selectedBg, setSelectedBg] = useState(BOARD_BACKGROUNDS[0]);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-card rounded-xl w-full max-w-sm shadow-2xl p-6 relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 p-1 rounded hover:bg-muted">
          <X className="h-4 w-4 text-muted-foreground" />
        </button>

        <h2 className="font-semibold text-lg mb-4">Create board</h2>

        {/* Preview */}
        <div className="rounded-lg h-28 mb-4 flex items-center justify-center" style={{ backgroundColor: `hsl(${selectedBg})` }}>
          <span className="text-white/80 text-sm font-medium">{title || "Board preview"}</span>
        </div>

        {/* Background picker */}
        <p className="text-xs font-semibold text-muted-foreground mb-2">Background</p>
        <div className="flex gap-2 mb-4 flex-wrap">
          {BOARD_BACKGROUNDS.map((bg) => (
            <button
              key={bg}
              onClick={() => setSelectedBg(bg)}
              className={`w-10 h-8 rounded transition-all ${selectedBg === bg ? "ring-2 ring-primary ring-offset-2" : ""}`}
              style={{ backgroundColor: `hsl(${bg})` }}
            />
          ))}
        </div>

        {/* Title */}
        <label className="text-xs font-semibold text-muted-foreground">
          Board title <span className="text-destructive">*</span>
        </label>
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && title.trim() && onCreate(title.trim(), selectedBg)}
          className="w-full border border-border rounded-md px-3 py-2 text-sm mt-1 outline-none focus:ring-2 focus:ring-primary bg-transparent"
        />

        <button
          onClick={() => title.trim() && onCreate(title.trim(), selectedBg)}
          disabled={!title.trim()}
          className="w-full mt-4 bg-primary text-primary-foreground py-2 rounded-md text-sm font-medium disabled:opacity-40"
        >
          Create
        </button>
      </div>
    </div>
  );
}
