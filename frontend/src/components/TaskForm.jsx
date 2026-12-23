import { forwardRef, useState } from "react";

const INITIAL_FORM = {
  title: "",
  description: "",
  priority: "Medium",
};

const TaskForm = forwardRef(function TaskForm(
  { onAddTask, heading = "New Task", onCancel },
  titleInputRef
) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "title" && error) {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await onAddTask({
        title: trimmedTitle,
        description: formData.description.trim(),
        priority: formData.priority,
      });
      setFormData(INITIAL_FORM);
    } catch (err) {
      setError(err.message || "Could not add task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="add-panel" aria-labelledby="task-form-heading">
      <div className="add-panel-head">
        <h2 id="task-form-heading">{heading}</h2>
        {onCancel && (
          <button
            type="button"
            className="plain-close"
            onClick={onCancel}
            aria-label="Close"
          >
            &times;
          </button>
        )}
      </div>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="task-title">
            Title <span className="req">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            placeholder="Write task title"
            value={formData.title}
            onChange={handleChange}
            className={error ? "has-error" : ""}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "title-error" : undefined}
            maxLength={120}
            disabled={submitting}
          />
          {error && (
            <p id="title-error" className="error-text" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            name="description"
            rows="3"
            placeholder="Optional notes"
            value={formData.description}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="form-buttons">
          {onCancel && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className={`btn btn-primary ${onCancel ? "btn-grow" : "btn-full"}`}
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Add Task"}
          </button>
        </div>
      </form>
    </section>
  );
});

export default TaskForm;
