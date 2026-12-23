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
      showNotice("Task added.");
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
          ? `Moved to ${updates.status}.`
          : "Task updated."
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
      showNotice("Task deleted.");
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
    <div className="page">
      <header className="site-header">
        <div className="header-inner">
          <div className="site-title-group">
            <h1>TaskFlow</h1>
            <span className="db-status">
              {dbMode === "mongodb" && "MongoDB connected"}
              {dbMode === "demo" && "Demo API (in-memory)"}
              {dbMode === "browser" && "Browser preview"}
              {dbMode === "offline" && "Server offline"}
              {dbMode === "checking" && "Connecting..."}
            </span>
          </div>

          <div className="header-right">
            <nav className="view-tabs" role="tablist" aria-label="View mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "list"}
                className={viewMode === "list" ? "active" : ""}
                onClick={() => setViewMode("list")}
              >
                List
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "board"}
                className={viewMode === "board" ? "active" : ""}
                onClick={() => setViewMode("board")}
              >
                Board
              </button>
            </nav>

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

      <main className="main">
        {errorBanner && (
          <div className="error-banner" role="alert">
            <span>{errorBanner}</span>
            <button
              type="button"
              className="plain-close"
              onClick={() => setErrorBanner("")}
              aria-label="Dismiss error"
            >
              &times;
            </button>
          </div>
        )}

        <StatsBar stats={stats} loading={loadingStats} />

        <div className="filters-row">
          <div className="status-tabs" role="tablist" aria-label="Filter by status">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filters.status === tab}
                className={filters.status === tab ? "tab active" : "tab"}
                onClick={() => setFilters((prev) => ({ ...prev, status: tab }))}
              >
                {tab} <span className="tab-num">({getTabCount(tab)})</span>
              </button>
            ))}
          </div>

          <div className="filter-inputs">
            <input
              id="search-tasks"
              type="search"
              aria-label="Search tasks by title"
              placeholder="Search title..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />

            <select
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
                Clear
              </button>
            )}
          </div>
        </div>

        {viewMode === "list" ? (
          <div className="content-layout">
            <aside className="sidebar">
              <TaskForm ref={formTitleRef} onAddTask={handleAddTask} />
            </aside>

            <section className="tasks-section" aria-label="Task list">
              {loadingTasks ? (
                <div className="empty-box">Loading tasks...</div>
              ) : tasks.length === 0 ? (
                <div className="empty-box">
                  <p>
                    {hasActiveFilters
                      ? "No tasks match your filters."
                      : "No tasks yet. Add one using the form."}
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
          <div className="empty-box">Loading board...</div>
        ) : (
          <section className="board-cols" aria-label="Task board">
            {BOARD_COLUMNS.map((status) => {
              const items = tasks.filter((t) => t.status === status);
              return (
                <div key={status} className="board-col">
                  <div className="board-col-head">
                    <h2>{status}</h2>
                    <span>{items.length}</span>
                  </div>

                  <div className="board-col-body">
                    {items.length === 0 ? (
                      <p className="col-empty">No tasks</p>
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
        <div className="footer-inner">
          <span>TaskFlow (MERN Stack)</span>
          <span>
            {dbMode === "browser" && "Saved locally in this browser."}
            {dbMode === "demo" && "In-memory demo mode (set MONGO_URI in backend/.env)."}
            {dbMode === "mongodb" && "Stored in MongoDB Atlas."}
          </span>
        </div>
      </footer>

      {showModal && (
        <div
          className="modal-bg"
          role="dialog"
          aria-modal="true"
          aria-label="New task"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="modal-card">
            <TaskForm
              heading="New Task"
              onAddTask={handleAddTask}
              onCancel={() => setShowModal(false)}
            />
          </div>
        </div>
      )}

      {notice && (
        <div className="notice" role="status" aria-live="polite">
          {notice}
        </div>
      )}
    </div>
  );
}

export default App;
