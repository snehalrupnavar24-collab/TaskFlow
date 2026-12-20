import { forwardRef, useState } from "react";

const INITIAL_FORM = {
  title: "",
  description: "",
  priority: "Medium",
};

const TaskForm = forwardRef(function TaskForm(
  { onAddTask, heading = "Add New Task", onCancel },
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
      setError("Please enter a task title.");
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
      setError(err.message || "Failed to add task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel form-panel" aria-labelledby="create-task-heading">
      <div className="panel-header-row">
        <div>
          <h2 id="create-task-heading">{heading}</h2>
          <p className="panel-subtitle">Capture work with clear priority.</p>
        </div>
        {onCancel && (
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            aria-label="Close form"
          >
            &times;
          </button>
        )}
      </div>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="task-title">
            Title <span className="required">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            placeholder="e.g. Build REST API validation"
            value={formData.title}
            onChange={handleChange}
            className={error ? "input-error" : ""}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "title-error" : undefined}
            maxLength={120}
            disabled={submitting}
          />
          {error && (
            <p id="title-error" className="field-error" role="alert">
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
            placeholder="Add context, acceptance criteria, or notes (optional)"
            value={formData.description}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <label htmlFor="task-priority">Priority</label>
          <div className="priority-selector" role="radiogroup" aria-label="Task priority">
            {["Low", "Medium", "High"].map((level) => (
              <button
                key={level}
                type="button"
                role="radio"
                aria-checked={formData.priority === level}
                className={`priority-pill priority-pill-${level.toLowerCase()} ${
                  formData.priority === level ? "active" : ""
                }`}
                onClick={() => setFormData((prev) => ({ ...prev, priority: level }))}
                disabled={submitting}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="form-actions">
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
            {submitting ? "Adding Task..." : "+ Add Task"}
          </button>
        </div>
      </form>
    </section>
  );
});

export default TaskForm;
