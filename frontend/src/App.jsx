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
          ? `Status changed to ${updates.status}.`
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

  return (
    <div className="layout">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="logo-group">
            <h1>TaskFlow</h1>
            <span className="db-text">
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
                  <span className="dot dot-gray" /> Browser preview
                </>
              )}
              {dbMode === "offline" && (
                <>
                  <span className="dot dot-red" /> Server offline
                </>
              )}
            </span>
          </div>

          <div className="nav-right">
            <div className="view-switch" role="tablist" aria-label="View mode">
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
            </div>

            <button
              type="button"
              className="btn btn-blue btn-sm"
              onClick={handleQuickNewTask}
            >
              + New task
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {errorBanner && (
          <div className="alert-error" role="alert">
            <span>{errorBanner}</span>
            <button
              type="button"
              className="close-x"
              onClick={() => setErrorBanner("")}
              aria-label="Dismiss error"
            >
              &times;
            </button>
          </div>
        )}

        <StatsBar stats={stats} loading={loadingStats} />

        <div className="filter-bar">
          <input
            id="search-tasks"
            type="search"
            className="search-input"
            aria-label="Search tasks by title"
            placeholder="Search tasks by title..."
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
          />

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
          >
            <option value="All">All statuses</option>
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
            <option value="All">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-default btn-sm"
              onClick={handleResetFilters}
            >
              Clear
            </button>
          )}
        </div>

        {viewMode === "list" ? (
          <div className="main-grid">
            <aside>
              <TaskForm ref={formTitleRef} onAddTask={handleAddTask} />
            </aside>

            <section aria-label="Task list">
              {loadingTasks ? (
                <div className="empty-state">Loading tasks...</div>
              ) : tasks.length === 0 ? (
                <div className="empty-state">
                  <p>
                    {hasActiveFilters
                      ? "No tasks match your search or filter."
                      : "No tasks yet. Add your first task on the left."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn btn-default btn-sm"
                      onClick={handleResetFilters}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="task-table">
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
          <div className="empty-state">Loading board...</div>
        ) : (
          <section className="board" aria-label="Task board">
            {BOARD_COLUMNS.map((status) => {
              const items = tasks.filter((t) => t.status === status);
              return (
                <div key={status} className="board-col">
                  <div className="board-col-head">
                    <h2>{status}</h2>
                    <span className="col-count">{items.length}</span>
                  </div>

                  <div className="board-col-list">
                    {items.length === 0 ? (
                      <p className="board-empty">Empty</p>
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
          <span>TaskFlow &mdash; MERN stack project (React, Express, MongoDB, Node.js)</span>
          {dbMode === "browser" && (
            <span>Preview data is saved in this browser&apos;s localStorage.</span>
          )}
          {dbMode === "demo" && (
            <span>Running with in-memory demo data (set MONGO_URI in backend/.env).</span>
          )}
        </div>
      </footer>

      {showModal && (
        <div
          className="modal-bg"
          role="dialog"
          aria-modal="true"
          aria-label="Add a task"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="modal-box">
            <TaskForm
              heading="Add a task"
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
