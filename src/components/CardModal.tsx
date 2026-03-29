import { useState } from "react";
import {
  X, AlignLeft, Tag, Trash2, CheckSquare,
  Flag, Calendar, Users, Check, Plus, Paperclip,
  MessageSquare, Image as ImageIcon,
} from "lucide-react";
import {
  KanbanCard, ChecklistItem, LABEL_COLORS,
  PRIORITY_COLORS, Member, SAMPLE_MEMBERS,
  Attachment, Comment, ActivityEntry,
} from "@/types/kanban";
import { CardCoverPicker }  from "@/components/CardCoverPicker";
import { CardAttachments }  from "@/components/CardAttachments";
import { CardComments }     from "@/components/CardComments";

interface CardModalProps {
  card: KanbanCard;
  listTitle: string;
  onClose: () => void;
  onUpdate: (updates: Partial<KanbanCard>) => void;
  onDelete: () => void;
}

function makeActivity(text: string, memberName?: string): ActivityEntry {
  return {
    id: Math.random().toString(36).slice(2, 9),
    memberName,
    text,
    createdAt: new Date().toISOString(),
  };
}

export function CardModal({ card, listTitle, onClose, onUpdate, onDelete }: CardModalProps) {
  const [title,         setTitle]         = useState(card.title);
  const [description,   setDescription]   = useState(card.description ?? "");
  const [isEditingDesc, setIsEditingDesc] = useState(false);

  const [showLabels,      setShowLabels]      = useState(false);
  const [showPriority,    setShowPriority]    = useState(false);
  const [showMembers,     setShowMembers]     = useState(false);
  const [showDatePicker,  setShowDatePicker]  = useState(false);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [showAddItem,     setShowAddItem]     = useState(false);
  const [newCheckItem,    setNewCheckItem]    = useState("");

  const closeAllPanels = () => {
    setShowLabels(false); setShowPriority(false);
    setShowMembers(false); setShowDatePicker(false);
    setShowCoverPicker(false);
  };

  const pushActivity = (text: string, memberName?: string) => {
    const entry = makeActivity(text, memberName);
    onUpdate({ activity: [...(card.activity ?? []), entry] });
  };

  const handleTitleBlur = () => {
    if (title.trim() && title !== card.title) {
      onUpdate({ title: title.trim() });
      pushActivity(`renamed this card to "${title.trim()}"`, SAMPLE_MEMBERS[0].name);
    }
  };

  const handleDescSave = () => {
    onUpdate({ description: description.trim() || undefined });
    pushActivity("updated the description", SAMPLE_MEMBERS[0].name);
    setIsEditingDesc(false);
  };

  const toggleLabel = (id: string, color: string, name: string) => {
    const current = card.labels ?? [];
    const exists  = current.find((l) => l.id === id);
    onUpdate({ labels: exists ? current.filter((l) => l.id !== id) : [...current, { id, color, name }] });
    pushActivity(exists ? `removed the "${name}" label` : `added the "${name}" label`, SAMPLE_MEMBERS[0].name);
  };

  const toggleMember = (member: Member) => {
    const current = card.members ?? [];
    const exists  = current.find((m) => m.id === member.id);
    onUpdate({ members: exists ? current.filter((m) => m.id !== member.id) : [...current, member] });
    pushActivity(
      exists ? `removed ${member.name} from this card` : `added ${member.name} to this card`,
      SAMPLE_MEMBERS[0].name,
    );
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    const item: ChecklistItem = {
      id: Math.random().toString(36).slice(2, 9),
      text: newCheckItem.trim(),
      completed: false,
    };
    onUpdate({ checklist: [...(card.checklist ?? []), item] });
    pushActivity(`added checklist item "${item.text}"`, SAMPLE_MEMBERS[0].name);
    setNewCheckItem("");
  };

  const toggleCheckItem = (itemId: string) => {
    const item = card.checklist?.find((i) => i.id === itemId);
    if (!item) return;
    onUpdate({ checklist: (card.checklist ?? []).map((i) => i.id === itemId ? { ...i, completed: !i.completed } : i) });
    pushActivity(item.completed ? `unchecked "${item.text}"` : `completed "${item.text}"`, SAMPLE_MEMBERS[0].name);
  };

  const removeCheckItem = (itemId: string) => {
    const item = card.checklist?.find((i) => i.id === itemId);
    onUpdate({ checklist: (card.checklist ?? []).filter((i) => i.id !== itemId) });
    if (item) pushActivity(`removed checklist item "${item.text}"`, SAMPLE_MEMBERS[0].name);
  };

  const handleCoverColor = (color: string | undefined) => {
    onUpdate({ coverColor: color, coverImage: undefined });
    pushActivity(color ? "added a cover color" : "removed the cover", SAMPLE_MEMBERS[0].name);
  };

  const handleCoverImage = (url: string | undefined) => {
    onUpdate({ coverImage: url, coverColor: undefined });
    pushActivity(url ? "added a cover image" : "removed the cover", SAMPLE_MEMBERS[0].name);
  };

  const handleAddAttachment = (att: Attachment) => {
    onUpdate({ attachments: [...(card.attachments ?? []), att] });
    pushActivity(`attached "${att.name}"`, SAMPLE_MEMBERS[0].name);
  };

  const handleRemoveAttachment = (id: string) => {
    const att = card.attachments?.find((a) => a.id === id);
    onUpdate({ attachments: (card.attachments ?? []).filter((a) => a.id !== id) });
    if (att) pushActivity(`removed attachment "${att.name}"`, SAMPLE_MEMBERS[0].name);
  };

  const handleAddComment = (comment: Comment) => {
    onUpdate({ comments: [...(card.comments ?? []), comment] });
    pushActivity("added a comment", comment.memberName);
  };

  const handleDeleteComment = (id: string) => {
    onUpdate({ comments: (card.comments ?? []).filter((c) => c.id !== id) });
    pushActivity("deleted a comment", SAMPLE_MEMBERS[0].name);
  };

  const checklistTotal   = card.checklist?.length ?? 0;
  const checklistDone    = card.checklist?.filter((c) => c.completed).length ?? 0;
  const checklistPercent = checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0;
  const hasCover         = card.coverColor ?? card.coverImage;

  return (
    /*
      Mobile: items-end → bottom-sheet feel, modal fills width, rounded top corners only
      Desktop: items-start + pt-12 → centered modal with top padding
    */
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-start
        justify-center sm:pt-12 px-0 sm:px-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-card w-full sm:max-w-[768px] shadow-2xl relative
          rounded-t-2xl sm:rounded-xl overflow-hidden mb-0 sm:mb-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
        </div>

        {/* Cover */}
        {hasCover && (
          <div className="relative h-28 sm:h-36 w-full overflow-hidden">
            {card.coverImage ? (
              <img src={card.coverImage} alt="Cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full" style={{ backgroundColor: `hsl(${card.coverColor})` }} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-card/60 via-transparent to-transparent" />
          </div>
        )}

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-muted
            transition-colors z-10 bg-card/80 backdrop-blur-sm"
        >
          <X className="h-5 w-5 text-muted-foreground" />
        </button>

        {/* Scrollable body — max-height respects the viewport */}
        <div className="p-4 sm:p-6 max-h-[80vh] sm:max-h-[82vh] overflow-y-auto">

          {/* Title */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            className="text-lg sm:text-xl font-semibold bg-transparent outline-none w-full pr-10
              focus:bg-muted rounded px-2 py-1 -ml-2 transition-colors"
          />
          <p className="text-sm text-muted-foreground mt-1 ml-1">
            in list <span className="underline">{listTitle}</span>
          </p>

          {/* Quick previews */}
          <div className="flex flex-wrap gap-3 sm:gap-4 mt-4 ml-1">
            {(card.members?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">Members</p>
                <div className="flex items-center gap-1">
                  {card.members!.map((m) => (
                    <div key={m.id} title={m.name}
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${m.color}
                        flex items-center justify-center text-[10px] font-bold text-white`}>
                      {m.avatar}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(card.labels?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">Labels</p>
                <div className="flex gap-1 flex-wrap">
                  {card.labels!.map((l) => (
                    <span key={l.id}
                      className="h-6 px-3 rounded-full text-xs text-white flex items-center font-medium"
                      style={{ backgroundColor: `hsl(${l.color})` }}>
                      {l.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {card.dueDate && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">Due date</p>
                <div className="flex items-center gap-1.5 h-6">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {new Date(card.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                  <button onClick={() => onUpdate({ dueDate: undefined })}
                    className="p-0.5 rounded hover:bg-muted ml-1" title="Remove due date">
                    <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                </div>
              </div>
            )}
            {(card.attachments?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">Attachments</p>
                <div className="flex items-center gap-1 h-6">
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{card.attachments!.length} file{card.attachments!.length !== 1 ? "s" : ""}</span>
                </div>
              </div>
            )}
          </div>

          {/*
            Main layout:
            Mobile:  flex-col (sidebar stacks below content)
            Desktop: flex-row (sidebar on the right)
          */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mt-6">

            {/* ── MAIN CONTENT ── */}
            <div className="flex-1 space-y-6 min-w-0 order-2 sm:order-1">

              {/* Description */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlignLeft className="h-5 w-5 text-muted-foreground shrink-0" />
                  <h4 className="font-semibold text-sm">Description</h4>
                </div>
                {isEditingDesc ? (
                  <div className="space-y-2 ml-7">
                    <textarea autoFocus value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Escape") setIsEditingDesc(false); }}
                      className="w-full bg-muted rounded-lg px-3 py-2 text-sm
                        outline-none min-h-[100px] resize-none"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleDescSave}
                        className="bg-primary text-primary-foreground px-4 py-1.5 rounded text-sm font-medium">
                        Save
                      </button>
                      <button onClick={() => { setIsEditingDesc(false); setDescription(card.description ?? ""); }}
                        className="text-sm text-muted-foreground hover:text-foreground">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div onClick={() => setIsEditingDesc(true)}
                    className="ml-7 bg-muted rounded-lg px-3 py-2 text-sm
                      min-h-[56px] cursor-pointer hover:bg-muted/70 transition-colors">
                    {description || <span className="text-muted-foreground">Add a more detailed description…</span>}
                  </div>
                )}
              </div>

              {/* Checklist */}
              {(checklistTotal > 0 || showAddItem) && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <CheckSquare className="h-5 w-5 text-muted-foreground shrink-0" />
                    <h4 className="font-semibold text-sm flex-1">Checklist</h4>
                    <span className="text-xs text-muted-foreground">{checklistPercent}%</span>
                  </div>
                  {checklistTotal > 0 && (
                    <div className="ml-7 mb-3 flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-8 shrink-0">{checklistDone}/{checklistTotal}</span>
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${checklistPercent}%` }} />
                      </div>
                    </div>
                  )}
                  <div className="ml-7 space-y-1.5 mb-2">
                    {card.checklist?.map((item) => (
                      <div key={item.id} className="flex items-start gap-2 group">
                        <input type="checkbox" checked={item.completed}
                          onChange={() => toggleCheckItem(item.id)}
                          className="mt-0.5 rounded accent-primary cursor-pointer shrink-0" />
                        <span className={`flex-1 text-sm leading-snug ${item.completed ? "line-through text-muted-foreground" : ""}`}>
                          {item.text}
                        </span>
                        <button onClick={() => removeCheckItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded
                            hover:bg-muted transition-opacity shrink-0">
                          <X className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {showAddItem && (
                    <div className="ml-7 space-y-2 mt-2">
                      <input autoFocus value={newCheckItem}
                        onChange={(e) => setNewCheckItem(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter")  addCheckItem();
                          if (e.key === "Escape") { setShowAddItem(false); setNewCheckItem(""); }
                        }}
                        placeholder="Add an item…"
                        className="w-full border border-border rounded-lg px-3 py-1.5
                          text-sm outline-none focus:ring-2 ring-primary bg-transparent"
                      />
                      <div className="flex items-center gap-2">
                        <button onClick={addCheckItem}
                          className="bg-primary text-primary-foreground px-3 py-1.5 rounded-lg text-sm font-medium">
                          Add
                        </button>
                        <button onClick={() => { setShowAddItem(false); setNewCheckItem(""); }}
                          className="p-1.5 rounded-lg hover:bg-muted">
                          <X className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                  )}
                  {!showAddItem && (
                    <button onClick={() => setShowAddItem(true)}
                      className="ml-7 flex items-center gap-1.5 text-sm text-muted-foreground
                        hover:text-foreground px-2 py-1 rounded hover:bg-muted transition-colors">
                      <Plus className="h-3.5 w-3.5" /> Add an item
                    </button>
                  )}
                </div>
              )}

              {/* Attachments */}
              <CardAttachments
                attachments={card.attachments ?? []}
                onAdd={handleAddAttachment}
                onRemove={handleRemoveAttachment}
              />

              {/* Comments + Activity */}
              <CardComments
                comments={card.comments ?? []}
                activity={card.activity ?? []}
                onAddComment={handleAddComment}
                onDeleteComment={handleDeleteComment}
              />
            </div>

            {/* ── SIDEBAR ── mobile: horizontal scroll row; desktop: fixed width column */}
            <div className="order-1 sm:order-2 sm:w-44 shrink-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Add to card
              </p>
              {/* Mobile: flex row; Desktop: flex col */}
              <div className="flex flex-row flex-wrap sm:flex-col gap-2 sm:gap-2">

                {/* Members */}
                <div className="relative">
                  <button onClick={() => { closeAllPanels(); setShowMembers((v) => !v); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-md
                      bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                    <Users className="h-4 w-4 shrink-0" /> Members
                  </button>
                  {showMembers && (
                    <div className="absolute left-0 sm:right-0 sm:left-auto top-10 z-20 w-56 bg-card border
                      rounded-lg shadow-lg p-3 space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Assign a member</p>
                      {SAMPLE_MEMBERS.map((m) => {
                        const assigned = card.members?.some((cm) => cm.id === m.id);
                        return (
                          <button key={m.id} onClick={() => toggleMember(m)}
                            className="w-full flex items-center gap-2.5 px-2 py-1.5
                              rounded hover:bg-muted text-sm transition-colors">
                            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${m.color}
                              flex items-center justify-center text-[10px] font-bold text-white shrink-0`}>
                              {m.avatar}
                            </div>
                            <span className="flex-1 text-left text-xs">{m.name}</span>
                            {assigned && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Labels */}
                <div className="relative">
                  <button onClick={() => { closeAllPanels(); setShowLabels((v) => !v); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-md
                      bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                    <Tag className="h-4 w-4 shrink-0" /> Labels
                  </button>
                  {showLabels && (
                    <div className="absolute left-0 sm:right-0 sm:left-auto top-10 z-20 w-48 bg-card border
                      rounded-lg shadow-lg p-3 space-y-1">
                      {LABEL_COLORS.map((lc) => {
                        const active = card.labels?.some((l) => l.id === lc.id);
                        return (
                          <button key={lc.id} onClick={() => toggleLabel(lc.id, lc.color, lc.name)}
                            className="w-full h-8 rounded flex items-center justify-between px-3 text-xs text-white font-medium"
                            style={{ backgroundColor: `hsl(${lc.color})` }}>
                            <span>{lc.name}</span>
                            {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Due date */}
                <div className="relative">
                  <button onClick={() => { closeAllPanels(); setShowDatePicker((v) => !v); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-md
                      bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                    <Calendar className="h-4 w-4 shrink-0" /> Due date
                  </button>
                  {showDatePicker && (
                    <div className="absolute left-0 sm:right-0 sm:left-auto top-10 z-20 bg-card border
                      rounded-lg shadow-lg p-3 min-w-[180px]">
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Set due date</p>
                      <input type="date"
                        value={card.dueDate ? card.dueDate.split("T")[0] : ""}
                        onChange={(e) => { onUpdate({ dueDate: e.target.value || undefined }); setShowDatePicker(false); }}
                        className="w-full border border-border rounded-lg px-2 py-1.5
                          text-sm outline-none bg-transparent focus:ring-2 ring-primary"
                      />
                      {card.dueDate && (
                        <button onClick={() => { onUpdate({ dueDate: undefined }); setShowDatePicker(false); }}
                          className="mt-2 w-full text-xs text-destructive text-center hover:underline transition-colors">
                          Remove due date
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Checklist */}
                <button onClick={() => { closeAllPanels(); setShowAddItem(true); }}
                  className="flex items-center gap-2 px-3 py-2 rounded-md
                    bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                  <CheckSquare className="h-4 w-4 shrink-0" /> Checklist
                </button>

                {/* Priority */}
                <div className="relative">
                  <button onClick={() => { closeAllPanels(); setShowPriority((v) => !v); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-md
                      bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                    <Flag className="h-4 w-4 shrink-0" /> Priority
                  </button>
                  {showPriority && (
                    <div className="absolute left-0 sm:right-0 sm:left-auto top-10 z-20 w-48 bg-card border
                      rounded-lg shadow-lg p-3 space-y-1">
                      {(["low", "medium", "high", "urgent"] as const).map((p) => (
                        <button key={p}
                          onClick={() => { onUpdate({ priority: card.priority === p ? undefined : p }); setShowPriority(false); }}
                          className="w-full h-8 rounded px-3 text-xs text-white font-medium
                            flex items-center justify-between capitalize"
                          style={{ backgroundColor: `hsl(${PRIORITY_COLORS[p]})` }}>
                          <span>{p}</span>
                          {card.priority === p && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      ))}
                      {card.priority && (
                        <>
                          <div className="border-t border-border my-1" />
                          <button onClick={() => { onUpdate({ priority: undefined }); setShowPriority(false); }}
                            className="w-full text-xs text-destructive text-center py-1 hover:underline transition-colors">
                            Remove priority
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Cover */}
                <div className="relative">
                  <button onClick={() => { closeAllPanels(); setShowCoverPicker((v) => !v); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-md
                      bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                    <ImageIcon className="h-4 w-4 shrink-0" /> Cover
                  </button>
                  {showCoverPicker && (
                    <CardCoverPicker
                      currentColor={card.coverColor}
                      currentImage={card.coverImage}
                      onSelectColor={handleCoverColor}
                      onSelectImage={handleCoverImage}
                      onClose={() => setShowCoverPicker(false)}
                    />
                  )}
                </div>

                {/* Attachment shortcut */}
                <button onClick={() => closeAllPanels()}
                  className="flex items-center gap-2 px-3 py-2 rounded-md
                    bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                  <Paperclip className="h-4 w-4 shrink-0" /> Attachment
                </button>

                {/* Comment shortcut */}
                <button onClick={() => closeAllPanels()}
                  className="flex items-center gap-2 px-3 py-2 rounded-md
                    bg-muted text-sm hover:bg-muted/70 transition-colors whitespace-nowrap">
                  <MessageSquare className="h-4 w-4 shrink-0" /> Comment
                </button>

                {/* Actions */}
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide
                  pt-1 sm:pt-2 w-full">
                  Actions
                </p>
                <button onClick={() => { onDelete(); onClose(); }}
                  className="flex items-center gap-2 px-3 py-2 rounded-md
                    bg-destructive/10 text-destructive text-sm hover:bg-destructive/20 transition-colors whitespace-nowrap">
                  <Trash2 className="h-4 w-4 shrink-0" /> Delete card
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}