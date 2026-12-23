import { useState } from "react";

const STATUS_OPTIONS = ["To Do", "In Progress", "Done"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

const formatDate = (isoString) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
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
      setEditError("Title cannot be empty.");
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
      setEditError(err.message || "Could not save changes.");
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
      <article className="task-row editing">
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
              className={editError ? "has-error" : ""}
              disabled={busy}
            />
            {editError && (
              <p className="error-text" role="alert">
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

          <div className="edit-cols">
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

          <div className="edit-buttons">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsEditing(false)}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`task-row ${isDone ? "is-done" : ""}`}>
      <input
        type="checkbox"
        className="task-checkbox"
        checked={isDone}
        onChange={handleToggleDone}
        disabled={busy}
        aria-label={`Mark "${task.title}" as ${isDone ? "To Do" : "Done"}`}
      />

      <div className="task-main">
        <div className="task-title-line">
          <h3 className={`task-title ${isDone ? "struck" : ""}`}>{task.title}</h3>
          {task.createdAt && (
            <time className="task-date" dateTime={task.createdAt}>
              {formatDate(task.createdAt)}
            </time>
          )}
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-controls">
          <div className="task-meta">
            <span className={`prio-label prio-${prioSlug}`}>{task.priority}</span>

            <select
              className="status-dropdown"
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
          </div>

          <div className="task-links">
            <button
              type="button"
              className="row-link"
              onClick={handleOpenEdit}
              disabled={busy}
            >
              Edit
            </button>

            {confirmDelete ? (
              <span className="confirm-inline">
                <button
                  type="button"
                  className="row-link link-del-confirm"
                  onClick={handleDelete}
                  disabled={busy}
                >
                  {busy ? "Deleting..." : "Confirm"}
                </button>
                <button
                  type="button"
                  className="row-link"
                  onClick={() => setConfirmDelete(false)}
                  disabled={busy}
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="row-link link-del"
                onClick={() => setConfirmDelete(true)}
                disabled={busy}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
