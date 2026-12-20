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
      <article className="task-row task-row-edit">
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
              className={editError ? "input-error" : ""}
              disabled={busy}
            />
            {editError && (
              <p className="field-error" role="alert">
                {editError}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor={`edit-desc-${task._id}`}>Notes</label>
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

          <div className="edit-pair">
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
              className="btn btn-default btn-sm"
              onClick={() => setIsEditing(false)}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-blue btn-sm" disabled={busy}>
              {busy ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`task-row ${isDone ? "task-row-done" : ""}`}>
      <input
        type="checkbox"
        className="task-check"
        checked={isDone}
        onChange={handleToggleDone}
        disabled={busy}
        aria-label={`Mark "${task.title}" as ${isDone ? "To Do" : "Done"}`}
      />

      <div className="task-content">
        <div className="task-top">
          <h3 className={`task-title ${isDone ? "done-text" : ""}`}>
            {task.title}
          </h3>
          {task.createdAt && (
            <time className="task-date" dateTime={task.createdAt}>
              {formatDate(task.createdAt)}
            </time>
          )}
        </div>

        {task.description && (
          <p className="task-desc">{task.description}</p>
        )}

        <div className="task-bottom">
          <div className="task-meta">
            <span className={`tag tag-${String(task.priority).toLowerCase()}`}>
              {task.priority}
            </span>

            <select
              className="inline-select"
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
              className="text-btn"
              onClick={handleOpenEdit}
              disabled={busy}
            >
              Edit
            </button>

            {confirmDelete ? (
              <span className="confirm-group">
                <button
                  type="button"
                  className="text-btn text-danger-bold"
                  onClick={handleDelete}
                  disabled={busy}
                >
                  {busy ? "Deleting..." : "Confirm"}
                </button>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setConfirmDelete(false)}
                  disabled={busy}
                >
                  No
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="text-btn text-danger"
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
