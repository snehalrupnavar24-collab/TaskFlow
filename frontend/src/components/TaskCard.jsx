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

const shortKey = (id) => {
  if (!id) return "TF-00";
  const tail = String(id).slice(-2).toUpperCase();
  return `TF-${tail}`;
};

const statusTone = (status) => {
  if (status === "Done") return "st-done";
  if (status === "In Progress") return "st-progress";
  return "st-todo";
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
      <article className="issue-card issue-editing">
        <form className="edit-form" onSubmit={handleSaveEdit} noValidate>
          <div className="form-group">
            <label htmlFor={`edit-title-${task._id}`}>Title</label>
            <input
              id={`edit-title-${task._id}`}
              type="text"
              value={editData.title}
              onChange={(e) => {
                setEditData((prev) => ({ ...prev, title: e.target.value }));
                if (editError) setEditError("");
              }}
              className={editError ? "input-invalid" : ""}
              disabled={busy}
            />
            {editError && (
              <p className="field-err" role="alert">
                {editError}
              </p>
            )}
          </div>

          <div className="form-group">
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

          <div className="edit-grid">
            <div className="form-group">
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

            <div className="form-group">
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
              className="btn btn-ghost btn-sm"
              onClick={() => setIsEditing(false)}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`issue-card edge-${prioSlug} ${isDone ? "is-done" : ""}`}>
      <div className="issue-row-main">
        <button
          type="button"
          className={`issue-check ${isDone ? "checked" : ""}`}
          onClick={handleToggleDone}
          disabled={busy}
          aria-pressed={isDone}
          aria-label={`Mark "${task.title}" as ${isDone ? "To Do" : "Done"}`}
          title={isDone ? "Reopen task" : "Complete task"}
        >
          {isDone && (
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.2 6.5 11.2 12.5 4.8" />
            </svg>
          )}
        </button>

        <div className="issue-body">
          <div className="issue-top-meta">
            <span className="issue-key">{shortKey(task._id)}</span>
            <span className={`prio-chip prio-${prioSlug}`}>
              <span className="prio-chip-dot" aria-hidden="true" />
              {task.priority}
            </span>
            {task.createdAt && (
              <time className="issue-date" dateTime={task.createdAt}>
                {formatDate(task.createdAt)}
              </time>
            )}
          </div>

          <h3 className={`issue-title ${isDone ? "title-done" : ""}`}>
            {task.title}
          </h3>

          {task.description && (
            <p className="issue-desc">{task.description}</p>
          )}

          <div className="issue-footer">
            <select
              className={`st-select ${statusTone(task.status)}`}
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

            <div className="issue-actions">
              <button
                type="button"
                className="icon-action"
                onClick={handleOpenEdit}
                disabled={busy}
                title="Edit task"
                aria-label={`Edit ${task.title}`}
              >
                <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12.5 3.5a1.77 1.77 0 0 1 2.5 2.5L6.5 14.5 3 15.5l1-3.5 8.5-8.5Z" />
                </svg>
                <span>Edit</span>
              </button>

              {confirmDelete ? (
                <div className="confirm-wrap">
                  <button
                    type="button"
                    className="confirm-yes"
                    onClick={handleDelete}
                    disabled={busy}
                  >
                    {busy ? "..." : "Confirm"}
                  </button>
                  <button
                    type="button"
                    className="confirm-no"
                    onClick={() => setConfirmDelete(false)}
                    disabled={busy}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="icon-action icon-action-del"
                  onClick={() => setConfirmDelete(true)}
                  disabled={busy}
                  title="Delete task"
                  aria-label={`Delete ${task.title}`}
                >
                  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 5h11M7 5V3.5h4V5M5 5l.8 9.5a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9L13 5" />
                  </svg>
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
