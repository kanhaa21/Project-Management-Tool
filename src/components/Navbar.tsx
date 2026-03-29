import { useState, useRef, useEffect } from "react";
import {
  Plus, Search, Bell, ChevronDown, LogOut, Settings,
  Activity, CreditCard, UserCircle, RefreshCw, Check, X,
  Layout, Moon, Sun, Edit2, Shield, Clock,
  Mail, MapPin, Link as LinkIcon, Flag, CheckSquare, AlertCircle,
  Trash2, Save, Camera, ChevronRight, HelpCircle, Megaphone,
  LayoutGrid, Menu,
} from "lucide-react";
import { Link } from "react-router-dom";

// ─── Fake data ─────────────────────────────────────────────────────────────────

const FAKE_USER = {
  name: "Alex Mercer",
  username: "@alexmercer",
  email: "alex.mercer@workspace.io",
  avatar: "AM",
  avatarColor: "from-violet-500 to-indigo-600",
  role: "Product Designer",
  bio: "Building beautiful products. Obsessed with UX, design systems, and clean code.",
  location: "San Francisco, CA",
  website: "alexmercer.design",
  joinedDate: "March 2023",
  stats: { boards: 12, cards: 84, activity: 237 },
};

const FAKE_ACCOUNTS = [
  { id: "1", name: "Alex Mercer",     email: "alex.mercer@workspace.io", avatar: "AM", avatarColor: "from-violet-500 to-indigo-600", active: true  },
  { id: "2", name: "Design Studio",   email: "studio@designco.io",       avatar: "DS", avatarColor: "from-rose-500 to-pink-600",     active: false },
  { id: "3", name: "Alex (Personal)", email: "alex@personal.dev",        avatar: "AP", avatarColor: "from-emerald-500 to-teal-600",  active: false },
];

const FAKE_NOTIFICATIONS = [
  { id: "1", text: "Jordan moved \u201cQ3 Roadmap\u201d to Done",      time: "2m ago",  read: false, avatar: "JD", avatarColor: "from-orange-400 to-amber-500"  },
  { id: "2", text: "Sara commented on \u201cDesign System\u201d",       time: "1h ago",  read: false, avatar: "SR", avatarColor: "from-sky-400 to-blue-500"       },
  { id: "3", text: "You were added to \u201cMarketing Q4\u201d",        time: "3h ago",  read: true,  avatar: "MK", avatarColor: "from-fuchsia-400 to-purple-500" },
];

const FAKE_ACTIVITY = [
  { id: "1", action: "Moved",     target: "Landing page redesign", detail: "In Progress \u2192 Done",                    board: "Product Roadmap", time: "2 minutes ago", avatar: "AM", avatarColor: "from-violet-500 to-indigo-600" },
  { id: "2", action: "Commented", target: "API rate limiting",     detail: "\u201cLet\u2019s revisit this.\u201d",       board: "Engineering",     time: "1 hour ago",    avatar: "AM", avatarColor: "from-violet-500 to-indigo-600" },
  { id: "3", action: "Created",   target: "Q4 OKR Planning",       detail: "New card added",                              board: "Strategy",        time: "3 hours ago",   avatar: "AM", avatarColor: "from-violet-500 to-indigo-600" },
  { id: "4", action: "Completed", target: "Figma component audit", detail: "Checklist item checked",                      board: "Design System",   time: "Yesterday",     avatar: "AM", avatarColor: "from-violet-500 to-indigo-600" },
  { id: "5", action: "Added",     target: "Sara Chen",             detail: "to Design System board",                      board: "Design System",   time: "2 days ago",    avatar: "AM", avatarColor: "from-violet-500 to-indigo-600" },
  { id: "6", action: "Archived",  target: "Old Marketing Assets",  detail: "List archived",                               board: "Marketing",       time: "3 days ago",    avatar: "AM", avatarColor: "from-violet-500 to-indigo-600" },
];

const FAKE_CARDS = [
  { id: "1", title: "Redesign onboarding flow",   board: "Product Roadmap", list: "In Progress", priority: "high",   dueDate: "Apr 2",  checklist: { done: 3, total: 5 }, overdue: false },
  { id: "2", title: "Fix navbar z-index bug",      board: "Engineering",     list: "To Do",       priority: "medium", dueDate: "Mar 29", checklist: { done: 0, total: 3 }, overdue: true  },
  { id: "3", title: "Write Q2 retrospective doc",  board: "Strategy",        list: "In Progress", priority: "low",    dueDate: "Apr 5",  checklist: { done: 1, total: 2 }, overdue: false },
  { id: "4", title: "Token audit — spacing scale", board: "Design System",   list: "Review",      priority: "high",   dueDate: "Apr 1",  checklist: { done: 4, total: 4 }, overdue: false },
  { id: "5", title: "Set up analytics dashboard",  board: "Marketing",       list: "To Do",       priority: "medium", dueDate: "Apr 10", checklist: { done: 0, total: 0 }, overdue: false },
];

const PRIORITY_COLORS: Record<string, string> = {
  high:   "bg-rose-500/20 text-rose-400 border-rose-500/30",
  medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  low:    "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
};

const ACTION_COLORS: Record<string, string> = {
  Moved:     "bg-blue-500/20 text-blue-400",
  Commented: "bg-violet-500/20 text-violet-400",
  Created:   "bg-green-500/20 text-green-400",
  Completed: "bg-teal-500/20 text-teal-400",
  Added:     "bg-amber-500/20 text-amber-400",
  Archived:  "bg-gray-500/20 text-gray-400",
};

// ─── Types ─────────────────────────────────────────────────────────────────────

interface NavbarProps {
  boards: any[];
  onCreateBoard: () => void;
  onSearch?: (filtered: any[]) => void;
  /** Called when hamburger is tapped on mobile */
  onOpenSidebar?: () => void;
}

type ActivePanel = "profile" | "activity" | "cards" | "settings" | "logout" | null;

// ─── Avatar ────────────────────────────────────────────────────────────────────

function Avatar({ initials, gradientClass, size = "md" }: {
  initials: string; gradientClass: string; size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizes: Record<string, string> = {
    sm: "w-6 h-6 text-[10px]", md: "w-8 h-8 text-xs",
    lg: "w-10 h-10 text-sm",   xl: "w-16 h-16 text-lg",
  };
  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br ${gradientClass}
      flex items-center justify-center font-bold text-white shrink-0 shadow-sm`}>
      {initials}
    </div>
  );
}

// ─── Slide panel wrapper ────────────────────────────────────────────────────────

function SlidePanel({ title, onClose, children, width = "w-96" }: {
  title: string; onClose: () => void; children: React.ReactNode; width?: string;
}) {
  return (
    <div className="fixed inset-0 z-[200] flex">
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`${width} max-w-[96vw] h-full bg-[#1a1c1f] border-l border-white/10
        flex flex-col shadow-2xl overflow-hidden`}
        style={{ animation: "slideInRight 0.22s cubic-bezier(0.22,1,0.36,1) both" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
          <h2 className="text-sm font-semibold text-gray-100">{title}</h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-gray-200">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

// ─── Confirm dialog ────────────────────────────────────────────────────────────

function ConfirmDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-[#1a1c1f] border border-white/10 rounded-2xl
        shadow-2xl w-full max-w-xs p-6 flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
          <LogOut className="h-5 w-5 text-red-400" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-100">Log out of BoardBuddy?</p>
          <p className="text-xs text-gray-500 mt-1">You can always log back in anytime.</p>
        </div>
        <div className="flex gap-2 w-full">
          <button onClick={onCancel}
            className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-gray-300 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-sm text-white font-medium transition-colors">
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Profile Panel ─────────────────────────────────────────────────────────────

function ProfilePanel({ onClose }: { onClose: () => void }) {
  const [editing,  setEditing]  = useState(false);
  const [name,     setName]     = useState(FAKE_USER.name);
  const [bio,      setBio]      = useState(FAKE_USER.bio);
  const [location, setLocation] = useState(FAKE_USER.location);
  const [website,  setWebsite]  = useState(FAKE_USER.website);

  return (
    <SlidePanel title="Profile" onClose={onClose}>
      <div className="h-24 bg-gradient-to-r from-violet-600/60 via-indigo-600/60 to-blue-600/60 relative shrink-0">
        <div className="absolute -bottom-8 left-5">
          <div className="relative">
            <Avatar initials={FAKE_USER.avatar} gradientClass={FAKE_USER.avatarColor} size="xl" />
            <button className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#1a1c1f]
              border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
              <Camera className="h-3 w-3 text-gray-400" />
            </button>
          </div>
        </div>
        <button onClick={() => setEditing((v) => !v)}
          className="absolute top-3 right-4 flex items-center gap-1.5 px-2.5 py-1
            bg-black/30 hover:bg-black/50 rounded-lg text-xs text-white backdrop-blur-sm transition-colors">
          <Edit2 className="h-3 w-3" />{editing ? "Cancel" : "Edit"}
        </button>
      </div>
      <div className="px-5 pt-12 pb-5 space-y-5">
        {editing ? (
          <div className="space-y-2">
            <input value={name} onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2
                text-sm text-gray-100 outline-none focus:ring-2 ring-indigo-500/50" />
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2
                text-sm text-gray-300 outline-none focus:ring-2 ring-indigo-500/50 resize-none" />
          </div>
        ) : (
          <div>
            <h3 className="text-base font-bold text-gray-100">{name}</h3>
            <p className="text-xs text-indigo-400 font-medium">{FAKE_USER.username}</p>
            <p className="text-sm text-gray-400 mt-1.5 leading-relaxed">{bio}</p>
          </div>
        )}
        <div className="space-y-2">
          {editing ? (
            <>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                <input value={location} onChange={(e) => setLocation(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5
                    text-xs text-gray-300 outline-none focus:ring-2 ring-indigo-500/50" />
              </div>
              <div className="flex items-center gap-2">
                <LinkIcon className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                <input value={website} onChange={(e) => setWebsite(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5
                    text-xs text-gray-300 outline-none focus:ring-2 ring-indigo-500/50" />
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs text-gray-400"><MapPin className="h-3.5 w-3.5 text-gray-500 shrink-0" />{location}</div>
              <div className="flex items-center gap-2 text-xs text-indigo-400"><LinkIcon className="h-3.5 w-3.5 text-gray-500 shrink-0" />{website}</div>
              <div className="flex items-center gap-2 text-xs text-gray-400"><Clock className="h-3.5 w-3.5 text-gray-500 shrink-0" />Joined {FAKE_USER.joinedDate}</div>
              <div className="flex items-center gap-2 text-xs text-gray-400"><Mail className="h-3.5 w-3.5 text-gray-500 shrink-0" />{FAKE_USER.email}</div>
            </>
          )}
        </div>
        {editing && (
          <button onClick={() => setEditing(false)}
            className="flex items-center gap-2 w-full justify-center py-2 rounded-lg
              bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors">
            <Save className="h-4 w-4" /> Save changes
          </button>
        )}
        <div className="grid grid-cols-3 gap-2">
          {([
            { label: "Boards",  value: FAKE_USER.stats.boards,   icon: Layout     },
            { label: "Cards",   value: FAKE_USER.stats.cards,    icon: CreditCard },
            { label: "Actions", value: FAKE_USER.stats.activity, icon: Activity   },
          ] as const).map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-white/5 rounded-xl p-3 text-center">
              <Icon className="h-4 w-4 text-gray-500 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-100">{value}</p>
              <p className="text-[10px] text-gray-500">{label}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3">
          <Shield className="h-4 w-4 text-indigo-400 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-indigo-300">{FAKE_USER.role}</p>
            <p className="text-[10px] text-indigo-500/70">Member since {FAKE_USER.joinedDate}</p>
          </div>
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Activity Panel ────────────────────────────────────────────────────────────

function ActivityPanel({ onClose }: { onClose: () => void }) {
  return (
    <SlidePanel title="Recent Activity" onClose={onClose}>
      <div className="px-5 py-4 space-y-1">
        <p className="text-xs text-gray-500 mb-4">Your last 30 days of actions across all boards.</p>
        {FAKE_ACTIVITY.map((item, i) => (
          <div key={item.id} className="flex gap-3 py-3">
            <div className="flex flex-col items-center shrink-0">
              <div className={`w-2 h-2 rounded-full mt-1 shrink-0
                ${ACTION_COLORS[item.action]?.split(" ")[0] ?? "bg-gray-500"}`} />
              {i < FAKE_ACTIVITY.length - 1 && (
                <div className="w-px flex-1 bg-white/5 mt-1 min-h-[24px]" />
              )}
            </div>
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md
                      ${ACTION_COLORS[item.action] ?? "bg-gray-500/20 text-gray-400"}`}>
                      {item.action}
                    </span>
                    <span className="text-sm text-gray-200 font-medium truncate">{item.target}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{item.detail}</p>
                  <p className="text-[10px] text-gray-600 mt-0.5">in <span className="text-gray-500">{item.board}</span></p>
                </div>
                <span className="text-[10px] text-gray-600 whitespace-nowrap shrink-0 mt-0.5">{item.time}</span>
              </div>
            </div>
          </div>
        ))}
        <div className="pt-2 border-t border-white/5">
          <button className="w-full py-2.5 text-xs text-indigo-400 hover:text-indigo-300
            transition-colors flex items-center justify-center gap-1">
            Load more activity <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Cards Panel ───────────────────────────────────────────────────────────────

function CardsPanel({ onClose }: { onClose: () => void }) {
  const [filter, setFilter] = useState<"all" | "overdue" | "due-soon">("all");
  const filtered = FAKE_CARDS.filter((c) => {
    if (filter === "overdue")  return c.overdue;
    if (filter === "due-soon") return !c.overdue;
    return true;
  });
  return (
    <SlidePanel title="My Cards" onClose={onClose}>
      <div className="px-5 py-4 space-y-4">
        <div className="flex gap-1.5 flex-wrap">
          {(["all", "overdue", "due-soon"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
                ${filter === f ? "bg-indigo-500 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
              {f === "all" ? "All cards" : f === "overdue" ? "Overdue" : "Upcoming"}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {filtered.map((card) => (
            <div key={card.id}
              className="bg-white/5 hover:bg-white/8 border border-white/8 rounded-xl p-3.5 cursor-pointer transition-colors">
              <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${PRIORITY_COLORS[card.priority] ?? ""}`}>
                  <Flag className="h-2.5 w-2.5 inline mr-0.5" />{card.priority}
                </span>
                {card.overdue && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded
                    bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-0.5">
                    <AlertCircle className="h-2.5 w-2.5" /> Overdue
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-100 font-medium leading-snug">{card.title}</p>
              <p className="text-[10px] text-gray-500 mt-1">{card.board} · {card.list}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className={`text-xs flex items-center gap-1 ${card.overdue ? "text-red-400" : "text-gray-500"}`}>
                  <Clock className="h-3 w-3" /> {card.dueDate}
                </span>
                {card.checklist.total > 0 && (
                  <span className={`text-xs flex items-center gap-1 ${card.checklist.done === card.checklist.total ? "text-emerald-400" : "text-gray-500"}`}>
                    <CheckSquare className="h-3 w-3" />{card.checklist.done}/{card.checklist.total}
                  </span>
                )}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-sm text-gray-500">No cards in this filter.</div>
          )}
        </div>
      </div>
    </SlidePanel>
  );
}

// ─── Settings Panel ────────────────────────────────────────────────────────────

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange}
      className={`w-9 h-5 rounded-full transition-colors shrink-0 ${value ? "bg-indigo-500" : "bg-white/15"}`}>
      <div className={`w-4 h-4 rounded-full bg-white shadow mt-0.5 transition-transform ${value ? "translate-x-4" : "translate-x-0.5"}`} />
    </button>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-widest text-gray-600 font-semibold px-5 py-3 border-b border-white/5">{title}</p>
      {children}
    </div>
  );
}

function SettingsRow({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5 py-3.5 hover:bg-white/3 transition-colors border-b border-white/5 gap-3">
      <div className="min-w-0">
        <p className="text-sm text-gray-200">{label}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function SettingsPanel({ onClose, darkMode, setDarkMode }: {
  onClose: () => void; darkMode: boolean; setDarkMode: (v: boolean) => void;
}) {
  const [notifEmail,    setNotifEmail]    = useState(true);
  const [notifPush,     setNotifPush]     = useState(true);
  const [notifMention,  setNotifMention]  = useState(true);
  const [notifDue,      setNotifDue]      = useState(false);
  const [twoFactor,     setTwoFactor]     = useState(false);
  const [compact,       setCompact]       = useState(false);
  const [language,      setLanguage]      = useState("English");
  const [emailInput,    setEmailInput]    = useState(FAKE_USER.email);
  const [saved,         setSaved]         = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <SlidePanel title="Settings" onClose={onClose} width="w-[420px]">
      <SettingsSection title="Account">
        <SettingsRow label="Email address" sub="Used for notifications and login">
          <input value={emailInput} onChange={(e) => setEmailInput(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5
              text-xs text-gray-300 outline-none focus:ring-2 ring-indigo-500/50 w-36 text-right" />
        </SettingsRow>
        <SettingsRow label="Language">
          <select value={language} onChange={(e) => setLanguage(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5
              text-xs text-gray-300 outline-none focus:ring-2 ring-indigo-500/50">
            {["English", "Spanish", "French", "German", "Japanese"].map((l) => (
              <option key={l} value={l} className="bg-[#1a1c1f]">{l}</option>
            ))}
          </select>
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title="Appearance">
        <SettingsRow label="Dark mode" sub="Switch between light and dark theme">
          <Toggle value={darkMode} onChange={() => setDarkMode(!darkMode)} />
        </SettingsRow>
        <SettingsRow label="Compact view" sub="Show more content in less space">
          <Toggle value={compact} onChange={() => setCompact((v) => !v)} />
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title="Notifications">
        <SettingsRow label="Email notifications" sub="Receive updates via email">
          <Toggle value={notifEmail} onChange={() => setNotifEmail((v) => !v)} />
        </SettingsRow>
        <SettingsRow label="Push notifications" sub="Browser push alerts">
          <Toggle value={notifPush} onChange={() => setNotifPush((v) => !v)} />
        </SettingsRow>
        <SettingsRow label="Mentions" sub="When someone @mentions you">
          <Toggle value={notifMention} onChange={() => setNotifMention((v) => !v)} />
        </SettingsRow>
        <SettingsRow label="Due date reminders" sub="24h before a card is due">
          <Toggle value={notifDue} onChange={() => setNotifDue((v) => !v)} />
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title="Security">
        <SettingsRow label="Two-factor authentication" sub={twoFactor ? "Enabled" : "Not enabled"}>
          <Toggle value={twoFactor} onChange={() => setTwoFactor((v) => !v)} />
        </SettingsRow>
        <SettingsRow label="Change password" sub="Last changed 3 months ago">
          <button className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
            Update <ChevronRight className="h-3 w-3" />
          </button>
        </SettingsRow>
        <SettingsRow label="Active sessions" sub="1 device currently active">
          <button className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
            Manage <ChevronRight className="h-3 w-3" />
          </button>
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title="Danger zone">
        <SettingsRow label="Delete account" sub="Permanently remove your account">
          <button className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-1">
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </SettingsRow>
      </SettingsSection>
      <div className="px-5 py-4 border-t border-white/10">
        <button onClick={save}
          className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2
            ${saved ? "bg-emerald-500 text-white" : "bg-indigo-600 hover:bg-indigo-700 text-white"}`}>
          {saved ? <><Check className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save settings</>}
        </button>
      </div>
    </SlidePanel>
  );
}

// ─── Icon button helper ─────────────────────────────────────────────────────────

function NavIconBtn({ onClick, title, children, badge }: {
  onClick?: () => void; title?: string; children: React.ReactNode; badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="relative flex items-center justify-center w-8 h-8 rounded-full
        text-[#9faabc] hover:text-white hover:bg-white/10
        transition-colors duration-150"
    >
      {children}
      {badge != null && badge > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-0.5
          bg-rose-500 text-white text-[9px] font-bold rounded-full
          flex items-center justify-center leading-none">
          {badge}
        </span>
      )}
    </button>
  );
}

// ─── Navbar ────────────────────────────────────────────────────────────────────

export function Navbar({ onCreateBoard, boards = [], onOpenSidebar }: NavbarProps) {
  const [searchQuery,    setSearchQuery]    = useState("");
  const [searchFocused,  setSearchFocused]  = useState(false);
  const [showProfile,    setShowProfile]    = useState(false);
  const [showNotifs,     setShowNotifs]     = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [profileTab,     setProfileTab]     = useState<"menu" | "accounts">("menu");
  const [notifications,  setNotifications]  = useState(FAKE_NOTIFICATIONS);
  const [accounts,       setAccounts]       = useState(FAKE_ACCOUNTS);
  const [darkMode,       setDarkMode]       = useState(false);
  const [activePanel,    setActivePanel]    = useState<ActivePanel>(null);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef   = useRef<HTMLDivElement>(null);
  const searchRef  = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  const unreadCount   = notifications.filter((n) => !n.read).length;
  const activeAccount = accounts.find((a) => a.active) ?? accounts[0];

  const filteredBoards = searchQuery.trim()
    ? boards.filter((b: any) => b.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfile(false); setProfileTab("menu");
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (showMobileSearch) setTimeout(() => mobileSearchRef.current?.focus(), 50);
  }, [showMobileSearch]);

  const openPanel  = (panel: ActivePanel) => { setShowProfile(false); setActivePanel(panel); };
  const closePanel = () => setActivePanel(null);
  const markAllRead = () => setNotifications((n) => n.map((x) => ({ ...x, read: true })));
  const switchAccount = (id: string) => setAccounts((acc) => acc.map((a) => ({ ...a, active: a.id === id })));

  return (
    <>
      {/* ── Slide-over panels ── */}
      {activePanel === "profile"  && <ProfilePanel  onClose={closePanel} />}
      {activePanel === "activity" && <ActivityPanel onClose={closePanel} />}
      {activePanel === "cards"    && <CardsPanel    onClose={closePanel} />}
      {activePanel === "settings" && (
        <SettingsPanel onClose={closePanel} darkMode={darkMode} setDarkMode={(v) => setDarkMode(v)} />
      )}
      {activePanel === "logout" && (
        <ConfirmDialog onCancel={closePanel} onConfirm={closePanel} />
      )}

      {/* ── Main Navbar ── */}
      <nav
        className="flex items-center gap-1 px-2 sm:px-3 shrink-0 relative z-50"
        style={{
          height: "48px",
          backgroundColor: "#1d2125",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {/* ── HAMBURGER (mobile only) ── */}
        <button
          onClick={onOpenSidebar}
          className="flex md:hidden items-center justify-center w-8 h-8 rounded-full
            text-[#9faabc] hover:text-white hover:bg-white/10 transition-colors shrink-0"
          title="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* ── LEFT: grid icon + logo ── */}
        <div className="flex items-center gap-1 shrink-0">
          <NavIconBtn title="Home">
            <Link to="/"><LayoutGrid className="h-[18px] w-[18px]" /></Link>
          </NavIconBtn>
          <Link
            to="/"
            className="flex items-center gap-1.5 px-1 py-1 rounded hover:bg-white/8 transition-colors ml-0.5"
          >
            <div className="w-6 h-6 rounded-[5px] bg-[#0c66e4] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 20 20" className="w-4 h-4" fill="white">
                <rect x="2" y="2" width="6" height="11" rx="1.2" />
                <rect x="12" y="2" width="6" height="7" rx="1.2" />
              </svg>
            </div>
            <span className="text-white font-bold text-[17px] tracking-tight hidden sm:block"
              style={{ fontFamily: "'Charlie Display', 'Charlie Text', system-ui, sans-serif" }}>
              Trello
            </span>
          </Link>
        </div>

        {/* ── SEARCH: hidden on mobile, full on desktop ── */}
        <div className="flex-1 hidden sm:flex justify-center px-2 min-w-0">
          <div className="relative w-full max-w-[600px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9faabc] pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              placeholder="Search"
              className="w-full h-8 rounded-md pl-9 pr-8 text-sm text-white
                placeholder-[#9faabc] outline-none transition-all"
              style={{
                backgroundColor: searchFocused ? "#22272b" : "#2c333a",
                border: searchFocused ? "2px solid #0c66e4" : "2px solid transparent",
              }}
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(""); searchRef.current?.focus(); }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9faabc] hover:text-white transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {searchFocused && searchQuery.trim() && (
              <div className="absolute top-full left-0 right-0 mt-1.5 rounded-xl
                bg-[#1e2124] border border-white/10 shadow-2xl overflow-hidden z-50">
                {filteredBoards.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-gray-400 text-center">
                    No boards match &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <div className="py-1">
                    <p className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Boards</p>
                    {filteredBoards.map((board: any) => (
                      <Link key={board.id} to={`/board/${board.id}`}
                        onClick={() => setSearchQuery("")}
                        className="flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 transition-colors">
                        <div className="w-5 h-5 rounded flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `hsl(${board.background})` }}>
                          <Layout className="h-3 w-3 text-white" />
                        </div>
                        <span className="text-sm text-gray-200">{board.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Mobile search overlay ── */}
        {showMobileSearch && (
          <div className="absolute inset-0 z-50 flex items-center px-3 bg-[#1d2125]">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9faabc] pointer-events-none" />
              <input
                ref={mobileSearchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search boards…"
                className="w-full h-8 rounded-md pl-9 pr-3 text-sm text-white bg-[#22272b]
                  border-2 border-[#0c66e4] outline-none"
              />
            </div>
            <button
              onClick={() => { setShowMobileSearch(false); setSearchQuery(""); }}
              className="ml-2 text-[#9faabc] hover:text-white shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
            {searchQuery.trim() && (
              <div className="absolute top-full left-3 right-3 mt-1 rounded-xl
                bg-[#1e2124] border border-white/10 shadow-2xl overflow-hidden z-50">
                {filteredBoards.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-gray-400 text-center">No results</div>
                ) : filteredBoards.map((board: any) => (
                  <Link key={board.id} to={`/board/${board.id}`}
                    onClick={() => { setShowMobileSearch(false); setSearchQuery(""); }}
                    className="flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 transition-colors">
                    <div className="w-5 h-5 rounded shrink-0"
                      style={{ backgroundColor: `hsl(${board.background})` }} />
                    <span className="text-sm text-gray-200">{board.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── RIGHT ── */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 ml-auto">
          {/* Create button */}
          <button
            onClick={onCreateBoard}
            className="flex items-center gap-1.5 px-2 sm:px-3 h-8 rounded-md text-sm font-medium text-white transition-colors shrink-0"
            style={{ backgroundColor: "#0c66e4" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#0055cc")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#0c66e4")}
          >
            <Plus className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">Create</span>
          </button>

          {/* Mobile search trigger */}
          <NavIconBtn title="Search" onClick={() => setShowMobileSearch(true)}>
            <Search className="h-[18px] w-[18px] sm:hidden" />
          </NavIconBtn>

          {/* Desktop-only icons */}
          <NavIconBtn title="What's new">
            <Megaphone className="h-[18px] w-[18px] hidden sm:block" />
          </NavIconBtn>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <NavIconBtn
              title="Notifications"
              badge={unreadCount}
              onClick={() => { setShowNotifs((v) => !v); setShowProfile(false); }}
            >
              <Bell className="h-[18px] w-[18px]" />
            </NavIconBtn>
            {showNotifs && (
              <div className="absolute right-0 top-11 w-80 max-w-[calc(100vw-1rem)] rounded-xl
                bg-[#1e2124] border border-white/10 shadow-2xl overflow-hidden z-50">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <span className="text-sm font-semibold text-gray-100">Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id}
                      onClick={() => setNotifications((prev) =>
                        prev.map((x) => x.id === n.id ? { ...x, read: true } : x)
                      )}
                      className={`flex items-start gap-3 px-4 py-3 cursor-pointer
                        transition-colors hover:bg-white/5 ${!n.read ? "bg-indigo-500/5" : ""}`}>
                      <Avatar initials={n.avatar} gradientClass={n.avatarColor} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm leading-snug ${n.read ? "text-gray-400" : "text-gray-200"}`}>{n.text}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{n.time}</p>
                      </div>
                      {!n.read && <div className="w-2 h-2 rounded-full bg-indigo-400 shrink-0 mt-1.5" />}
                    </div>
                  ))}
                </div>
                {notifications.every((n) => n.read) && (
                  <div className="px-4 py-4 text-center text-sm text-gray-500">You&apos;re all caught up 🎉</div>
                )}
              </div>
            )}
          </div>

          <NavIconBtn title="Help">
            <HelpCircle className="h-[18px] w-[18px] hidden sm:block" />
          </NavIconBtn>

          {/* Avatar / profile dropdown */}
          <div className="relative ml-0.5" ref={profileRef}>
            <button
              onClick={() => { setShowProfile((v) => !v); setShowNotifs(false); setProfileTab("menu"); }}
              className="flex items-center justify-center w-8 h-8 rounded-full
                ring-2 ring-transparent hover:ring-white/30 transition-all"
            >
              <Avatar initials={activeAccount.avatar} gradientClass={activeAccount.avatarColor} size="sm" />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-11 w-72 max-w-[calc(100vw-1rem)] rounded-xl
                bg-[#1e2124] border border-white/10 shadow-2xl overflow-hidden z-50">
                {profileTab === "menu" ? (
                  <>
                    <div className="px-4 py-4 border-b border-white/10 flex items-center gap-3">
                      <Avatar initials={activeAccount.avatar} gradientClass={activeAccount.avatarColor} size="lg" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-100 truncate">{FAKE_USER.name}</p>
                        <p className="text-xs text-gray-400 truncate">{FAKE_USER.email}</p>
                        <span className="inline-block mt-0.5 text-[10px] bg-indigo-500/20
                          text-indigo-300 px-1.5 py-0.5 rounded-full font-medium">
                          {FAKE_USER.role}
                        </span>
                      </div>
                    </div>
                    <div className="py-1.5">
                      {([
                        { icon: UserCircle, label: "Profile",  sub: "View your public profile",  panel: "profile"  as ActivePanel },
                        { icon: Activity,   label: "Activity", sub: "Your recent actions",        panel: "activity" as ActivePanel },
                        { icon: CreditCard, label: "Cards",    sub: "All cards assigned to you",  panel: "cards"    as ActivePanel },
                        { icon: Settings,   label: "Settings", sub: "Preferences & security",     panel: "settings" as ActivePanel },
                      ] as const).map(({ icon: Icon, label, sub, panel }) => (
                        <button key={label} onClick={() => openPanel(panel)}
                          className="flex items-center w-full px-3.5 py-2.5 gap-3
                            hover:bg-white/5 transition-colors text-left group">
                          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center
                            group-hover:bg-white/10 transition-colors shrink-0">
                            <Icon className="h-4 w-4 text-gray-400 group-hover:text-gray-200 transition-colors" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm text-gray-200">{label}</p>
                            <p className="text-[11px] text-gray-500 truncate">{sub}</p>
                          </div>
                        </button>
                      ))}

                      <div className="my-1.5 border-t border-white/10" />

                      <button onClick={() => setDarkMode((v) => !v)}
                        className="flex items-center w-full px-3.5 py-2.5 gap-3
                          hover:bg-white/5 transition-colors text-left group">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center
                          group-hover:bg-white/10 transition-colors shrink-0">
                          {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-gray-400" />}
                        </div>
                        <p className="text-sm text-gray-200 flex-1">{darkMode ? "Light mode" : "Dark mode"}</p>
                        <div className={`w-9 h-5 rounded-full transition-colors shrink-0 ${darkMode ? "bg-indigo-500" : "bg-white/15"}`}>
                          <div className={`w-4 h-4 rounded-full bg-white shadow mt-0.5 transition-transform ${darkMode ? "translate-x-4" : "translate-x-0.5"}`} />
                        </div>
                      </button>

                      <button onClick={() => setProfileTab("accounts")}
                        className="flex items-center w-full px-3.5 py-2.5 gap-3
                          hover:bg-white/5 transition-colors text-left group">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center
                          group-hover:bg-white/10 transition-colors shrink-0">
                          <RefreshCw className="h-4 w-4 text-gray-400" />
                        </div>
                        <span className="text-sm text-gray-200 flex-1">Switch account</span>
                        <ChevronDown className="h-3.5 w-3.5 opacity-40 -rotate-90 shrink-0" />
                      </button>

                      <div className="my-1.5 border-t border-white/10" />

                      <button onClick={() => openPanel("logout")}
                        className="flex items-center w-full px-3.5 py-2.5 gap-3
                          hover:bg-red-500/10 transition-colors text-left group">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center
                          group-hover:bg-red-500/10 transition-colors shrink-0">
                          <LogOut className="h-4 w-4 text-red-400" />
                        </div>
                        <span className="text-sm text-red-400">Log out</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
                      <button onClick={() => setProfileTab("menu")}
                        className="p-1 rounded hover:bg-white/10 transition-colors">
                        <ChevronDown className="h-4 w-4 rotate-90 text-gray-400" />
                      </button>
                      <span className="text-sm font-semibold text-gray-100">Accounts</span>
                    </div>
                    <div className="py-1.5">
                      {accounts.map((acc) => (
                        <button key={acc.id}
                          onClick={() => { switchAccount(acc.id); setProfileTab("menu"); }}
                          className="flex items-center w-full px-4 py-2.5 gap-3
                            hover:bg-white/5 transition-colors text-left">
                          <Avatar initials={acc.avatar} gradientClass={acc.avatarColor} size="md" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-200 font-medium truncate">{acc.name}</p>
                            <p className="text-xs text-gray-500 truncate">{acc.email}</p>
                          </div>
                          {acc.active && <Check className="h-4 w-4 text-indigo-400 shrink-0" />}
                        </button>
                      ))}
                      <div className="my-1.5 border-t border-white/10" />
                      <button className="flex items-center w-full px-4 py-2.5 gap-3
                        hover:bg-white/5 transition-colors text-left">
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-dashed
                          border-white/20 flex items-center justify-center shrink-0">
                          <Plus className="h-4 w-4 text-gray-400" />
                        </div>
                        <span className="text-sm text-gray-400">Add another account</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </>
  );
}