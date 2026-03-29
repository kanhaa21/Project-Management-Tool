import { useState } from "react";
import { MessageSquare, Activity, Send, X, Clock } from "lucide-react";
import { Comment, ActivityEntry, SAMPLE_MEMBERS } from "@/types/kanban";

interface CardCommentsProps {
  comments: Comment[];
  activity: ActivityEntry[];
  onAddComment: (comment: Comment) => void;
  onDeleteComment: (id: string) => void;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days  = Math.floor(hours / 24);
  if (mins  <  1) return "just now";
  if (mins  <  60) return `${mins}m ago`;
  if (hours <  24) return `${hours}h ago`;
  return `${days}d ago`;
}

// Use first sample member as "current user"
const CURRENT_USER = SAMPLE_MEMBERS[0];

export function CardComments({
  comments,
  activity,
  onAddComment,
  onDeleteComment,
}: CardCommentsProps) {
  const [activeTab, setActiveTab] = useState<"comments" | "activity">("comments");
  const [newComment, setNewComment] = useState("");
  const [isComposing, setIsComposing] = useState(false);

  const handleSubmit = () => {
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: Math.random().toString(36).slice(2, 9),
      memberId:     CURRENT_USER.id,
      memberName:   CURRENT_USER.name,
      memberAvatar: CURRENT_USER.avatar,
      memberColor:  CURRENT_USER.color,
      text: newComment.trim(),
      createdAt: new Date().toISOString(),
    };
    onAddComment(comment);
    setNewComment("");
    setIsComposing(false);
  };

  return (
    <div>
      {/* Tab bar */}
      <div className="flex items-center gap-1 mb-4">
        <button
          onClick={() => setActiveTab("comments")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm
            font-medium transition-colors ${
              activeTab === "comments"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            }`}
        >
          <MessageSquare className="h-4 w-4" />
          Comments
          {comments.length > 0 && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              activeTab === "comments"
                ? "bg-primary-foreground/20 text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}>
              {comments.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("activity")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm
            font-medium transition-colors ${
              activeTab === "activity"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            }`}
        >
          <Activity className="h-4 w-4" />
          Activity
          {activity.length > 0 && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              activeTab === "activity"
                ? "bg-primary-foreground/20 text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}>
              {activity.length}
            </span>
          )}
        </button>
      </div>

      {/* ── COMMENTS TAB ──────────────────────────────────────────────────── */}
      {activeTab === "comments" && (
        <div className="space-y-4">

          {/* Compose */}
          <div className="flex gap-2.5">
            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${CURRENT_USER.color}
              flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5`}>
              {CURRENT_USER.avatar}
            </div>
            <div className="flex-1 space-y-2">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onFocus={() => setIsComposing(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit();
                  if (e.key === "Escape") { setIsComposing(false); setNewComment(""); }
                }}
                placeholder="Write a comment… (Ctrl+Enter to submit)"
                rows={isComposing ? 3 : 1}
                className="w-full bg-muted rounded-lg px-3 py-2 text-sm outline-none
                  resize-none border border-transparent focus:border-primary/50
                  transition-all duration-200 placeholder-muted-foreground"
              />
              {isComposing && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSubmit}
                    disabled={!newComment.trim()}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary
                      text-primary-foreground text-xs font-medium rounded-lg
                      disabled:opacity-40 hover:bg-primary/90 transition-colors"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Save
                  </button>
                  <button
                    onClick={() => { setIsComposing(false); setNewComment(""); }}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Comment list */}
          {comments.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-3 italic">
              No comments yet. Be the first!
            </p>
          ) : (
            <div className="space-y-3">
              {[...comments].reverse().map((c) => (
                <div key={c.id} className="flex gap-2.5 group">
                  <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${c.memberColor}
                    flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5`}>
                    {c.memberAvatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className="text-xs font-semibold">{c.memberName}</span>
                      <span className="text-[10px] text-muted-foreground">{timeAgo(c.createdAt)}</span>
                    </div>
                    <div className="relative bg-muted rounded-lg px-3 py-2 text-sm
                      leading-relaxed break-words">
                      {c.text}
                      {c.memberId === CURRENT_USER.id && (
                        <button
                          onClick={() => onDeleteComment(c.id)}
                          className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100
                            p-0.5 rounded hover:bg-destructive/10 transition-all"
                          title="Delete comment"
                        >
                          <X className="h-3 w-3 text-destructive" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── ACTIVITY TAB ──────────────────────────────────────────────────── */}
      {activeTab === "activity" && (
        <div>
          {activity.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6 italic">
              No activity yet.
            </p>
          ) : (
            <div className="relative ml-3">
              {/* Timeline line */}
              <div className="absolute left-0 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-4 pl-5">
                {[...activity].reverse().map((entry) => (
                  <div key={entry.id} className="relative">
                    {/* Dot */}
                    <div className="absolute -left-[23px] top-1.5 w-2 h-2 rounded-full
                      bg-muted-foreground ring-2 ring-background" />
                    <div className="flex items-start gap-1.5 flex-wrap">
                      {entry.memberName && (
                        <span className="text-xs font-semibold">{entry.memberName}</span>
                      )}
                      <span className="text-xs text-muted-foreground flex-1">{entry.text}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock className="h-2.5 w-2.5 text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground">
                        {timeAgo(entry.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}