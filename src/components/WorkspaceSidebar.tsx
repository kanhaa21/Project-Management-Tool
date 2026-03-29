import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown, ChevronRight, ChevronLeft, Star, Plus,
  LayoutDashboard, Settings, Users, Table, CalendarDays,
  GitBranch, Search, Bell, AlignLeft, X, Activity, Check,
  Mail, Globe, Lock, UserPlus, Trash2, Shield, Clock,
  ArrowRight, Filter, Layout,
} from "lucide-react";
import { Board } from "@/types/kanban";

interface WorkspaceSidebarProps {
  boards: Board[];
  onToggleStar: (boardId: string) => void;
  onCreateBoard: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  /** Called when user taps the close × on mobile drawer */
  onClose?: () => void;
}

// ─── Fake data ─────────────────────────────────────────────────────────────────

const FAKE_MEMBERS = [
  { id: "1", name: "Alex Mercer", email: "alex.mercer@workspace.io", role: "Admin",  avatar: "AM", color: "from-violet-500 to-indigo-600", active: true  },
  { id: "2", name: "Sara Chen",   email: "sara.chen@workspace.io",   role: "Member", avatar: "SC", color: "from-sky-400 to-blue-500",       active: true  },
  { id: "3", name: "Jordan Kim",  email: "jordan.kim@workspace.io",  role: "Member", avatar: "JK", color: "from-orange-400 to-amber-500",   active: false },
];

const FAKE_ACTIVITY = [
  { id: "1", user: "Alex Mercer", avatar: "AM", color: "from-violet-500 to-indigo-600", action: "moved",     target: "Landing page redesign", detail: "In Progress \u2192 Done",   board: "Product Roadmap", time: "2 min ago"  },
  { id: "2", user: "Sara Chen",   avatar: "SC", color: "from-sky-400 to-blue-500",       action: "commented", target: "API rate limiting",      detail: "\"Let's revisit this.\"", board: "Engineering",     time: "1 hr ago"   },
  { id: "3", user: "Jordan Kim",  avatar: "JK", color: "from-orange-400 to-amber-500",  action: "created",   target: "Q4 OKR Planning",        detail: "New card added",           board: "Strategy",        time: "3 hrs ago"  },
  { id: "4", user: "Alex Mercer", avatar: "AM", color: "from-violet-500 to-indigo-600", action: "archived",  target: "Old Marketing Assets",   detail: "List archived",            board: "Marketing",       time: "Yesterday"  },
  { id: "5", user: "Sara Chen",   avatar: "SC", color: "from-sky-400 to-blue-500",       action: "added",     target: "Jordan Kim",             detail: "to Design System board",  board: "Design System",   time: "2 days ago" },
];

const FAKE_NOTIFICATIONS = [
  { id: "1", text: "Jordan moved \"Q3 Roadmap\" to Done",   time: "2m ago", read: false, avatar: "JD", color: "from-orange-400 to-amber-500"  },
  { id: "2", text: "Sara commented on \"Design System\"",    time: "1h ago", read: false, avatar: "SR", color: "from-sky-400 to-blue-500"       },
  { id: "3", text: "You were added to \"Marketing Q4\"",     time: "3h ago", read: true,  avatar: "MK", color: "from-fuchsia-400 to-purple-500" },
];

const FAKE_TABLE_CARDS = [
  { id: "1", title: "Redesign onboarding flow",   board: "Product Roadmap", list: "In Progress", priority: "high",   due: "Apr 2"  },
  { id: "2", title: "Fix navbar z-index bug",      board: "Engineering",     list: "To Do",       priority: "medium", due: "Mar 29" },
  { id: "3", title: "Write Q2 retrospective doc",  board: "Strategy",        list: "In Progress", priority: "low",    due: "Apr 5"  },
  { id: "4", title: "Token audit — spacing scale", board: "Design System",   list: "Review",      priority: "high",   due: "Apr 1"  },
  { id: "5", title: "Set up analytics dashboard",  board: "Marketing",       list: "To Do",       priority: "medium", due: "Apr 10" },
];

const FAKE_CALENDAR = (() => {
  const days: { day: number; events: string[] }[] = [];
  for (let i = 1; i <= 30; i++) {
    const events: string[] = [];
    if (i === 1)  events.push("Token audit due");
    if (i === 2)  events.push("Onboarding redesign due");
    if (i === 10) events.push("Analytics dashboard due");
    if (i === 15) events.push("Q2 Retrospective due");
    if (i === 22) events.push("Sprint planning");
    days.push({ day: i, events });
  }
  return days;
})();

const ACTION_COLOR: Record<string, string> = {
  moved:     "bg-blue-500/20 text-blue-400",
  commented: "bg-violet-500/20 text-violet-400",
  created:   "bg-green-500/20 text-green-400",
  archived:  "bg-gray-500/20 text-gray-400",
  added:     "bg-amber-500/20 text-amber-400",
};

const PRIORITY_COLOR: Record<string, string> = {
  high:   "bg-rose-500/20 text-rose-400",
  medium: "bg-amber-500/20 text-amber-400",
  low:    "bg-emerald-500/20 text-emerald-400",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function MiniAvatar({ initials, gradient, size = "sm" }: {
  initials: string; gradient: string; size?: "xs" | "sm" | "md";
}) {
  const s: Record<string, string> = { xs: "w-5 h-5 text-[9px]", sm: "w-7 h-7 text-[11px]", md: "w-9 h-9 text-sm" };
  return (
    <div className={`${s[size]} rounded-full bg-gradient-to-br ${gradient}
      flex items-center justify-center font-bold text-white shrink-0`}>
      {initials}
    </div>
  );
}

function SlidePanel({ title, onClose, children }: {
  title: string; onClose: () => void; children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[300] flex">
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="w-[340px] max-w-[96vw] h-full bg-[#1a2233] border-l border-white/10
          flex flex-col shadow-2xl overflow-hidden"
        style={{ animation: "slideInRight 0.2s cubic-bezier(0.22,1,0.36,1) both" }}
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#7a94b0] hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ─── Members Panel ────────────────────────────────────────────────────────────

function MembersPanel({ onClose }: { onClose: () => void }) {
  const [members,    setMembers]    = useState(FAKE_MEMBERS);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSent,  setInviteSent]  = useState(false);

  const sendInvite = () => {
    if (!inviteEmail.trim()) return;
    setInviteSent(true); setInviteEmail("");
    setTimeout(() => setInviteSent(false), 2500);
  };

  return (
    <SlidePanel title="Members" onClose={onClose}>
      <div className="p-4 space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#7a94b0] uppercase tracking-wider">Invite to workspace</p>
          <div className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 bg-white/5 border border-white/10
              rounded-lg px-3 py-2 focus-within:border-[#4a9eff]/50">
              <Mail className="h-3.5 w-3.5 text-[#7a94b0] shrink-0" />
              <input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendInvite()}
                placeholder="Email address..."
                className="flex-1 bg-transparent text-xs text-white placeholder-[#7a94b0] outline-none min-w-0" />
            </div>
            <button onClick={sendInvite}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium
                text-white bg-[#0c66e4] hover:bg-[#0055cc] transition-colors shrink-0">
              {inviteSent ? <Check className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
              {inviteSent ? "Sent!" : "Invite"}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#7a94b0] uppercase tracking-wider mb-2">
            {members.length} Members
          </p>
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl
              hover:bg-white/5 transition-colors group">
              <div className="relative">
                <MiniAvatar initials={m.avatar} gradient={m.color} size="md" />
                <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#1a2233]
                  ${m.active ? "bg-emerald-400" : "bg-gray-500"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">{m.name}</p>
                <p className="text-xs text-[#7a94b0] truncate">{m.email}</p>
              </div>
              <select
                value={m.role}
                onChange={(e) => setMembers((prev) =>
                  prev.map((x) => x.id === m.id ? { ...x, role: e.target.value } : x)
                )}
                className="text-xs bg-white/5 border border-white/10 rounded-lg px-2 py-1
                  text-[#c8d6e8] outline-none cursor-pointer"
              >
                <option className="bg-[#1a2233]" value="Admin">Admin</option>
                <option className="bg-[#1a2233]" value="Member">Member</option>
                <option className="bg-[#1a2233]" value="Viewer">Viewer</option>
              </select>
              <button onClick={() => setMembers((prev) => prev.filter((x) => x.id !== m.id))}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10
                  text-[#7a94b0] hover:text-red-400 transition-all">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white/5 rounded-xl p-3.5 space-y-2">
          <p className="text-xs font-semibold text-[#7a94b0] flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" /> Board visibility
          </p>
          {[
            { icon: Globe, label: "Public",  sub: "Anyone on the internet"  },
            { icon: Lock,  label: "Private", sub: "Only workspace members"  },
          ].map(({ icon: Icon, label, sub }) => (
            <label key={label} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
              <input type="radio" name="visibility" defaultChecked={label === "Private"} className="accent-[#4a9eff]" />
              <Icon className="h-3.5 w-3.5 text-[#7a94b0]" />
              <div>
                <p className="text-xs text-white font-medium">{label}</p>
                <p className="text-[10px] text-[#7a94b0]">{sub}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Activity Panel ───────────────────────────────────────────────────────────

function ActivityPanel({ onClose }: { onClose: () => void }) {
  return (
    <SlidePanel title="Workspace Activity" onClose={onClose}>
      <div className="p-4 space-y-1">
        <p className="text-xs text-[#7a94b0] mb-4">Recent actions across all boards.</p>
        {FAKE_ACTIVITY.map((item, i) => (
          <div key={item.id} className="flex gap-3 py-3">
            <div className="flex flex-col items-center shrink-0">
              <MiniAvatar initials={item.avatar} gradient={item.color} size="sm" />
              {i < FAKE_ACTIVITY.length - 1 && (
                <div className="w-px flex-1 bg-white/5 mt-1 min-h-[20px]" />
              )}
            </div>
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs text-white font-medium">{item.user}</span>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md
                      ${ACTION_COLOR[item.action] ?? "bg-gray-500/20 text-gray-400"}`}>
                      {item.action}
                    </span>
                    <span className="text-xs text-[#c8d6e8] truncate">{item.target}</span>
                  </div>
                  <p className="text-[11px] text-[#7a94b0] mt-0.5">{item.detail}</p>
                  <p className="text-[10px] text-[#4a6380] mt-0.5">
                    in <span className="text-[#7a94b0]">{item.board}</span>
                  </p>
                </div>
                <span className="text-[10px] text-[#4a6380] whitespace-nowrap shrink-0">{item.time}</span>
              </div>
            </div>
          </div>
        ))}
        <div className="pt-2 border-t border-white/5">
          <button className="w-full py-2.5 text-xs text-[#4a9eff] hover:text-blue-300
            transition-colors flex items-center justify-center gap-1">
            Load more <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Settings Panel ───────────────────────────────────────────────────────────

function SidebarToggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange}
      className={`w-9 h-5 rounded-full transition-colors shrink-0 ${value ? "bg-[#4a9eff]" : "bg-white/15"}`}>
      <div className={`w-4 h-4 rounded-full bg-white shadow mt-0.5 transition-transform ${value ? "translate-x-4" : "translate-x-0.5"}`} />
    </button>
  );
}

function WorkspaceSettingsPanel({ onClose }: { onClose: () => void }) {
  const [wName,        setWName]        = useState("My Workspace");
  const [notifBoard,   setNotifBoard]   = useState(true);
  const [notifMention, setNotifMention] = useState(true);
  const [notifDue,     setNotifDue]     = useState(false);
  const [twoFa,        setTwoFa]        = useState(false);
  const [guestAccess,  setGuestAccess]  = useState(true);
  const [saved,        setSaved]        = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <SlidePanel title="Workspace Settings" onClose={onClose}>
      <div className="divide-y divide-white/5">
        <div className="p-4 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-[#7a94b0] font-semibold">General</p>
          <div className="space-y-1">
            <label className="text-xs text-[#c8d6e8]">Workspace name</label>
            <input value={wName} onChange={(e) => setWName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2
                text-sm text-white outline-none focus:border-[#4a9eff]/60" />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[#c8d6e8]">Workspace URL</label>
            <div className="flex items-center bg-white/5 border border-white/10 rounded-lg px-3 py-2">
              <span className="text-xs text-[#7a94b0]">trello.com/w/</span>
              <input defaultValue="myworkspace" className="flex-1 bg-transparent text-xs text-white outline-none min-w-0" />
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-[#7a94b0] font-semibold">Notifications</p>
          {([
            { label: "Board activity",  sub: "Cards moved, created, etc.",   val: notifBoard,   set: setNotifBoard   },
            { label: "Mentions",        sub: "When someone @mentions you",    val: notifMention, set: setNotifMention },
            { label: "Due date alerts", sub: "24 hours before a card is due", val: notifDue,     set: setNotifDue     },
          ] as const).map(({ label, sub, val, set }) => (
            <div key={label} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-white">{label}</p>
                <p className="text-xs text-[#7a94b0]">{sub}</p>
              </div>
              <SidebarToggle value={val} onChange={() => set((v: boolean) => !v)} />
            </div>
          ))}
        </div>

        <div className="p-4 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-[#7a94b0] font-semibold">Security</p>
          {([
            { label: "Two-factor auth", sub: "Require 2FA for all members", val: twoFa,       set: setTwoFa       },
            { label: "Guest access",    sub: "Allow guests on boards",       val: guestAccess, set: setGuestAccess },
          ] as const).map(({ label, sub, val, set }) => (
            <div key={label} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-white">{label}</p>
                <p className="text-xs text-[#7a94b0]">{sub}</p>
              </div>
              <SidebarToggle value={val} onChange={() => set((v: boolean) => !v)} />
            </div>
          ))}
        </div>

        <div className="p-4 space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-[#7a94b0] font-semibold">Danger zone</p>
          <button className="flex items-center gap-2 w-full px-3 py-2 rounded-lg
            bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm transition-colors">
            <Trash2 className="h-4 w-4" /> Delete workspace
          </button>
        </div>

        <div className="p-4">
          <button onClick={save}
            className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all
              flex items-center justify-center gap-2
              ${saved ? "bg-emerald-500 text-white" : "bg-[#4a9eff] hover:bg-blue-500 text-white"}`}>
            {saved ? <><Check className="h-4 w-4" /> Saved!</> : "Save changes"}
          </button>
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Notifications Panel ──────────────────────────────────────────────────────

function NotificationsPanel({ onClose }: { onClose: () => void }) {
  const [notifs, setNotifs] = useState(FAKE_NOTIFICATIONS);
  const unread = notifs.filter((n) => !n.read).length;
  const markAll = () => setNotifs((n) => n.map((x) => ({ ...x, read: true })));

  return (
    <SlidePanel title="Notifications" onClose={onClose}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-[#7a94b0]">{unread} unread</span>
          {unread > 0 && (
            <button onClick={markAll} className="text-xs text-[#4a9eff] hover:text-blue-300 transition-colors">
              Mark all read
            </button>
          )}
        </div>
        <div className="space-y-1">
          {notifs.map((n) => (
            <div key={n.id}
              onClick={() => setNotifs((prev) => prev.map((x) => x.id === n.id ? { ...x, read: true } : x))}
              className={`flex items-start gap-3 px-3 py-3 rounded-xl cursor-pointer
                transition-colors hover:bg-white/5 ${!n.read ? "bg-[#4a9eff]/5" : ""}`}>
              <MiniAvatar initials={n.avatar} gradient={n.color} size="sm" />
              <div className="flex-1 min-w-0">
                <p className={`text-xs leading-snug ${n.read ? "text-[#7a94b0]" : "text-white"}`}>{n.text}</p>
                <p className="text-[10px] text-[#4a6380] mt-0.5">{n.time}</p>
              </div>
              {!n.read && <div className="w-2 h-2 rounded-full bg-[#4a9eff] shrink-0 mt-1" />}
            </div>
          ))}
        </div>
        {notifs.every((n) => n.read) && (
          <p className="text-center text-sm text-[#7a94b0] py-6">You&apos;re all caught up 🎉</p>
        )}
      </div>
    </SlidePanel>
  );
}

// ─── Table View Panel ─────────────────────────────────────────────────────────

function TableViewPanel({ onClose }: { onClose: () => void }) {
  const [filter, setFilter] = useState("");
  const rows = filter
    ? FAKE_TABLE_CARDS.filter((c) =>
        c.title.toLowerCase().includes(filter.toLowerCase()) ||
        c.board.toLowerCase().includes(filter.toLowerCase())
      )
    : FAKE_TABLE_CARDS;

  return (
    <SlidePanel title="Table View" onClose={onClose}>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2
          focus-within:border-[#4a9eff]/50">
          <Filter className="h-3.5 w-3.5 text-[#7a94b0] shrink-0" />
          <input value={filter} onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter cards..."
            className="flex-1 bg-transparent text-xs text-white placeholder-[#7a94b0] outline-none" />
        </div>
        <div className="rounded-xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto] gap-0 bg-white/5 px-3 py-2 border-b border-white/10">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7a94b0]">Card</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7a94b0] pr-4">Priority</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7a94b0]">Due</span>
          </div>
          {rows.map((card) => (
            <div key={card.id}
              className="grid grid-cols-[1fr_auto_auto] gap-0 px-3 py-2.5 border-b border-white/5
                last:border-0 hover:bg-white/3 transition-colors">
              <div className="min-w-0 pr-3">
                <p className="text-xs text-white font-medium truncate">{card.title}</p>
                <p className="text-[10px] text-[#7a94b0]">{card.board} · {card.list}</p>
              </div>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded self-center mr-3
                ${PRIORITY_COLOR[card.priority] ?? ""}`}>
                {card.priority}
              </span>
              <span className="text-[10px] text-[#7a94b0] self-center flex items-center gap-1">
                <Clock className="h-3 w-3" />{card.due}
              </span>
            </div>
          ))}
          {rows.length === 0 && (
            <p className="text-center text-xs text-[#7a94b0] py-6">No results</p>
          )}
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Calendar View Panel ──────────────────────────────────────────────────────

function CalendarViewPanel({ onClose }: { onClose: () => void }) {
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const offset = 3; // April 2026 starts on Wednesday

  return (
    <SlidePanel title="Calendar View" onClose={onClose}>
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <button className="p-1 rounded hover:bg-white/10 text-[#7a94b0] hover:text-white transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-white">April 2026</span>
          <button className="p-1 rounded hover:bg-white/10 text-[#7a94b0] hover:text-white transition-colors">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weekdays.map((d) => (
            <div key={d} className="text-center text-[10px] text-[#7a94b0] font-semibold py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: offset }).map((_, i) => <div key={`empty-${i}`} />)}
          {FAKE_CALENDAR.map(({ day, events }) => (
            <div key={day}
              className={`min-h-[36px] rounded-lg p-1 transition-colors cursor-pointer
                ${events.length > 0
                  ? "bg-[#4a9eff]/10 border border-[#4a9eff]/30 hover:bg-[#4a9eff]/20"
                  : "hover:bg-white/5"
                }`}>
              <span className={`text-[11px] font-medium ${events.length > 0 ? "text-[#4a9eff]" : "text-[#7a94b0]"}`}>
                {day}
              </span>
              {events.map((ev, i) => (
                <div key={i} className="mt-0.5 text-[8px] leading-tight text-[#4a9eff] truncate">{ev}</div>
              ))}
            </div>
          ))}
        </div>
        <div className="space-y-1 pt-2 border-t border-white/5">
          <p className="text-[10px] uppercase tracking-widest text-[#7a94b0] font-semibold mb-2">Upcoming</p>
          {FAKE_CALENDAR.filter((d) => d.events.length > 0).map(({ day, events }) => (
            <div key={day} className="flex items-start gap-2.5 py-1.5">
              <div className="w-7 h-7 rounded-lg bg-[#4a9eff]/15 flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-[#4a9eff]">{day}</span>
              </div>
              <div className="min-w-0">
                {events.map((ev, i) => (
                  <p key={i} className="text-xs text-[#c8d6e8] truncate">{ev}</p>
                ))}
                <p className="text-[10px] text-[#4a6380]">April {day}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Timeline View Panel ──────────────────────────────────────────────────────

function TimelineViewPanel({ onClose }: { onClose: () => void }) {
  const lanes = [
    { board: "Product Roadmap", color: "#4a9eff", tasks: [
      { title: "Onboarding redesign", start: 1,  span: 8 },
      { title: "A/B test setup",      start: 10, span: 5 },
    ]},
    { board: "Engineering", color: "#a78bfa", tasks: [
      { title: "API rate limiting",   start: 3, span: 6 },
      { title: "Fix navbar bug",      start: 1, span: 3 },
    ]},
    { board: "Design System", color: "#34d399", tasks: [
      { title: "Token audit",         start: 1,  span: 4  },
      { title: "Component library",   start: 6,  span: 10 },
    ]},
    { board: "Marketing", color: "#fb923c", tasks: [
      { title: "Analytics dashboard", start: 5, span: 7 },
    ]},
  ];
  const cols = 16;

  return (
    <SlidePanel title="Timeline View" onClose={onClose}>
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-[#7a94b0]">April – May 2026</span>
          <span className="text-[10px] bg-[#4a9eff]/20 text-[#4a9eff] px-2 py-0.5 rounded-full font-semibold">New</span>
        </div>
        <div className="flex gap-0 border-b border-white/10 pb-1">
          <div className="w-[90px] shrink-0" />
          <div className="flex-1 grid text-[9px] text-[#4a6380]"
            style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {Array.from({ length: cols }, (_, i) => (
              <span key={i} className="text-center">{i + 1}</span>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {lanes.map((lane) => (
            <div key={lane.board} className="flex items-center gap-0">
              <div className="w-[90px] shrink-0 text-[11px] text-[#c8d6e8] truncate pr-2">{lane.board}</div>
              <div className="flex-1 relative h-10"
                style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
                {Array.from({ length: cols }, (_, i) => (
                  <div key={i} className="border-r border-white/5 h-full" />
                ))}
                {lane.tasks.map((task) => (
                  <div key={task.title}
                    className="absolute top-1 rounded-md px-1.5 flex items-center h-8 cursor-pointer hover:brightness-110 transition-all"
                    style={{
                      left:            `${((task.start - 1) / cols) * 100}%`,
                      width:           `${(task.span  / cols) * 100}%`,
                      backgroundColor: `${lane.color}30`,
                      border:          `1px solid ${lane.color}60`,
                    }}>
                    <span className="text-[10px] font-medium truncate" style={{ color: lane.color }}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-[#4a6380] text-center pt-2">Drag to resize · Click to open</p>
      </div>
    </SlidePanel>
  );
}

// ─── NavItem / BoardItem ──────────────────────────────────────────────────────

function IconBtn({ children, title, onClick }: {
  children: React.ReactNode; title: string; onClick?: () => void;
}) {
  return (
    <button title={title} onClick={onClick}
      className="flex h-6 w-6 items-center justify-center rounded-md text-[#7a94b0]
        transition-colors hover:bg-white/6 hover:text-white">
      {children}
    </button>
  );
}

function Divider() {
  return <div className="mx-3 my-2 h-px bg-white/8" />;
}

function SectionHeader({ label, open, onToggle, actions }: {
  label: string; open: boolean; onToggle: () => void; actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-3 py-1">
      <button onClick={onToggle}
        className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest
          text-[#7a94b0] transition-colors hover:text-white">
        {open ? <ChevronDown className="h-2.5 w-2.5" /> : <ChevronRight className="h-2.5 w-2.5" />}
        {label}
      </button>
      {actions && <div>{actions}</div>}
    </div>
  );
}

function NavItem({ icon, label, to, active, badge, onClick }: {
  icon: React.ReactNode; label: string; to?: string;
  active?: boolean; badge?: string; onClick?: () => void;
}) {
  const cls = `group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors
    ${active
      ? "bg-[#4a9eff]/15 text-[#4a9eff] font-medium"
      : "text-[#c8d6e8] hover:bg-white/6 hover:text-white"
    }`;
  const content = (
    <>
      <span className={`shrink-0 transition-colors ${active ? "text-[#4a9eff]" : "text-[#7a94b0] group-hover:text-white"}`}>
        {icon}
      </span>
      <span className="flex-1 truncate text-left">{label}</span>
      {badge && (
        <span className="shrink-0 rounded-full bg-[#4a9eff]/20 px-1.5 py-px text-[10px] font-semibold text-[#4a9eff]">
          {badge}
        </span>
      )}
    </>
  );
  if (to) return <Link to={to} className={cls}>{content}</Link>;
  return <button onClick={onClick} className={cls}>{content}</button>;
}

function BoardItem({ board, active, onToggleStar, onClick }: {
  board: Board; active: boolean; onToggleStar: (id: string) => void; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className={`group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12.5px] transition-colors
        ${active
          ? "bg-[#4a9eff]/15 text-[#4a9eff] font-medium"
          : "text-[#c8d6e8] hover:bg-white/6 hover:text-white"
        }`}>
      <div className="h-[18px] w-[22px] shrink-0 rounded-[3px]"
        style={{ backgroundColor: `hsl(${board.background})` }} />
      <span className="flex-1 truncate text-left">{board.title}</span>
      <span role="button" aria-label={board.starred ? "Unstar board" : "Star board"}
        onClick={(e) => { e.stopPropagation(); onToggleStar(board.id); }}
        className={`shrink-0 flex h-5 w-5 items-center justify-center rounded transition-all
          ${board.starred ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
        <Star className={`h-3 w-3 transition-colors ${board.starred ? "fill-yellow-400 text-yellow-400" : "text-[#7a94b0] hover:text-white"}`} />
      </span>
    </button>
  );
}

// ─── Panel type ───────────────────────────────────────────────────────────────

type PanelType = "members" | "activity" | "settings" | "notifications" | "table" | "calendar" | "timeline" | null;

// ─── Main Sidebar ─────────────────────────────────────────────────────────────

export function WorkspaceSidebar({
  boards,
  onToggleStar,
  onCreateBoard,
  collapsed,
  onToggleCollapse,
  onClose,
}: WorkspaceSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const [workspaceOpen, setWorkspaceOpen] = useState(true);
  const [starredOpen,   setStarredOpen]   = useState(true);
  const [viewsOpen,     setViewsOpen]     = useState(true);
  const [searchQuery,   setSearchQuery]   = useState("");
  const [activePanel,   setActivePanel]   = useState<PanelType>(null);

  const starredBoards  = boards.filter((b) => b.starred);
  const filteredBoards = boards.filter((b) =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const currentPath = location.pathname;
  const openPanel   = (p: PanelType) => setActivePanel(p);
  const closePanel  = () => setActivePanel(null);

  const handleNavClick = (fn: () => void) => {
    fn();
    // Auto-close sidebar drawer on mobile after navigation
    onClose?.();
  };

  // ── Panels ──────────────────────────────────────────────────────────────────
  const panels = (
    <>
      {activePanel === "members"       && <MembersPanel           onClose={closePanel} />}
      {activePanel === "activity"      && <ActivityPanel          onClose={closePanel} />}
      {activePanel === "settings"      && <WorkspaceSettingsPanel onClose={closePanel} />}
      {activePanel === "notifications" && <NotificationsPanel     onClose={closePanel} />}
      {activePanel === "table"         && <TableViewPanel         onClose={closePanel} />}
      {activePanel === "calendar"      && <CalendarViewPanel      onClose={closePanel} />}
      {activePanel === "timeline"      && <TimelineViewPanel      onClose={closePanel} />}
    </>
  );

  // ── Collapsed rail ──────────────────────────────────────────────────────────
  if (collapsed) {
    return (
      <>
        {panels}
        <div className="relative flex h-full w-14 shrink-0 flex-col items-center
          border-r border-white/10 bg-[#1e2a3b] py-3 group/rail">
          {/* Expand button */}
          <button
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="absolute -right-4 top-6 z-20 flex h-8 w-8 items-center justify-center
              rounded-full border-2 border-white/15 bg-[#2d3f56] shadow-lg shadow-black/30
              opacity-0 transition-all duration-150 group-hover/rail:opacity-100
              hover:bg-[#4a9eff] hover:border-[#4a9eff] hover:scale-110 active:scale-95"
          >
            <ChevronRight className="h-4 w-4 text-white" />
          </button>

          <div className="mb-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
            bg-gradient-to-br from-[#4a9eff] to-[#7b5ea7] text-sm font-bold text-white">
            W
          </div>

          <div className="flex flex-col items-center gap-0.5 w-full px-2">
            {([
              { icon: <LayoutDashboard className="h-4 w-4" />, to: "/",   tip: "Boards"   },
              { icon: <Users     className="h-4 w-4" />,                  tip: "Members",  panel: "members"  as PanelType },
              { icon: <Settings  className="h-4 w-4" />,                  tip: "Settings", panel: "settings" as PanelType },
              { icon: <Bell      className="h-4 w-4" />,                  tip: "Notifs",   panel: "notifications" as PanelType },
            ] as const).map((item, i) => (
              <button key={i} title={item.tip}
                onClick={() => {
                  if ("to" in item && item.to) { navigate(item.to); onClose?.(); }
                  else if ("panel" in item && item.panel) openPanel(item.panel);
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors
                  ${"to" in item && currentPath === item.to
                    ? "bg-[#4a9eff]/20 text-[#4a9eff]"
                    : "text-[#7a94b0] hover:bg-white/6 hover:text-white"
                  }`}>
                {item.icon}
              </button>
            ))}
            <div className="my-2 h-px w-8 bg-white/10" />
            {boards.slice(0, 5).map((board) => (
              <button key={board.id} title={board.title}
                onClick={() => { navigate(`/board/${board.id}`); onClose?.(); }}
                className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors
                  ${currentPath === `/board/${board.id}` ? "ring-2 ring-[#4a9eff]" : "hover:ring-2 hover:ring-white/20"}`}>
                <div className="h-5 w-6 rounded-[3px]" style={{ backgroundColor: `hsl(${board.background})` }} />
              </button>
            ))}
          </div>
        </div>
      </>
    );
  }

  // ── Expanded sidebar ────────────────────────────────────────────────────────
  return (
    <>
      {panels}
      <div className="relative flex h-full w-[260px] shrink-0 flex-col overflow-hidden
        border-r border-white/10 bg-[#1e2a3b] transition-all duration-200 group/sidebar">

        {/* Mobile close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-20 flex md:hidden h-7 w-7 items-center
              justify-center rounded-lg hover:bg-white/10 text-[#7a94b0] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Desktop collapse button */}
        <button onClick={onToggleCollapse} title="Collapse sidebar"
          className="absolute -right-4 top-6 z-20 hidden md:flex h-8 w-8 items-center justify-center
            rounded-full border-2 border-white/15 bg-[#2d3f56] shadow-lg shadow-black/30
            opacity-0 transition-all duration-150 group-hover/sidebar:opacity-100
            hover:bg-[#4a9eff] hover:border-[#4a9eff] hover:scale-110 active:scale-95">
          <ChevronLeft className="h-4 w-4 text-white" />
        </button>

        {/* Workspace header */}
        <div className="flex items-center gap-2.5 border-b border-white/10 bg-black/10 px-3 py-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
            bg-gradient-to-br from-[#4a9eff] to-[#7b5ea7] text-sm font-bold text-white">
            W
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[13px] font-semibold text-white">My Workspace</h3>
            <span className="mt-0.5 inline-flex items-center rounded px-1.5 py-px text-[10px]
              font-semibold uppercase tracking-wide bg-[#4a9eff]/20 text-[#4a9eff]">
              Free
            </span>
          </div>
          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover/sidebar:opacity-100">
            <IconBtn title="Notifications" onClick={() => openPanel("notifications")}>
              <Bell className="h-3.5 w-3.5" />
            </IconBtn>
            <IconBtn title="Settings" onClick={() => openPanel("settings")}>
              <Settings className="h-3.5 w-3.5" />
            </IconBtn>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-white/8 bg-[#253447]
            px-2.5 py-1.5 transition-colors hover:border-white/15 focus-within:border-[#4a9eff]/50">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#7a94b0]" />
            <input type="text" placeholder="Search boards..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-[12.5px] text-[#c8d6e8]
                placeholder:text-[#7a94b0] outline-none min-w-0" />
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-1
          [scrollbar-width:thin] [scrollbar-color:#ffffff1a_transparent]">

          <nav className="space-y-0.5 px-2">
            <NavItem icon={<LayoutDashboard className="h-4 w-4" />} label="Boards"
              to="/" active={currentPath === "/"} />
            <NavItem icon={<Users     className="h-4 w-4" />} label="Members"            badge="3" onClick={() => openPanel("members")} />
            <NavItem icon={<Activity  className="h-4 w-4" />} label="Activity"                     onClick={() => openPanel("activity")} />
            <NavItem icon={<Settings  className="h-4 w-4" />} label="Workspace settings"           onClick={() => openPanel("settings")} />
          </nav>

          <Divider />

          <SectionHeader label="Workspace views" open={viewsOpen} onToggle={() => setViewsOpen(!viewsOpen)} />
          {viewsOpen && (
            <div className="space-y-0.5 px-2">
              <NavItem icon={<Table        className="h-4 w-4" />} label="Table"    onClick={() => openPanel("table")}    />
              <NavItem icon={<CalendarDays className="h-4 w-4" />} label="Calendar" onClick={() => openPanel("calendar")} />
              <NavItem icon={<GitBranch    className="h-4 w-4" />} label="Timeline" badge="New" onClick={() => openPanel("timeline")} />
            </div>
          )}

          <Divider />

          {starredBoards.length > 0 && (
            <>
              <SectionHeader label="Starred" open={starredOpen} onToggle={() => setStarredOpen(!starredOpen)} />
              {starredOpen && (
                <div className="space-y-0.5 px-2">
                  {starredBoards.map((board) => (
                    <BoardItem key={board.id} board={board}
                      active={currentPath === `/board/${board.id}`}
                      onToggleStar={onToggleStar}
                      onClick={() => handleNavClick(() => navigate(`/board/${board.id}`))} />
                  ))}
                </div>
              )}
              <Divider />
            </>
          )}

          <SectionHeader
            label="Your boards"
            open={workspaceOpen}
            onToggle={() => setWorkspaceOpen(!workspaceOpen)}
            actions={
              <div className="flex items-center gap-0.5">
                <button title="Sort"
                  className="flex h-5 w-5 items-center justify-center rounded text-[#7a94b0]
                    transition-colors hover:bg-white/6 hover:text-white">
                  <AlignLeft className="h-3 w-3" />
                </button>
                <button title="Create board" onClick={onCreateBoard}
                  className="flex h-5 w-5 items-center justify-center rounded text-[#7a94b0]
                    transition-colors hover:bg-white/6 hover:text-white">
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            }
          />
          {workspaceOpen && (
            <div className="space-y-0.5 px-2">
              {filteredBoards.length > 0 ? (
                filteredBoards.map((board) => (
                  <BoardItem key={board.id} board={board}
                    active={currentPath === `/board/${board.id}`}
                    onToggleStar={onToggleStar}
                    onClick={() => handleNavClick(() => navigate(`/board/${board.id}`))} />
                ))
              ) : (
                <p className="px-2 py-3 text-center text-[12px] text-[#7a94b0]">
                  No boards match &ldquo;{searchQuery}&rdquo;
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}