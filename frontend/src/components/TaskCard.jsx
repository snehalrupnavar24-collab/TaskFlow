import { useState } from "react";

const STATUS_OPTIONS = ["To Do", "In Progress", "Done"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

const getPriorityClass = (priority) => {
  if (priority === "High") return "badge-priority-high";
  if (priority === "Low") return "badge-priority-low";
  return "badge-priority-medium";
};

const getStatusClass = (status) => {
  if (status === "Done") return "badge-status-done";
  if (status === "In Progress") return "badge-status-progress";
  return "badge-status-todo";
};

const formatDate = (isoString) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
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

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setBusy(true);
    try {
      await onUpdateTask(task._id, { status: newStatus });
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
      setEditError(err.message || "Failed to save changes.");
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
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article
      className={`task-card priority-${String(task.priority).toLowerCase()} ${
        task.status === "Done" ? "task-card-done" : ""
      }`}
    >
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`badge ${getPriorityClass(task.priority)}`}>
            {task.priority} Priority
          </span>
          <span className={`badge ${getStatusClass(task.status)}`}>
            {task.status}
          </span>
        </div>
        {task.createdAt && (
          <time className="task-date" dateTime={task.createdAt}>
            {formatDate(task.createdAt)}
          </time>
        )}
      </div>

      <h3 className={`task-title ${task.status === "Done" ? "title-done" : ""}`}>
        {task.title}
      </h3>

      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-card-footer">
        <div className="status-control">
          <label htmlFor={`status-${task._id}`} className="sr-only">
            Update status for {task.title}
          </label>
          <select
            id={`status-${task._id}`}
            className="status-select"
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

        <div className="task-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleOpenEdit}
            disabled={busy}
          >
            Edit
          </button>

          {confirmDelete ? (
            <div className="confirm-delete">
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleDelete}
                disabled={busy}
              >
                {busy ? "Deleting..." : "Confirm"}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmDelete(false)}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-ghost-danger btn-sm"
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
