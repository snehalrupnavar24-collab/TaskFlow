import { useState } from "react";

const STATUS_OPTIONS = ["To Do", "In Progress", "Done"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

const formatDate = (isoString) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const statusClass = (status) => {
  if (status === "Done") return "status-done";
  if (status === "In Progress") return "status-progress";
  return "status-todo";
};

function TaskCard({ task, onUpdateTask, onDeleteTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description || "",
    priority: task.priority,
    status: task.status,
  });
  const [editError, setEditError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isDone = task.status === "Done";
  const prioSlug = String(task.priority || "Medium").toLowerCase();

  const handleOpenEdit = () => {
    setEditData({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
    });
    setEditError("");
    setConfirmDelete(false);
    setIsEditing(true);
  };

  const handleToggleDone = async () => {
    setBusy(true);
    try {
      await onUpdateTask(task._id, {
        status: isDone ? "To Do" : "Done",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (e) => {
    setBusy(true);
    try {
      await onUpdateTask(task._id, { status: e.target.value });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const trimmedTitle = editData.title.trim();
    if (!trimmedTitle) {
      setEditError("Task title cannot be empty.");
      return;
    }

    setBusy(true);
    setEditError("");
    try {
      await onUpdateTask(task._id, {
        title: trimmedTitle,
        description: editData.description.trim(),
        priority: editData.priority,
        status: editData.status,
      });
      setIsEditing(false);
    } catch (err) {
      setEditError(err.message || "Could not update task.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await onDeleteTask(task._id);
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  if (isEditing) {
    return (
      <article className="task-card task-card-editing">
        <form className="edit-form" onSubmit={handleSaveEdit} noValidate>
          <div className="field">
            <label htmlFor={`edit-title-${task._id}`}>Title</label>
            <input
              id={`edit-title-${task._id}`}
              type="text"
              value={editData.title}
              onChange={(e) => {
                setEditData((prev) => ({ ...prev, title: e.target.value }));
                if (editError) setEditError("");
              }}
              className={editError ? "is-invalid" : ""}
              disabled={busy}
            />
            {editError && (
              <p className="field-error" role="alert">
                {editError}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor={`edit-desc-${task._id}`}>Description</label>
            <textarea
              id={`edit-desc-${task._id}`}
              rows="2"
              value={editData.description}
              onChange={(e) =>
                setEditData((prev) => ({ ...prev, description: e.target.value }))
              }
              disabled={busy}
            />
          </div>

          <div className="edit-row">
            <div className="field">
              <label htmlFor={`edit-priority-${task._id}`}>Priority</label>
              <select
                id={`edit-priority-${task._id}`}
                value={editData.priority}
                onChange={(e) =>
                  setEditData((prev) => ({ ...prev, priority: e.target.value }))
                }
                disabled={busy}
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor={`edit-status-${task._id}`}>Status</label>
              <select
                id={`edit-status-${task._id}`}
                value={editData.status}
                onChange={(e) =>
                  setEditData((prev) => ({ ...prev, status: e.target.value }))
                }
                disabled={busy}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="edit-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsEditing(false)}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`task-card ${isDone ? "is-done" : ""}`}>
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`tag tag-prio-${prioSlug}`}>{task.priority}</span>
          <span className={`tag ${statusClass(task.status)}`}>{task.status}</span>
        </div>
        {task.createdAt && (
          <time className="task-date" dateTime={task.createdAt}>
            {formatDate(task.createdAt)}
          </time>
        )}
      </div>

      <div className="task-card-body">
        <button
          type="button"
          className={`task-check ${isDone ? "checked" : ""}`}
          onClick={handleToggleDone}
          disabled={busy}
          aria-pressed={isDone}
          aria-label={`Mark "${task.title}" as ${isDone ? "To Do" : "Done"}`}
          title={isDone ? "Reopen task" : "Mark as done"}
        >
          {isDone && (
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.2 6.5 11.2 12.5 4.8" />
            </svg>
          )}
        </button>

        <div className="task-text">
          <h3 className={`task-title ${isDone ? "title-done" : ""}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="task-desc">{task.description}</p>
          )}
        </div>
      </div>

      <div className="task-card-foot">
        <select
          className="status-select"
          aria-label={`Change status for ${task.title}`}
          value={task.status}
          onChange={handleStatusChange}
          disabled={busy}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <div className="task-actions">
          <button
            type="button"
            className="text-action"
            onClick={handleOpenEdit}
            disabled={busy}
          >
            Edit
          </button>

          {confirmDelete ? (
            <span className="confirm-row">
              <button
                type="button"
                className="text-action confirm-yes"
                onClick={handleDelete}
                disabled={busy}
              >
                {busy ? "Deleting..." : "Confirm"}
              </button>
              <button
                type="button"
                className="text-action"
                onClick={() => setConfirmDelete(false)}
                disabled={busy}
              >
                Cancel
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="text-action text-action-del"
              onClick={() => setConfirmDelete(true)}
              disabled={busy}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
