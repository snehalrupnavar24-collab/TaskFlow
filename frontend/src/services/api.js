import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const LOCAL_STORAGE_KEY = "taskflow_demo_tasks_v1";

// Detect when the frontend is hosted statically (e.g., GitHub Pages) without a backend URL
const isStaticDemoHost = () => {
  if (import.meta.env.VITE_API_URL) return false;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1";
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const getSeedTasks = () => {
  const now = Date.now();
  return [
    {
      _id: "660000000000000000000001",
      title: "Design TaskFlow REST API endpoints",
      description: "Implement CRUD routes, stats endpoint, query filters, and clear HTTP status codes.",
      status: "Done",
      priority: "High",
      createdAt: new Date(now - 3 * 86400000).toISOString(),
      updatedAt: new Date(now - 2 * 86400000).toISOString(),
    },
    {
      _id: "660000000000000000000002",
      title: "Connect MongoDB Atlas cluster",
      description: "Set MONGO_URI in backend/.env when running locally to store tasks persistently in MongoDB.",
      status: "To Do",
      priority: "High",
      createdAt: new Date(now - 2 * 86400000).toISOString(),
      updatedAt: new Date(now - 2 * 86400000).toISOString(),
    },
    {
      _id: "660000000000000000000003",
      title: "Polish List & Board task views",
      description: "Review responsive layout across desktop and mobile, badge contrast, and inline form validation.",
      status: "In Progress",
      priority: "Medium",
      createdAt: new Date(now - 86400000).toISOString(),
      updatedAt: new Date(now - 3600000).toISOString(),
    },
    {
      _id: "660000000000000000000004",
      title: "Document testing & Code0 notes in README",
      description: "Add verified API tests, real screenshots, and Code0 VS Code Extension task summaries.",
      status: "To Do",
      priority: "Low",
      createdAt: new Date(now - 18000000).toISOString(),
      updatedAt: new Date(now - 18000000).toISOString(),
    },
  ];
};

const readLocalTasks = () => {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const seed = getSeedTasks();
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getSeedTasks();
  } catch {
    return getSeedTasks();
  }
};

const writeLocalTasks = (tasks) => {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
};

// Extract a readable error message from an Axios error response
export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === "ERR_NETWORK") {
    return "Cannot reach the TaskFlow server. Make sure the backend is running on port 5000.";
  }
  return error?.message || fallback;
};

// Check API health and active storage mode ("mongodb", "demo", or "browser")
export const getHealth = async () => {
  if (isStaticDemoHost()) {
    return { status: "ok", message: "Static preview active", database: "browser" };
  }
  const response = await api.get("/health");
  return response.data;
};

// Fetch tasks with optional { status, priority, search } filters
export const getTasks = async (filters = {}) => {
  if (isStaticDemoHost()) {
    let tasks = readLocalTasks();
    if (filters.status && filters.status !== "All") {
      tasks = tasks.filter((t) => t.status === filters.status);
    }
    if (filters.priority && filters.priority !== "All") {
      tasks = tasks.filter((t) => t.priority === filters.priority);
    }
    if (filters.search && filters.search.trim() !== "") {
      const term = filters.search.trim().toLowerCase();
      tasks = tasks.filter((t) => t.title.toLowerCase().includes(term));
    }
    return tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const params = {};
  if (filters.status && filters.status !== "All") params.status = filters.status;
  if (filters.priority && filters.priority !== "All") params.priority = filters.priority;
  if (filters.search && filters.search.trim() !== "") params.search = filters.search.trim();

  const response = await api.get("/tasks", { params });
  return response.data;
};

// Fetch aggregate counts for the stats bar
export const getTaskStats = async () => {
  if (isStaticDemoHost()) {
    const tasks = readLocalTasks();
    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === "To Do").length,
      inProgress: tasks.filter((t) => t.status === "In Progress").length,
      done: tasks.filter((t) => t.status === "Done").length,
      highPriority: tasks.filter((t) => t.priority === "High").length,
    };
  }

  const response = await api.get("/tasks/stats");
  return response.data;
};

// Create a new task
export const createTask = async (taskData) => {
  if (isStaticDemoHost()) {
    const title = typeof taskData.title === "string" ? taskData.title.trim() : "";
    if (!title) throw new Error("Task title is required");

    const tasks = readLocalTasks();
    const now = new Date().toISOString();
    const newTask = {
      _id: `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`,
      title,
      description: typeof taskData.description === "string" ? taskData.description.trim() : "",
      status: taskData.status || "To Do",
      priority: taskData.priority || "Medium",
      createdAt: now,
      updatedAt: now,
    };
    tasks.unshift(newTask);
    writeLocalTasks(tasks);
    return newTask;
  }

  const response = await api.post("/tasks", taskData);
  return response.data;
};

// Update an existing task by ID
export const updateTask = async (id, updates) => {
  if (isStaticDemoHost()) {
    const tasks = readLocalTasks();
    const index = tasks.findIndex((t) => t._id === id);
    if (index === -1) throw new Error("Task not found");

    if (updates.title !== undefined && updates.title.trim() === "") {
      throw new Error("Task title cannot be empty");
    }

    tasks[index] = {
      ...tasks[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeLocalTasks(tasks);
    return tasks[index];
  }

  const response = await api.put(`/tasks/${id}`, updates);
  return response.data;
};

// Delete a task by ID
export const deleteTask = async (id) => {
  if (isStaticDemoHost()) {
    const tasks = readLocalTasks();
    const next = tasks.filter((t) => t._id !== id);
    if (next.length === tasks.length) throw new Error("Task not found");
    writeLocalTasks(next);
    return { message: "Task deleted successfully", id };
  }

  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export default api;
