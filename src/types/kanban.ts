export interface Member {
  id: string;
  name: string;
  avatar: string;
  color: string;
}

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  labels?: Label[];
  dueDate?: string;
  checklist?: ChecklistItem[];
  priority?: "low" | "medium" | "high" | "urgent";
  members?: Member[];
  position?: number;
  list_id?: string;
  created_at?: string;
  // ── NEW FIELDS ──────────────────────────────
  coverImage?: string;          // URL of uploaded cover image
  coverColor?: string;          // HSL string e.g. "210 78% 46%"
  attachments?: Attachment[];
  comments?: Comment[];
  activity?: ActivityEntry[];
}

export interface Attachment {
  id: string;
  name: string;
  url: string;          // object URL (local) or remote URL
  type: string;         // MIME type
  size: number;         // bytes
  addedAt: string;      // ISO date
}

export interface Comment {
  id: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  memberColor: string;
  text: string;
  createdAt: string;    // ISO date
}

export interface ActivityEntry {
  id: string;
  memberId?: string;
  memberName?: string;
  text: string;         // e.g. "moved this card to Done"
  createdAt: string;    // ISO date
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Label {
  id: string;
  color: string;
  name?: string;
}

export interface KanbanList {
  id: string;
  title: string;
  cards: KanbanCard[];
  board_id?: string;
  position?: number;
}

export interface Board {
  id: string;
  title: string;
  background: string;
  backgroundType?: "gradient" | "solid" | "image"; // NEW
  backgroundImage?: string;                         // NEW — URL
  starred: boolean;
  lists: KanbanList[];
}

export const DEFAULT_LISTS = ["To Do", "In Progress", "Review", "Done"];

export const BOARD_BACKGROUNDS = [
  "210 78% 46%",
  "142 71% 35%",
  "262 52% 47%",
  "25 95% 53%",
  "340 82% 52%",
  "197 71% 46%",
  "45 93% 47%",
  "0 0% 30%",
];

export const BOARD_BACKGROUND_IMAGES = [
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
  "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=1200&q=80",
  "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=1200&q=80",
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80",
  "https://images.unsplash.com/photo-1444464666168-49d633b86797?w=1200&q=80",
];

export const LABEL_COLORS = [
  { id: "green",  color: "142 71% 45%", name: "Done"        },
  { id: "yellow", color: "48 96% 53%",  name: "In Progress" },
  { id: "orange", color: "25 95% 53%",  name: "Review"      },
  { id: "red",    color: "0 72% 51%",   name: "Urgent"      },
  { id: "purple", color: "262 52% 47%", name: "Feature"     },
  { id: "blue",   color: "210 78% 46%", name: "Bug"         },
];

export const PRIORITY_COLORS: Record<string, string> = {
  low:    "142 71% 45%",
  medium: "48 96% 53%",
  high:   "25 95% 53%",
  urgent: "0 72% 51%",
};

export const COVER_COLORS = [
  "210 78% 46%",
  "142 71% 35%",
  "262 52% 47%",
  "25 95% 53%",
  "340 82% 52%",
  "197 71% 46%",
  "45 93% 47%",
  "0 72% 51%",
  "280 65% 55%",
  "160 60% 40%",
];

export const SAMPLE_MEMBERS: Member[] = [
  { id: "m1", name: "Alex Johnson", avatar: "AJ", color: "from-violet-500 to-indigo-600" },
  { id: "m2", name: "Sara Chen",    avatar: "SC", color: "from-sky-400 to-blue-500"       },
  { id: "m3", name: "Jordan Lee",   avatar: "JL", color: "from-orange-400 to-amber-500"   },
  { id: "m4", name: "Mike Torres",  avatar: "MT", color: "from-fuchsia-400 to-purple-500" },
  { id: "m5", name: "Priya Nair",   avatar: "PN", color: "from-emerald-400 to-teal-500"   },
];