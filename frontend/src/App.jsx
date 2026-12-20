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

const BOARD_COLUMNS = [
  { key: "To Do", label: "To Do", dotClass: "col-dot-todo" },
  { key: "In Progress", label: "In Progress", dotClass: "col-dot-progress" },
  { key: "Done", label: "Done", dotClass: "col-dot-done" },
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
  const [toast, setToast] = useState(null);

  const formTitleRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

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
      setErrorBanner(getErrorMessage(error, "Failed to load task statistics."));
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

  // Debounce search typing so we avoid firing a request on every keystroke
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
      showToast("Task created successfully");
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
          ? `Moved to "${updates.status}"`
          : "Task updated"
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
      showToast("Task deleted", "info");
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

  return (
    <div className="page-wrapper">
      <header className="top-nav">
        <div className="top-nav-inner">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <div>
              <h1>TaskFlow</h1>
              <p className="brand-subtitle">Smart MERN task workspace</p>
            </div>
          </div>

          <div className="nav-actions">
            {dbMode === "mongodb" && (
              <span className="status-chip chip-mongo" title="Connected to MongoDB">
                <span className="chip-dot" />
                MongoDB Live
              </span>
            )}
            {dbMode === "demo" && (
              <span
                className="status-chip chip-demo"
                title="Add MONGO_URI to backend/.env to persist data in MongoDB"
              >
                <span className="chip-dot" />
                Demo Mode
              </span>
            )}
            {dbMode === "browser" && (
              <span
                className="status-chip chip-demo"
                title="Interactive static preview saved in your browser's localStorage"
              >
                <span className="chip-dot" />
                Live Preview
              </span>
            )}
            {dbMode === "offline" && (
              <span className="status-chip chip-offline" title="Backend API unreachable">
                <span className="chip-dot" />
                API Offline
              </span>
            )}

            <div className="view-toggle" role="tablist" aria-label="Task view mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "list"}
                className={`toggle-btn ${viewMode === "list" ? "active" : ""}`}
                onClick={() => setViewMode("list")}
              >
                List
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "board"}
                className={`toggle-btn ${viewMode === "board" ? "active" : ""}`}
                onClick={() => setViewMode("board")}
              >
                Board
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleQuickNewTask}
            >
              + New Task
            </button>
          </div>
        </div>
      </header>

      <main className="app-shell">
        <section className="hero-strip">
          <div>
            <h2>Stay on top of your sprint</h2>
            <p>
              Organize tasks by priority, track progress across stages, and keep your team aligned.
            </p>
          </div>
          <div className="header-pill" aria-live="polite">
            <span className="pill-dot" aria-hidden="true" />
            <span>{stats.highPriority} High Priority</span>
          </div>
        </section>

        {dbMode === "demo" && (
          <div className="info-banner" role="status">
            <span>
              <strong>Demo Mode Active:</strong> Tasks are stored in memory so you can explore the live app right away. Add your real <code>MONGO_URI</code> to <code>backend/.env</code> to persist data in MongoDB Atlas.
            </span>
          </div>
        )}

        {dbMode === "browser" && (
          <div className="info-banner" role="status">
            <span>
              <strong>Interactive Preview:</strong> Hosted on GitHub Pages with browser <code>localStorage</code> persistence so you can test every workflow instantly. Run the included <code>backend/</code> server locally with <code>MONGO_URI</code> for full MongoDB persistence.
            </span>
          </div>
        )}

        {errorBanner && (
          <div className="error-banner" role="alert">
            <span>{errorBanner}</span>
            <button
              type="button"
              className="banner-close"
              onClick={() => setErrorBanner("")}
              aria-label="Dismiss error"
            >
              &times;
            </button>
          </div>
        )}

        <StatsBar stats={stats} loading={loadingStats} />

        <div className="panel filter-panel">
          <div className="filter-search">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <label htmlFor="search-tasks" className="sr-only">
              Search tasks by title
            </label>
            <input
              id="search-tasks"
              type="search"
              placeholder="Search tasks by title..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />
          </div>

          <div className="filter-controls">
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value }))
              }
            >
              <option value="All">All Statuses</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>

            <select
              aria-label="Filter by priority"
              value={filters.priority}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, priority: e.target.value }))
              }
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResetFilters}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {viewMode === "list" ? (
          <div className="workspace-grid">
            <aside className="workspace-sidebar">
              <TaskForm ref={formTitleRef} onAddTask={handleAddTask} />
            </aside>

            <section className="workspace-content" aria-label="Task list">
              <div className="task-list-header">
                <h2>
                  Tasks <span className="count-chip">{tasks.length}</span>
                </h2>
              </div>

              {loadingTasks ? (
                <div className="state-box" aria-busy="true">
                  <div className="spinner" aria-hidden="true" />
                  <p>Loading tasks...</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="state-box">
                  <h3>{hasActiveFilters ? "No matching tasks" : "No tasks yet"}</h3>
                  <p>
                    {hasActiveFilters
                      ? "Try adjusting your search query or clearing the filters."
                      : "Create your first task using the form to get started."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleResetFilters}
                    >
                      Reset Filters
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
          <div className="state-box" aria-busy="true">
            <div className="spinner" aria-hidden="true" />
            <p>Loading board...</p>
          </div>
        ) : (
          <section className="board-grid" aria-label="Kanban task board">
            {BOARD_COLUMNS.map(({ key, label, dotClass }) => {
              const columnTasks = tasks.filter((t) => t.status === key);
              return (
                <div key={key} className="board-column">
                  <div className="board-column-header">
                    <div className="board-column-title">
                      <span className={`col-dot ${dotClass}`} aria-hidden="true" />
                      <h3>{label}</h3>
                    </div>
                    <span className="count-chip">{columnTasks.length}</span>
                  </div>

                  <div className="board-column-body">
                    {columnTasks.length === 0 ? (
                      <div className="board-empty">No tasks in {label}</div>
                    ) : (
                      columnTasks.map((task) => (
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

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>
            <strong>TaskFlow</strong> — Built with React, Vite, Express &amp; MongoDB
          </span>
          <span>Switch seamlessly between List &amp; Board views</span>
        </div>
      </footer>

      {showModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create new task"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="modal-dialog">
            <TaskForm
              heading="Create New Task"
              onAddTask={handleAddTask}
              onCancel={() => setShowModal(false)}
            />
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
