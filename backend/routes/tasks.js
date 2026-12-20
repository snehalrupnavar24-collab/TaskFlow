const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");

const router = express.Router();

const ALLOWED_STATUSES = ["To Do", "In Progress", "Done"];
const ALLOWED_PRIORITIES = ["Low", "Medium", "High"];

// Escape special regex characters so search input is treated as plain text
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Seeded sample tasks used only when running in local demo mode (no MONGO_URI set)
const createDemoStore = () => {
  const now = Date.now();
  const tasks = [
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
      description: "Paste your real MONGO_URI into backend/.env to switch automatically from Demo Mode to persistent MongoDB storage.",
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
      title: "Add screenshots & Code0 notes to README",
      description: "Capture final UI screenshots and fill in 3-5 examples in the AI Development Experience section.",
      status: "To Do",
      priority: "Low",
      createdAt: new Date(now - 18000000).toISOString(),
      updatedAt: new Date(now - 18000000).toISOString(),
    },
  ];
  return tasks;
};

let demoTasks = createDemoStore();
const useMongo = () => mongoose.connection.readyState === 1;

// GET /api/tasks/stats - Return task counts for dashboard cards
router.get("/stats", async (req, res, next) => {
  try {
    if (useMongo()) {
      const [total, todo, inProgress, done, highPriority] = await Promise.all([
        Task.countDocuments(),
        Task.countDocuments({ status: "To Do" }),
        Task.countDocuments({ status: "In Progress" }),
        Task.countDocuments({ status: "Done" }),
        Task.countDocuments({ priority: "High" }),
      ]);

      return res.status(200).json({ total, todo, inProgress, done, highPriority });
    }

    return res.status(200).json({
      total: demoTasks.length,
      todo: demoTasks.filter((t) => t.status === "To Do").length,
      inProgress: demoTasks.filter((t) => t.status === "In Progress").length,
      done: demoTasks.filter((t) => t.status === "Done").length,
      highPriority: demoTasks.filter((t) => t.priority === "High").length,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/tasks - Fetch all tasks with optional status, priority, and title search filters
router.get("/", async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;

    if (status && status !== "All" && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status filter value" });
    }
    if (priority && priority !== "All" && !ALLOWED_PRIORITIES.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority filter value" });
    }

    if (useMongo()) {
      const filter = {};
      if (status && status !== "All") filter.status = status;
      if (priority && priority !== "All") filter.priority = priority;
      if (search && search.trim() !== "") {
        filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
      }

      const tasks = await Task.find(filter).sort({ createdAt: -1 });
      return res.status(200).json(tasks);
    }

    let results = [...demoTasks];
    if (status && status !== "All") {
      results = results.filter((t) => t.status === status);
    }
    if (priority && priority !== "All") {
      results = results.filter((t) => t.priority === priority);
    }
    if (search && search.trim() !== "") {
      const term = search.trim().toLowerCase();
      results = results.filter((t) => t.title.toLowerCase().includes(term));
    }
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json(results);
  } catch (error) {
    return next(error);
  }
});

// POST /api/tasks - Create a new task
router.post("/", async (req, res, next) => {
  try {
    const { title, description, status, priority } = req.body;

    if (!title || typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ message: "Task title is required" });
    }

    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Status must be 'To Do', 'In Progress', or 'Done'" });
    }

    if (priority !== undefined && !ALLOWED_PRIORITIES.includes(priority)) {
      return res.status(400).json({ message: "Priority must be 'Low', 'Medium', or 'High'" });
    }

    const taskData = {
      title: title.trim(),
      description: typeof description === "string" ? description.trim() : "",
      status: status || "To Do",
      priority: priority || "Medium",
    };

    if (useMongo()) {
      const newTask = await Task.create(taskData);
      return res.status(201).json(newTask);
    }

    const timestamp = new Date().toISOString();
    const demoTask = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...taskData,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    demoTasks.unshift(demoTask);
    return res.status(201).json(demoTask);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    return next(error);
  }
});

// PUT /api/tasks/:id - Update an existing task
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const { title, description, status, priority } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim() === "") {
        return res.status(400).json({ message: "Task title cannot be empty" });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = typeof description === "string" ? description.trim() : "";
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Status must be 'To Do', 'In Progress', or 'Done'" });
      }
      updates.status = status;
    }

    if (priority !== undefined) {
      if (!ALLOWED_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: "Priority must be 'Low', 'Medium', or 'High'" });
      }
      updates.priority = priority;
    }

    if (useMongo()) {
      const updatedTask = await Task.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      if (!updatedTask) {
        return res.status(404).json({ message: "Task not found" });
      }

      return res.status(200).json(updatedTask);
    }

    const index = demoTasks.findIndex((t) => t._id === id);
    if (index === -1) {
      return res.status(404).json({ message: "Task not found" });
    }

    demoTasks[index] = {
      ...demoTasks[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return res.status(200).json(demoTasks[index]);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    return next(error);
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    if (useMongo()) {
      const deletedTask = await Task.findByIdAndDelete(id);

      if (!deletedTask) {
        return res.status(404).json({ message: "Task not found" });
      }

      return res.status(200).json({
        message: "Task deleted successfully",
        id: deletedTask._id,
      });
    }

    const index = demoTasks.findIndex((t) => t._id === id);
    if (index === -1) {
      return res.status(404).json({ message: "Task not found" });
    }

    const [deleted] = demoTasks.splice(index, 1);
    return res.status(200).json({
      message: "Task deleted successfully",
      id: deleted._id,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    return next(error);
  }
});

module.exports = router;
