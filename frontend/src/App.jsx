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

const STATUS_TABS = ["All", "To Do", "In Progress", "Done"];

const BOARD_COLUMNS = [
  { status: "To Do", dotClass: "col-dot-todo" },
  { status: "In Progress", dotClass: "col-dot-progress" },
  { status: "Done", dotClass: "col-dot-done" },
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
  const [notice, setNotice] = useState("");

  const formTitleRef = useRef(null);
  const noticeTimerRef = useRef(null);

  const showNotice = useCallback((message) => {
    setNotice(message);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(""), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showModal) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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
      showNotice("Task added");
    } catch (error) {
      const message = getErrorMessage(error, "Could not add task.");
      setErrorBanner(message);
      throw new Error(message);
    }
  };

  const handleUpdateTask = async (id, updates) => {
    try {
      await updateTask(id, updates);
      setErrorBanner("");
      await Promise.all([fetchTasks(filters), fetchStats()]);
      showNotice(
        updates.status && Object.keys(updates).length === 1
          ? `Moved to ${updates.status}`
          : "Changes saved"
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
      showNotice("Task deleted");
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Could not delete task."));
    }
  };

  const handleQuickNewTask = () => {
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

  const getTabCount = (tab) => {
    if (tab === "All") return stats.total;
    if (tab === "To Do") return stats.todo;
    if (tab === "In Progress") return stats.inProgress;
    return stats.done;
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4.5 10.2 8 13.7 15.5 6.2" />
              </svg>
            </span>
            <div className="brand-text">
              <h1>TaskFlow</h1>
              <span className="db-badge">
                {dbMode === "mongodb" && (
                  <>
                    <span className="dot dot-green" /> MongoDB connected
                  </>
                )}
                {dbMode === "demo" && (
                  <>
                    <span className="dot dot-amber" /> Demo mode
                  </>
                )}
                {dbMode === "browser" && (
                  <>
                    <span className="dot dot-teal" /> Browser preview
                  </>
                )}
                {dbMode === "offline" && (
                  <>
                    <span className="dot dot-red" /> Server offline
                  </>
                )}
                {dbMode === "checking" && (
                  <>
                    <span className="dot dot-muted" /> Connecting...
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="view-switch" role="tablist" aria-label="View mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "list"}
                className={viewMode === "list" ? "is-active" : ""}
                onClick={() => setViewMode("list")}
              >
                <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 4.5h12M3 9h12M3 13.5h8" />
                </svg>
                List
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "board"}
                className={viewMode === "board" ? "is-active" : ""}
                onClick={() => setViewMode("board")}
              >
                <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2.5" y="3" width="3.5" height="12" rx="1" />
                  <rect x="7.25" y="3" width="3.5" height="8" rx="1" />
                  <rect x="12" y="3" width="3.5" height="10" rx="1" />
                </svg>
                Board
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleQuickNewTask}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
                <path d="M8 3.2v9.6M3.2 8h9.6" />
              </svg>
              New task
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {errorBanner && (
          <div className="alert-error" role="alert">
            <span>{errorBanner}</span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setErrorBanner("")}
              aria-label="Dismiss error"
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
        )}

        <StatsBar stats={stats} loading={loadingStats} />

        <div className="toolbar">
          <div className="status-tabs" role="tablist" aria-label="Filter by status">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filters.status === tab}
                className={`status-tab ${filters.status === tab ? "is-active" : ""}`}
                onClick={() => setFilters((prev) => ({ ...prev, status: tab }))}
              >
                {tab}
                <span className="tab-count tabular">{getTabCount(tab)}</span>
              </button>
            ))}
          </div>

          <div className="toolbar-controls">
            <div className="search-wrap">
              <svg className="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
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

            <select
              className="filter-select"
              aria-label="Filter by priority"
              value={filters.priority}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, priority: e.target.value }))
              }
            >
              <option value="All">All priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {viewMode === "list" ? (
          <div className="workspace-grid">
            <aside className="workspace-sidebar">
              <TaskForm ref={formTitleRef} onAddTask={handleAddTask} />
            </aside>

            <section className="workspace-list" aria-label="Task list">
              <div className="section-heading">
                <h2>Tasks</h2>
                <span className="heading-count tabular">{tasks.length}</span>
              </div>

              {loadingTasks ? (
                <div className="state-card" aria-busy="true">
                  <div className="spinner" aria-hidden="true" />
                  <p>Loading tasks...</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="state-card">
                  <h3>{hasActiveFilters ? "No matching tasks" : "Your task list is empty"}</h3>
                  <p>
                    {hasActiveFilters
                      ? "Try a different search term or reset your active filters."
                      : "Add your first task using the form on the left."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleResetFilters}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="task-list">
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
          </div>
        ) : loadingTasks ? (
          <div className="state-card" aria-busy="true">
            <div className="spinner" aria-hidden="true" />
            <p>Loading board...</p>
          </div>
        ) : (
          <section className="board-grid" aria-label="Task board">
            {BOARD_COLUMNS.map(({ status, dotClass }) => {
              const items = tasks.filter((t) => t.status === status);
              return (
                <div key={status} className="board-column">
                  <div className="board-header">
                    <div className="board-title">
                      <span className={`col-dot ${dotClass}`} aria-hidden="true" />
                      <h2>{status}</h2>
                    </div>
                    <span className="heading-count tabular">{items.length}</span>
                  </div>

                  <div className="board-items">
                    {items.length === 0 ? (
                      <div className="board-empty">No tasks in {status}</div>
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

      <footer className="footer">
        <div className="footer-inner">
          <span>TaskFlow &middot; MERN Stack (MongoDB, Express, React, Node.js)</span>
          {dbMode === "browser" && (
            <span>Interactive preview &middot; saved in browser localStorage</span>
          )}
          {dbMode === "demo" && (
            <span>In-memory demo mode &middot; set MONGO_URI in backend/.env</span>
          )}
          {dbMode === "mongodb" && <span>Live MongoDB Atlas storage</span>}
        </div>
      </footer>

      {showModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Add new task"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="modal-dialog">
            <TaskForm
              heading="Add new task"
              onAddTask={handleAddTask}
              onCancel={() => setShowModal(false)}
            />
          </div>
        </div>
      )}

      {notice && (
        <div className="toast" role="status" aria-live="polite">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.5 8.3 6.5 11.3 12.5 4.8" />
          </svg>
          {notice}
        </div>
      )}
    </div>
  );
}

export default App;
