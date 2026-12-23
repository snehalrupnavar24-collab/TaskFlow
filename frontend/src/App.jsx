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

const STATUS_PILLS = ["All", "To Do", "In Progress", "Done"];
const BOARD_COLUMNS = ["To Do", "In Progress", "Done"];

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
      showToast("Task added");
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
      showToast(
        updates.status && Object.keys(updates).length === 1
          ? `Moved to ${updates.status}`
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

  const getCount = (pill) => {
    if (pill === "All") return stats.total;
    if (pill === "To Do") return stats.todo;
    if (pill === "In Progress") return stats.inProgress;
    return stats.done;
  };

  return (
    <div className="site-shell">
      <header className="site-nav">
        <div className="site-nav-inner">
          <div className="nav-left">
            <a
              href="#top"
              className="brand-link"
              onClick={(e) => {
                e.preventDefault();
                setViewMode("list");
                handleResetFilters();
              }}
            >
              <span className="brand-square" aria-hidden="true">
                <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 9.2 7 12.7 14.5 5.2" />
                </svg>
              </span>
              <span className="brand-word">TaskFlow</span>
            </a>

            <nav className="nav-links" aria-label="Primary navigation">
              <button
                type="button"
                className={viewMode === "list" ? "nav-link active" : "nav-link"}
                onClick={() => setViewMode("list")}
              >
                Tasks
              </button>
              <button
                type="button"
                className={viewMode === "board" ? "nav-link active" : "nav-link"}
                onClick={() => setViewMode("board")}
              >
                Board
              </button>
            </nav>
          </div>

          <div className="nav-right">
            <span className="env-status">
              <span
                className={`env-dot ${
                  dbMode === "mongodb"
                    ? "env-live"
                    : dbMode === "offline"
                      ? "env-off"
                      : "env-preview"
                }`}
                aria-hidden="true"
              />
              {dbMode === "mongodb" && "MongoDB connected"}
              {dbMode === "demo" && "Demo mode"}
              {dbMode === "browser" && "Browser preview"}
              {dbMode === "offline" && "API offline"}
              {dbMode === "checking" && "Connecting..."}
            </span>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleNewTaskClick}
            >
              + New task
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="page-container">
        <section className="hero-block">
          <div className="hero-copy">
            <h1>Organize work, track progress, ship on time.</h1>
            <p>
              A lightweight task workspace built on MongoDB, Express, React, and Node.js.
              Create tasks, filter by status or priority, and switch between list and board views.
            </p>
          </div>

          <div className="hero-search">
            <svg className="search-ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="9" cy="9" r="5.5" />
              <path d="m16.5 16.5-3.4-3.4" />
            </svg>
            <input
              id="search-tasks"
              type="search"
              aria-label="Search tasks by title"
              placeholder="Search tasks by title..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />
          </div>
        </section>

        {errorBanner && (
          <div className="error-banner" role="alert">
            <span>{errorBanner}</span>
            <button
              type="button"
              className="modal-x"
              onClick={() => setErrorBanner("")}
              aria-label="Dismiss error"
            >
              &times;
            </button>
          </div>
        )}

        <StatsBar stats={stats} loading={loadingStats} />

        <div className="filter-strip">
          <div className="pill-row" role="tablist" aria-label="Filter by status">
            {STATUS_PILLS.map((pill) => (
              <button
                key={pill}
                type="button"
                role="tab"
                aria-selected={filters.status === pill}
                className={`filter-pill ${filters.status === pill ? "active" : ""}`}
                onClick={() => setFilters((prev) => ({ ...prev, status: pill }))}
              >
                {pill}
                <span className="pill-count">{getCount(pill)}</span>
              </button>
            ))}
          </div>

          <div className="filter-right">
            <select
              className="prio-filter"
              aria-label="Filter by priority"
              value={filters.priority}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, priority: e.target.value }))
              }
            >
              <option value="All">All priorities</option>
              <option value="High">High priority</option>
              <option value="Medium">Medium priority</option>
              <option value="Low">Low priority</option>
            </select>

            <div className="view-toggle" role="group" aria-label="Layout toggle">
              <button
                type="button"
                className={viewMode === "list" ? "active" : ""}
                onClick={() => setViewMode("list")}
              >
                Grid
              </button>
              <button
                type="button"
                className={viewMode === "board" ? "active" : ""}
                onClick={() => setViewMode("board")}
              >
                Board
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="clear-link"
                onClick={handleResetFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {viewMode === "list" ? (
          <div className="workspace-split">
            <aside className="form-rail">
              <TaskForm ref={formTitleRef} onAddTask={handleAddTask} />
            </aside>

            <section className="cards-area" aria-label="Tasks">
              <div className="cards-area-head">
                <h2>
                  {filters.status === "All" ? "All tasks" : filters.status}
                  <span className="head-count">{tasks.length}</span>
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
                      ? "Try a different search term or reset your filters."
                      : "Use the New task form to add your first item."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleResetFilters}
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="cards-grid">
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
          <section className="board-grid" aria-label="Kanban board">
            {BOARD_COLUMNS.map((status) => {
              const items = tasks.filter((t) => t.status === status);
              return (
                <div key={status} className="board-col">
                  <div className="board-col-head">
                    <h2>{status}</h2>
                    <span className="head-count">{items.length}</span>
                  </div>
                  <div className="board-col-list">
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

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-left">
            <span className="brand-word footer-brand">TaskFlow</span>
            <span className="footer-copy">
              Built with MongoDB, Express, React &amp; Node.js
            </span>
          </div>
          <span className="footer-mode">
            {dbMode === "browser" && "Preview saved locally in this browser"}
            {dbMode === "demo" && "Demo API (in-memory) · set MONGO_URI in backend/.env"}
            {dbMode === "mongodb" && "Connected to MongoDB Atlas"}
          </span>
        </div>
      </footer>

      {showModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="New task"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="modal-dialog">
            <TaskForm
              heading="New task"
              onAddTask={handleAddTask}
              onCancel={() => setShowModal(false)}
            />
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
