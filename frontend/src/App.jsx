import { useCallback, useEffect, useRef, useState } from "react";
import StatsBar from "./components/StatsBar";
import TaskForm from "./components/TaskForm";
import TaskCard from "./components/TaskCard";
import {
  createTask,
  deleteTask,
  getErrorMessage,
  getHealth,
  getTasks,
  getTaskStats,
  updateTask,
} from "./services/api";

const EMPTY_STATS = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0,
  highPriority: 0,
};

const STATUS_NAV = [
  { key: "All", label: "All Tasks", dot: "nav-dot-all" },
  { key: "To Do", label: "To Do", dot: "nav-dot-todo" },
  { key: "In Progress", label: "In Progress", dot: "nav-dot-progress" },
  { key: "Done", label: "Done", dot: "nav-dot-done" },
];

const PRIORITY_NAV = ["All", "High", "Medium", "Low"];

const BOARD_COLUMNS = [
  { key: "To Do", label: "To Do", dot: "col-dot-todo" },
  { key: "In Progress", label: "In Progress", dot: "col-dot-progress" },
  { key: "Done", label: "Done", dot: "col-dot-done" },
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [dbMode, setDbMode] = useState("checking");
  const [viewMode, setViewMode] = useState("list");
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    status: "All",
    priority: "All",
  });
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [errorBanner, setErrorBanner] = useState("");
  const [toast, setToast] = useState("");

  const formTitleRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showModal) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showModal]);

  const fetchHealth = useCallback(async () => {
    try {
      const data = await getHealth();
      setDbMode(data.database || "demo");
    } catch {
      setDbMode("offline");
    }
  }, []);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const data = await getTaskStats();
      setStats(data);
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Failed to load task counts."));
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchTasks = useCallback(async (activeFilters) => {
    setLoadingTasks(true);
    try {
      const data = await getTasks(activeFilters);
      setTasks(data);
      setErrorBanner("");
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Failed to load tasks."));
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    fetchStats();
  }, [fetchHealth, fetchStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks(filters);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters, fetchTasks]);

  const handleAddTask = async (taskData) => {
    try {
      await createTask(taskData);
      setErrorBanner("");
      setShowModal(false);
      await Promise.all([fetchTasks(filters), fetchStats()]);
      showToast("Task created");
    } catch (error) {
      const message = getErrorMessage(error, "Could not create task.");
      setErrorBanner(message);
      throw new Error(message);
    }
  };

  const handleUpdateTask = async (id, updates) => {
    try {
      await updateTask(id, updates);
      setErrorBanner("");
      await Promise.all([fetchTasks(filters), fetchStats()]);
      showToast(
        updates.status && Object.keys(updates).length === 1
          ? `Moved to ${updates.status}`
          : "Task saved"
      );
    } catch (error) {
      const message = getErrorMessage(error, "Could not update task.");
      setErrorBanner(message);
      throw new Error(message);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      setErrorBanner("");
      await Promise.all([fetchTasks(filters), fetchStats()]);
      showToast("Task deleted");
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Could not delete task."));
    }
  };

  const handleNewTaskClick = () => {
    if (viewMode === "board") {
      setShowModal(true);
    } else {
      formTitleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      formTitleRef.current?.focus();
    }
  };

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.status !== "All" ||
    filters.priority !== "All";

  const handleResetFilters = () => {
    setFilters({ search: "", status: "All", priority: "All" });
  };

  const getStatusCount = (key) => {
    if (key === "All") return stats.total;
    if (key === "To Do") return stats.todo;
    if (key === "In Progress") return stats.inProgress;
    return stats.done;
  };

  const pageTitle =
    viewMode === "board"
      ? "Board View"
      : filters.status === "All"
        ? "All Tasks"
        : filters.status;

  const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Workspace navigation">
        <div className="sb-brand">
          <div className="sb-logo" aria-hidden="true">
            TF
          </div>
          <div>
            <div className="sb-name">TaskFlow</div>
            <div className="sb-sub">MERN Workspace</div>
          </div>
        </div>

        <nav className="sb-section" aria-label="Views">
          <div className="sb-label">Views</div>
          <button
            type="button"
            className={`sb-item ${viewMode === "list" ? "is-active" : ""}`}
            onClick={() => setViewMode("list")}
          >
            <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M3 4.5h12M3 9h12M3 13.5h8" />
            </svg>
            <span>Task List</span>
            <span className="sb-count">{stats.total}</span>
          </button>
          <button
            type="button"
            className={`sb-item ${viewMode === "board" ? "is-active" : ""}`}
            onClick={() => setViewMode("board")}
          >
            <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2.5" y="3" width="3.5" height="12" rx="1" />
              <rect x="7.25" y="3" width="3.5" height="8" rx="1" />
              <rect x="12" y="3" width="3.5" height="10" rx="1" />
            </svg>
            <span>Kanban Board</span>
          </button>
        </nav>

        <nav className="sb-section" aria-label="Filter by status">
          <div className="sb-label">Status</div>
          {STATUS_NAV.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`sb-item ${filters.status === item.key ? "is-active-soft" : ""}`}
              onClick={() => setFilters((prev) => ({ ...prev, status: item.key }))}
            >
              <span className={`nav-dot ${item.dot}`} aria-hidden="true" />
              <span>{item.label}</span>
              <span className="sb-count">{getStatusCount(item.key)}</span>
            </button>
          ))}
        </nav>

        <nav className="sb-section" aria-label="Filter by priority">
          <div className="sb-label">Priority</div>
          <div className="sb-prio-pills">
            {PRIORITY_NAV.map((prio) => (
              <button
                key={prio}
                type="button"
                className={`sb-prio-btn ${filters.priority === prio ? "active" : ""}`}
                onClick={() => setFilters((prev) => ({ ...prev, priority: prio }))}
              >
                {prio}
              </button>
            ))}
          </div>
        </nav>

        <div className="sb-bottom">
          <div className="sb-progress-box">
            <div className="sb-prog-row">
              <span>Completion</span>
              <span className="sb-prog-pct">{pct}%</span>
            </div>
            <div className="sb-prog-track">
              <div className="sb-prog-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="sb-prog-sub">
              {stats.done} of {stats.total} tasks closed
            </div>
          </div>

          <div className="sb-db-card">
            <span
              className={`sb-db-dot ${
                dbMode === "mongodb"
                  ? "db-live"
                  : dbMode === "offline"
                    ? "db-off"
                    : "db-preview"
              }`}
              aria-hidden="true"
            />
            <div className="sb-db-text">
              <span className="sb-db-title">
                {dbMode === "mongodb" && "MongoDB Connected"}
                {dbMode === "demo" && "Demo Mode"}
                {dbMode === "browser" && "Browser Preview"}
                {dbMode === "offline" && "API Offline"}
                {dbMode === "checking" && "Connecting..."}
              </span>
              <span className="sb-db-sub">
                {dbMode === "mongodb" && "Atlas cluster live"}
                {dbMode === "demo" && "In-memory backend"}
                {dbMode === "browser" && "Saved in localStorage"}
                {dbMode === "offline" && "Start backend server"}
                {dbMode === "checking" && "Checking health"}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <span className="breadcrumb">TaskFlow /</span>
            <h1>{pageTitle}</h1>
          </div>

          <div className="topbar-right">
            <div className="search-field">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="9" cy="9" r="5.5" />
                <path d="m16.5 16.5-3.4-3.4" />
              </svg>
              <input
                id="search-tasks"
                type="search"
                aria-label="Search tasks by title"
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleNewTaskClick}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M8 3v10M3 8h10" />
              </svg>
              New Task
            </button>
          </div>
        </header>

        <div className="mobile-controls" aria-label="Quick view and filters">
          <div className="mob-tabs">
            <button
              type="button"
              className={viewMode === "list" ? "active" : ""}
              onClick={() => setViewMode("list")}
            >
              List
            </button>
            <button
              type="button"
              className={viewMode === "board" ? "active" : ""}
              onClick={() => setViewMode("board")}
            >
              Board
            </button>
          </div>

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
          >
            <option value="All">All statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))}
          >
            <option value="All">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <main className="canvas">
          {errorBanner && (
            <div className="error-alert" role="alert">
              <span>{errorBanner}</span>
              <button
                type="button"
                className="icon-close"
                onClick={() => setErrorBanner("")}
                aria-label="Dismiss error"
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </div>
          )}

          <StatsBar stats={stats} loading={loadingStats} />

          {viewMode === "list" ? (
            <div className="list-workspace">
              <section className="list-column" aria-label="Tasks">
                <div className="col-header">
                  <h2>
                    Tasks <span className="count-pill">{tasks.length}</span>
                  </h2>
                  {hasActiveFilters && (
                    <span className="filter-active-note">Filtered view</span>
                  )}
                </div>

                {loadingTasks ? (
                  <div className="state-panel" aria-busy="true">
                    <div className="spinner" aria-hidden="true" />
                    <p>Loading workspace...</p>
                  </div>
                ) : tasks.length === 0 ? (
                  <div className="state-panel">
                    <h3>{hasActiveFilters ? "No tasks match your filters" : "No tasks yet"}</h3>
                    <p>
                      {hasActiveFilters
                        ? "Try adjusting your search or resetting the active filters."
                        : "Use the Create Task panel on the right to add your first item."}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={handleResetFilters}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="issue-list">
                    {tasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onUpdateTask={handleUpdateTask}
                        onDeleteTask={handleDeleteTask}
                      />
                    ))}
                  </div>
                )}
              </section>

              <aside className="composer-column">
                <TaskForm ref={formTitleRef} onAddTask={handleAddTask} />
              </aside>
            </div>
          ) : loadingTasks ? (
            <div className="state-panel" aria-busy="true">
              <div className="spinner" aria-hidden="true" />
              <p>Loading board...</p>
            </div>
          ) : (
            <section className="kanban-board" aria-label="Kanban board">
              {BOARD_COLUMNS.map((col) => {
                const items = tasks.filter((t) => t.status === col.key);
                return (
                  <div key={col.key} className="kanban-col">
                    <div className="kanban-col-head">
                      <div className="kanban-col-title">
                        <span className={`col-dot ${col.dot}`} aria-hidden="true" />
                        <h2>{col.label}</h2>
                        <span className="count-pill">{items.length}</span>
                      </div>
                      <button
                        type="button"
                        className="col-add-btn"
                        onClick={() => setShowModal(true)}
                        title="Add new task"
                        aria-label={`Add task to ${col.label}`}
                      >
                        +
                      </button>
                    </div>

                    <div className="kanban-col-body">
                      {items.length === 0 ? (
                        <div className="kanban-empty">No tasks in {col.label}</div>
                      ) : (
                        items.map((task) => (
                          <TaskCard
                            key={task._id}
                            task={task}
                            onUpdateTask={handleUpdateTask}
                            onDeleteTask={handleDeleteTask}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </main>
      </div>

      {showModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create task"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="modal-shell">
            <TaskForm
              heading="Create Task"
              onAddTask={handleAddTask}
              onCancel={() => setShowModal(false)}
            />
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.5 8.2 6.5 11.2 12.5 4.8" />
          </svg>
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
