# TaskFlow

**Live Interactive Website:** [https://snehalrupnavar24-collab.github.io/TaskFlow/](https://snehalrupnavar24-collab.github.io/TaskFlow/)  
**GitHub Repository:** [https://github.com/snehalrupnavar24-collab/TaskFlow](https://github.com/snehalrupnavar24-collab/TaskFlow)

A **MERN stack** task management web application built for the Frigga Cloud Labs Software Developer Intern technical assessment. TaskFlow helps individuals and small teams organize work, prioritize tasks, track progress across workflow stages (`To Do` → `In Progress` → `Done`), and keep daily deliverables visible.

> **Note on Hosting Modes:**
> - **GitHub Pages Live Link:** Runs the React + Vite frontend as an **Interactive Preview** backed by browser `localStorage` so reviewers can open and test every workflow immediately with zero server setup.
> - **Full-Stack Local / Deployed Mode:** Runs the complete **Node.js + Express + MongoDB (Mongoose)** REST API in `backend/` when configured with `MONGO_URI` (and `VITE_API_URL` for deployed frontends).

---

## Problem Statement

When managing multiple internship, coursework, or sprint tasks across notes and chat threads, it is easy to lose track of what is blocked, what is high priority, and how much work is actually complete. TaskFlow provides a focused, lightweight workspace backed by a REST API and MongoDB to create, filter, prioritize, update, and complete tasks with real-time progress visibility.

---

## Screenshots

### List View & Live Statistics Dashboard
![TaskFlow List View](./screenshots/list-view.png)

### Kanban Board View
![TaskFlow Board View](./screenshots/board-view.png)

### MongoDB Atlas Data
![MongoDB Atlas tasks collection](./screenshots/mongodb-atlas.png)

---

## Features & Functionality

- **Live Statistics & Progress:** Summary cards for **Total Tasks**, **To Do**, **In Progress**, and **Done**, a **High Priority** badge in the header, and an **Overall Progress** completion bar powered by `GET /api/tasks/stats`.
- **Full CRUD Operations:**
  - Create tasks with a required title, optional description, and priority (`Low`, `Medium`, `High`).
  - Switch task status quickly (`To Do`, `In Progress`, `Done`) from any card dropdown.
  - Edit tasks inline (title, description, priority, status) with validation.
  - Delete tasks with a two-step inline confirmation (`Delete` → `Confirm` / `Cancel`).
- **List & Kanban Board Views:** Toggle seamlessly between a two-column List layout and a 3-column Board (`To Do`, `In Progress`, `Done`).
- **Search & Multi-Facet Filtering:** Debounced, case-insensitive title search paired with Status and Priority dropdown filters.
- **Validation, Error Handling & Feedback:**
  - Inline client-side validation messages on create and edit forms.
  - Server-side validation returning explicit HTTP status codes (`200`, `201`, `400`, `404`, `500`), invalid `ObjectId` checks, malformed JSON handling, and a global error middleware.
  - Loading states, empty states, toast notifications, and dismissible API error banners.
- **Transparent Storage Mode Indicator:**
  - **MongoDB Live** — connected to MongoDB via Mongoose (`backend/.env` configured).
  - **Demo Mode** — local backend in-memory fallback when `MONGO_URI` is not yet configured.
  - **Live Preview** — GitHub Pages static preview persisted in browser `localStorage`.

---

## Technologies Used

### Backend
- **Node.js** & **Express.js** — REST API server and middleware
- **MongoDB** & **Mongoose** — Persistent data storage, schema validation, and automatic timestamps
- **cors** — Cross-origin resource sharing for the React frontend
- **dotenv** — Environment variable loading
- **nodemon** — Auto-restart during local development

### Frontend
- **React 18** — Component-based user interface
- **Vite** — Fast development server and production bundler
- **Axios** — HTTP client for API communication
- **CSS3** — Responsive layout using custom properties (no heavy UI framework dependency)

### Deployment
- **GitHub Actions + GitHub Pages** — Automated frontend build and deployment (`.github/workflows/deploy.yml`)

---

## Application Architecture & Folder Structure

```text
TaskFlow/
├── .github/
│   └── workflows/
│       └── deploy.yml         # Automated GitHub Pages build & deploy workflow
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection helper (Mongoose)
│   ├── models/
│   │   └── Task.js            # Task schema, enum rules, timestamps
│   ├── routes/
│   │   └── tasks.js           # REST API routes (CRUD, stats, filters)
│   ├── .env                   # Local env vars (gitignored)
│   ├── .env.example           # Template for PORT and MONGO_URI
│   ├── package.json           # Backend dependencies & scripts
│   └── server.js              # Express setup, middleware, routes, error handler
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── StatsBar.jsx   # 4 summary cards + completion progress bar
│   │   │   ├── TaskCard.jsx   # Task card (badges, quick status, inline edit, delete)
│   │   │   └── TaskForm.jsx   # Create-task form (inline validation, priority pills)
│   │   ├── services/
│   │   │   └── api.js         # Axios API client + static GitHub Pages preview fallback
│   │   ├── App.jsx            # State management, filters, List/Board views, modal, toasts
│   │   ├── index.css          # Theme variables, layout, responsive styles
│   │   └── main.jsx           # React entry point
│   ├── .env.example           # Optional VITE_API_URL template
│   ├── index.html             # HTML entry page
│   ├── package.json           # Frontend dependencies & scripts
│   └── vite.config.js         # Vite config (relative base for GitHub Pages)
├── screenshots/
│   ├── list-view.png          # List view & dashboard screenshot
│   └── board-view.png         # Kanban board view screenshot
├── .gitignore
└── README.md
```

### API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health check and active database mode (`mongodb` or `demo`) |
| `GET` | `/api/tasks` | List tasks (optional `?status=...&priority=...&search=...`) |
| `GET` | `/api/tasks/stats` | Return counts for Total, To Do, In Progress, Done, and High Priority |
| `POST` | `/api/tasks` | Create a new task (`title` required) |
| `PUT` | `/api/tasks/:id` | Update a task with schema validation |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm**
- **MongoDB Atlas** cluster URI (or a local MongoDB server)

### 1. Clone the repository
```bash
git clone https://github.com/snehalrupnavar24-collab/TaskFlow.git
cd TaskFlow
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and add your MongoDB connection string:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
*(Optional)* Copy `.env.example` to `.env` if your backend is hosted at a different URL than `http://localhost:5000/api`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

### Start the Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Runs at `http://localhost:5000`. Verify health at `http://localhost:5000/api/health`.

### Start the Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` (or `http://127.0.0.1:5173`) in your browser.

### Build Frontend for Production
```bash
cd frontend
npm run build
```

---

## Testing & Bugs Fixed

- **Backend syntax & module loading:** Verified `server.js`, `config/db.js`, `models/Task.js`, and `routes/tasks.js` load cleanly with zero syntax or module-resolution errors.
- **Misplaced backend dependencies (fixed):** Moved `package.json`, `package-lock.json`, and `node_modules/` from the repo root into `backend/` so `npm run dev` runs cleanly from inside `backend/`.
- **Search icon overlap (fixed):** Updated `.filter-search input[type="search"]` left padding in `frontend/src/index.css` so the magnifying glass icon sits cleanly to the left of the placeholder text.
- **End-to-end browser verification:** Tested task creation (form validation, live stat updates, toast notification), status transitions (`To Do` → `Done`, progress bar `25%` → `50%`), **List ↔ Board** switching, and confirmed zero console errors.
- **Static build verification:** Confirmed `vite build` succeeds with `base: "./"` for GitHub Pages deployment.
- **API & MongoDB validation *(verify locally before final submission)*:** Test `POST`, `GET` (with filters/search), `PUT`, `DELETE`, invalid `ObjectId` (`400`), missing task (`404`), and persistence across restarts with your real MongoDB Atlas URI.

---

## Known Limitations

- **No authentication / multi-user support:** Designed as a single-workspace task manager without login or user-specific task ownership.
- **GitHub Pages preview uses `localStorage`:** Because GitHub Pages serves static files only, the live preview link saves changes per browser rather than to a shared MongoDB database. Run `backend/` locally (or deploy it to Render/Railway and set `VITE_API_URL`) for shared persistent storage.
- **No automated test suite yet:** Testing currently relies on manual browser checks and API verification rather than Jest/Vitest automated test scripts.
- **No drag-and-drop on Board view:** Tasks move between columns via the status dropdown inside each card.

---

## AI Development Experience (Code0 VS Code Extension)

Tool required: [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

<!-- Replace the 3–5 slots below with real tasks where YOU used Code0 in VS Code -->

1. **Task 1:** *[e.g., Designing or reviewing the Mongoose Task schema / validation rules]*
   - **How Code0 helped:** *[Explain what suggestion or assistance Code0 gave]*
   - **What I independently verified:** *[How you tested/checked it yourself]*
   - **Final outcome:** *[What stayed in the codebase and what you changed]*

2. **Task 2:** *[e.g., Debugging an Express route, CORS issue, or MongoDB connection error]*
   - **How Code0 helped:** *[Your real experience]*
   - **What I independently verified:** *[Your real verification]*
   - **Final outcome:** *[Your real outcome]*

3. **Task 3:** *[e.g., Building or refactoring a React component such as TaskCard or StatsBar]*
   - **How Code0 helped:** *[Your real experience]*
   - **What I independently verified:** *[Your real verification]*
   - **Final outcome:** *[Your real outcome]*

4. **Task 4 (Optional):** *[e.g., Testing API edge cases / search filter escaping]*
   - **How Code0 helped:** *[Your real experience]*
   - **What I independently verified:** *[Your real verification]*
   - **Final outcome:** *[Your real outcome]*

5. **Task 5 (Optional):** *[e.g., Improving responsive CSS or documentation]*
   - **How Code0 helped:** *[Your real experience]*
   - **What I independently verified:** *[Your real verification]*
   - **Final outcome:** *[Your real outcome]*
What Code0 helped with
What you tested/checked yourself
Final result