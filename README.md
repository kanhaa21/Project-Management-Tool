# 🗂️ Project Management Tool

> A full-stack, real-time Kanban project management application built with React, TypeScript, and Supabase.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Database Design](#-database-design)
- [Installation](#-installation)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Business Logic](#-business-logic)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

BoardBuddy is a production-grade Kanban board inspired by Trello, built to demonstrate full-stack engineering with a modern React frontend and a live PostgreSQL backend via Supabase. It supports multiple boards, drag-and-drop card and list management, rich card metadata (labels, checklists, priorities, due dates, attachments, comments, and cover images), board background customisation, and a fully responsive layout that works seamlessly on mobile, tablet, and desktop.

The project is built as a single-page application (SPA) with client-side routing, optimistic UI updates, and real-time persistence — meaning changes are reflected in the database instantly and survive page refreshes.

### 🛠️ Tech Stack at a Glance

| Layer              | Technology                                    |
| ------------------ | --------------------------------------------- |
| Frontend Framework | React 18 + TypeScript                         |
| Build Tool         | Vite                                          |
| Styling            | Tailwind CSS                                  |
| Drag & Drop        | @dnd-kit/core + @dnd-kit/sortable             |
| Backend / Database | Supabase (PostgreSQL)                         |
| Routing            | React Router v6                               |
| State Management   | React useState + useCallback (no extra store) |
| Icons              | Lucide React                                  |
| Testing            | Playwright                                    |

---

## ✨ Key Features

### 🗂️ Board Management

- Create, delete, and star/unstar multiple boards
- Customisable board backgrounds — choose from 8 gradient colour themes or 6 curated Unsplash photos
- Board search from the top navigation bar

### 📋 List & Card Operations

- Add, rename, reorder, and delete lists within a board
- Add cards to any list and edit them in a rich modal
- Drag-and-drop to reorder cards within a list or move them across lists
- Drag-and-drop to reorder entire lists across the board

### 🃏 Rich Card Details

- Title & Description — inline editing with save/cancel
- Labels — 6 colour-coded labels: Done, In Progress, Review, Urgent, Feature, Bug
- Priority — four tiers: Low, Medium, High, Urgent with colour coding
- Due Dates — date picker with a visual badge on the card face
- Members — assign up to 5 workspace members per card
- Checklists — add, toggle, and remove items with a live progress bar
- Card Covers — set a solid colour or upload a custom image as a card cover
- File Attachments — upload multiple files, view image thumbnails, download or remove any file
- Comments — add, view, and delete comments with per-user attribution
- Activity Log — auto-generated timeline of every change made to the card

### 📱 Fully Responsive Design

- Mobile — sidebar hidden behind a hamburger drawer, card modal becomes a bottom sheet, search becomes a full-screen overlay
- Tablet — sidebar collapses to an icon rail, layouts reflow gracefully
- Desktop — full sidebar, multi-panel support, standard modal

### 🧭 Navigation & Workspace

- Bottom Navigation Bar — floating pill with Inbox, Planner, and Board panels
- Inbox — notification feed with mark-as-read
- Planner — interactive monthly calendar with event markers
- Board Panel — quick overview of the current board's lists and card counts
- Switch Board — fuzzy-search dialog to jump between boards instantly
- Workspace Sidebar — workspace views (Table, Calendar, Timeline), starred boards, and all boards with search
- User Profile — editable profile, recent activity, assigned cards, settings with dark mode toggle, multi-account switching

### 🔍 List-Level Utilities

- Sort cards by title, due date, or priority
- Search and filter cards within a single list
- Copy list, Move list, and Watch list actions via a context menu

---

## 🏗️ System Architecture

BoardBuddy follows a client-server architecture where the React SPA communicates directly with Supabase over HTTPS using the Supabase JavaScript SDK.

```
╔══════════════════════════════════════════════════════════════╗
║                      Browser  (Client)                       ║
║                                                              ║
║   ┌─────────────┐   ┌──────────────┐   ┌─────────────────┐  ║
║   │  React SPA  │◄─►│ React Router │   │   @dnd-kit      │  ║
║   │  Components │   │   Routing    │   │  Drag & Drop    │  ║
║   └──────┬──────┘   └──────────────┘   └─────────────────┘  ║
║          │                                                   ║
║   ┌──────▼──────────────────────────────────────────────┐   ║
║   │         App State  (useState + useCallback)         │   ║
║   │                                                     │   ║
║   │   boards[]  ──►  lists[]  ──►  cards[]              │   ║
║   └──────┬──────────────────────────────────────────────┘   ║
║          │  Supabase JS SDK  (HTTPS / REST)                  ║
╚══════════╪══════════════════════════════════════════════════╝
           │
           ▼
╔══════════════════════════════════════════════════════════════╗
║                     Supabase Cloud                           ║
║                                                              ║
║   ┌──────────────────┐       ┌──────────────────────────┐   ║
║   │   PostgREST      │       │   Auth  (anon key)        │   ║
║   │   REST API       │       │   Row-Level Security      │   ║
║   └────────┬─────────┘       └──────────────────────────┘   ║
║            │                                                 ║
║   ┌────────▼──────────────────────────────────────────────┐ ║
║   │               PostgreSQL Database                      │ ║
║   │     boards  ──►  lists  ──►  cards                     │ ║
║   └────────────────────────────────────────────────────────┘ ║
╚══════════════════════════════════════════════════════════════╝
```

### ⚡ Data Flow

```
  App mounts
      │
      ▼
  ① Fetch boards  ──►  ② Fetch lists  ──►  ③ Fetch cards
                                                 │
                                                 ▼
                                    Assemble nested state tree
                                    boards[] → lists[] → cards[]
                                                 │
                                                 ▼
                                       User performs action
                                                 │
                                                 ▼
                                  Optimistic update  (instant UI)
                                                 │
                                                 ▼
                                  Supabase write  (background)
                                                 │
                              ┌──────────────────┴──────────────────┐
                          Success                               Failure
                              │                                     │
                          Persist ✓                  Roll back + re-fetch
```

---

## 🗄️ Database Design

The database uses three tables in a straightforward parent-child hierarchy.

### 🔗 Entity Relationship

```
  boards
  │
  │  id            uuid          PRIMARY KEY
  │  title         text          NOT NULL
  │  background    text          HSL string  e.g. "210 78% 46%"
  │  starred       boolean       DEFAULT false
  │  created_at    timestamptz
  │
  └──► lists
       │
       │  id            uuid      PRIMARY KEY
       │  board_id      uuid      FK → boards.id  (CASCADE DELETE)
       │  title         text      NOT NULL
       │  position      int       sort order within the board
       │  created_at    timestamptz
       │
       └──► cards
            │
            │  id            uuid      PRIMARY KEY
            │  list_id       uuid      FK → lists.id  (CASCADE DELETE)
            │  title         text      NOT NULL
            │  description   text      nullable
            │  position      int       sort order within the list
            │  priority      text      'low' | 'medium' | 'high' | 'urgent'
            │  due_date      date      nullable
            │  labels        jsonb     Label[]
            │  checklist     jsonb     ChecklistItem[]
            │  members       jsonb     Member[]
            └─ created_at    timestamptz
```

### 📝 Schema SQL

```sql
-- Boards
create table boards (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  background  text not null default '210 78% 46%',
  starred     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Lists
create table lists (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references boards(id) on delete cascade,
  title       text not null,
  position    int  not null default 0,
  created_at  timestamptz not null default now()
);

-- Cards
create table cards (
  id          uuid primary key default gen_random_uuid(),
  list_id     uuid not null references lists(id) on delete cascade,
  title       text not null,
  description text,
  position    int  not null default 0,
  priority    text,
  due_date    date,
  labels      jsonb not null default '[]',
  checklist   jsonb not null default '[]',
  members     jsonb not null default '[]',
  created_at  timestamptz not null default now()
);

-- Indexes for common query patterns
create index idx_lists_board_id on lists(board_id);
create index idx_cards_list_id  on cards(list_id);
```

### 📦 JSONB Column Shapes

labels — array of label objects:
```json
[{ "id": "red", "color": "0 72% 51%", "name": "Urgent" }]
```

checklist — array of checklist items:
```json
[{ "id": "abc123", "text": "Write unit tests", "completed": false }]
```

members — array of member references:
```json
[{ "id": "m1", "name": "Alex Johnson", "avatar": "AJ", "color": "from-violet-500 to-indigo-600" }]
```

---

## 🚀 Installation

### Prerequisites

- Node.js v18 or higher — https://nodejs.org
- Bun (recommended) or npm — https://bun.sh
- A Supabase account (free tier works) — https://supabase.com

### Step-by-step Setup

```
  ① Clone the repository
  │
  │   git clone https://github.com/your-username/board-buddy.git
  │   cd board-buddy
  │
  ▼
  ② Install dependencies
  │
  │   bun install
  │   (or: npm install)
  │
  ▼
  ③ Create your Supabase project
  │
  │   → supabase.com → New project
  │   → SQL Editor → paste and run the schema SQL above
  │   → Settings → API → copy Project URL and anon key
  │
  ▼
  ④ Add credentials to src/lib/supabase.ts
  │
  │   const supabaseUrl     = "https://your-ref.supabase.co";
  │   const supabaseAnonKey = "your-anon-key-here";
  │
  ▼
  ⑤ Start the development server
  │
  │   bun dev
  │   (or: npm run dev)
  │
  │   App available at  →  http://localhost:8080
  │
  ▼
  ⑥ Build for production
  │
      bun run build
      (or: npm run build)
```

> Tip: For production deployments, move credentials to a `.env` file and access them via `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY`.

---

## 📖 Usage

### Creating your first board

1. Click the blue Create button in the top navigation bar
2. Enter a board title and choose a background colour or photo
3. Click Create Board — you will be taken directly to the new board

### Working with lists and cards

- Click + Add new list to create a column
- Click + Add a card at the bottom of any list to create a card
- Click any card to open the full edit modal
- Drag and drop cards to reorder them or move them between lists
- Drag and drop list headers to reorder entire columns

### Card details

Inside the card modal you can set a title (click to edit inline), a description (click the description area), labels, priority, due date, members, and checklist from the right-hand sidebar, a cover image or colour via the Cover button, attachments by clicking Attach, and comments in the Comments tab. The Activity tab shows a full history of every change made to the card.

### ⌨️ Keyboard Shortcuts

| Action                    | Shortcut                  |
| ------------------------- | ------------------------- |
| Submit new card or list   | Enter                     |
| Cancel input              | Escape                    |
| Submit comment            | Ctrl + Enter              |
| Close modal               | Escape or click backdrop  |

---

## 📡 API Documentation

BoardBuddy uses the Supabase PostgREST API via the Supabase JavaScript SDK. All queries are made from `src/App.tsx`.

### Reading Data

```ts
// Fetch all boards
const { data, error } = await supabase
  .from("boards")
  .select("*")
  .order("created_at", { ascending: true });

// Fetch all lists for a set of boards
const { data, error } = await supabase
  .from("lists")
  .select("*")
  .in("board_id", boardIds)
  .order("position", { ascending: true });

// Fetch all cards for a set of lists
const { data, error } = await supabase
  .from("cards")
  .select("*")
  .in("list_id", listIds)
  .order("position", { ascending: true });
```

### Writing Data

```ts
// Create a board
await supabase
  .from("boards")
  .insert([{ title, background: bg, starred: false }])
  .select("*")
  .single();

// Update a card (partial update)
await supabase
  .from("cards")
  .update({ title, description, labels, due_date, priority, checklist, members })
  .eq("id", cardId);

// Move a card to a different list
await supabase
  .from("cards")
  .update({ list_id: toListId })
  .eq("id", cardId);

// Reorder cards after drag-and-drop
await Promise.all(
  cards.map((card, index) =>
    supabase.from("cards").update({ position: index }).eq("id", card.id)
  )
);

// Delete — cascades to child records automatically
await supabase.from("boards").delete().eq("id", boardId);
await supabase.from("lists").delete().eq("id", listId);
await supabase.from("cards").delete().eq("id", cardId);
```

### 🔄 DB Column to TypeScript Field Mapping

| Database Column | TypeScript Field | Notes                             |
| --------------- | ---------------- | --------------------------------- |
| due_date        | dueDate          | Mapped in buildCard() helper      |
| list_id         | list_id          | Kept as-is on the type            |
| labels          | labels           | Label[] parsed from JSONB         |
| checklist       | checklist        | ChecklistItem[] parsed from JSONB |
| members         | members          | Member[] parsed from JSONB        |

---

## 📁 Project Structure

```
  board-buddy/
  │
  ├── public/                       Static assets
  │
  ├── src/
  │   │
  │   ├── components/
  │   │   ├── ui/                   Shadcn/ui primitives (Button, Tooltip, etc.)
  │   │   ├── BoardBackground.tsx   Board background colour / image picker
  │   │   ├── BottomNav.tsx         Floating bottom navigation bar + panels
  │   │   ├── CardAttachments.tsx   File upload and attachment list
  │   │   ├── CardComments.tsx      Comments + activity log tabs
  │   │   ├── CardCoverPicker.tsx   Card cover colour / image selector
  │   │   ├── CardModal.tsx         Full card editing modal
  │   │   ├── CreateBoardModal.tsx  New board creation dialog
  │   │   ├── KanbanCard.tsx        Individual card component (draggable)
  │   │   ├── KanbanList.tsx        List column component (draggable)
  │   │   ├── Navbar.tsx            Top navigation bar
  │   │   ├── NavLink.tsx           Navigation link helper
  │   │   └── WorkspaceSidebar.tsx  Left sidebar with workspace navigation
  │   │
  │   ├── hooks/                    Custom React hooks
  │   │
  │   ├── lib/
  │   │   ├── supabase.ts           Supabase client initialisation
  │   │   └── utils.ts              Utility functions (cn, etc.)
  │   │
  │   ├── pages/
  │   │   ├── BoardsHome.tsx        Boards grid homepage
  │   │   ├── BoardView.tsx         Individual board view with drag-and-drop
  │   │   ├── Index.tsx             Root redirect
  │   │   └── NotFound.tsx          404 page
  │   │
  │   ├── test/                     Playwright end-to-end tests
  │   │
  │   ├── types/
  │   │   └── kanban.ts             All TypeScript interfaces and constants
  │   │
  │   ├── App.css                   Global styles
  │   ├── App.tsx                   Root component — all state and data logic
  │   ├── index.css                 Tailwind directives
  │   └── main.tsx                  React DOM entry point
  │
  ├── index.html
  ├── package.json
  ├── playwright.config.ts          End-to-end test configuration
  ├── postcss.config.js
  ├── tailwind.config.ts            Tailwind theme (dark mode, custom colours)
  └── vite.config.ts                Vite build configuration
```

---

## 🧠 Business Logic

### 📦 State Management

All application state lives in a single boards array in App.tsx. This array is a fully assembled, nested structure:

```
  boards[]
     └── KanbanList[]
            └── KanbanCard[]
```

This design avoids the need for a global state manager like Redux or Zustand. React's useState with memoised callbacks via useCallback is sufficient for this data shape. Every handler function is wrapped in useCallback with stable dependency arrays to prevent unnecessary re-renders.

### ⚡ Optimistic Update Pattern

Every mutation follows this three-step pattern:

```
  ┌─────────────────────────────────────────────────────────────┐
  │                                                             │
  │   Step 1 ── Update local state immediately                  │
  │             User sees instant feedback with no delay        │
  │                           │                                 │
  │                           ▼                                 │
  │   Step 2 ── Fire Supabase write in the background           │
  │             Non-blocking, runs alongside the UI             │
  │                           │                                 │
  │                ┌──────────┴──────────┐                      │
  │            Success               Failure                    │
  │                │                     │                      │
  │            Done ✓         Roll back local state             │
  │                           Re-fetch from server              │
  │                                                             │
  └─────────────────────────────────────────────────────────────┘
```

This gives the app a snappy, offline-first feel while maintaining data integrity.

### 🖱️ Drag-and-Drop Architecture

Drag-and-drop is implemented with @dnd-kit. Two sortable contexts run simultaneously on every board view:

```
  BoardView
  │
  └── SortableContext  (horizontal)     ← wraps all columns
          │
          ├── KanbanListColumn ①
          │       └── SortableContext  (vertical)
          │               └── KanbanCardItem  (draggable)
          │
          ├── KanbanListColumn ②
          │       └── SortableContext  (vertical)
          │               └── KanbanCardItem  (draggable)
          │
          └── KanbanListColumn ③
                  └── SortableContext  (vertical)
                          └── KanbanCardItem  (draggable)

  DragOverlay  →  ghost preview rendered while dragging
```

On dragEnd, the app inspects the active and over data to decide whether a card moved within its list or to a different list, updates state optimistically, then persists the new position values for all affected cards.

### 📍 Card Position Persistence

Positions are stored as plain integers. After any reorder, the app updates every card in the affected list with its new index:

```ts
cards.map((card, index) =>
  supabase.from("cards").update({ position: index }).eq("id", card.id)
)
```

This avoids fractional index drift and keeps positions clean. The tradeoff is O(n) writes per reorder, which is acceptable for typical board sizes.

### 🔍 Sort and Filter Pipeline

Sorting and filtering in KanbanList.tsx are pure, client-side operations that never mutate the stored card order. A derived displayCards array is computed on every render:

```
  list.cards  (source of truth — never mutated by sort or filter)
       │
       ▼
  filter by searchQuery
       │
       ▼
  sort by sortBy  (title | dueDate | priority)
       │
       ▼
  displayCards  →  rendered to screen
```

Clearing a filter or sort instantly restores the original server order with no extra network request needed.

### 📱 Responsive Layout Strategy

```
  Screen width
       │
       ├── below 768px  (Mobile)
       │       Sidebar   →  fixed drawer, toggled by hamburger button
       │       CardModal →  bottom sheet (rounded top, items-end)
       │       Search    →  full-screen overlay
       │       BottomNav →  icons only, condensed padding
       │
       ├── 768px – 1023px  (Tablet)
       │       Sidebar   →  collapsed icon rail, 56px wide
       │       CardModal →  centred with stacked sidebar buttons
       │       BottomNav →  labels visible alongside icons
       │
       └── 1024px and above  (Desktop)
               Sidebar   →  full expanded 260px or collapsible rail
               CardModal →  full two-column layout
               BottomNav →  full labels and icons
```

Bottom-nav panels (Inbox, Planner, Board) open as fixed left-side drawers. When panels open, App.tsx applies a `marginLeft` offset equal to the number of open panels multiplied by 280px, so the board content shifts right and the panels overlay cleanly without reflowing any cards.

---

## 🤝 Contributing

Contributions are welcome. Please open an issue first to discuss what you would like to change. For pull requests:

1. Fork the repository
2. Create a feature branch — `git checkout -b feature/my-new-feature`
3. Commit your changes — `git commit -m 'feat: add some feature'`
4. Push to the branch — `git push origin feature/my-new-feature`
5. Open a pull request

---

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

---

Built with ❤️ using React, TypeScript, and Supabase.
