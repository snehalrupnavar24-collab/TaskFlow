import { forwardRef, useState } from "react";

const INITIAL_FORM = {
  title: "",
  description: "",
  priority: "Medium",
};

const PRIORITIES = ["Low", "Medium", "High"];

const TaskForm = forwardRef(function TaskForm(
  { onAddTask, heading = "Add new task", onCancel },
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
      setError(err.message || "Could not add task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel form-panel" aria-labelledby="task-form-heading">
      <div className="form-header">
        <div>
          <h2 id="task-form-heading">{heading}</h2>
          <p className="form-subtitle">Capture what needs to get done next.</p>
        </div>
        {onCancel && (
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            aria-label="Close form"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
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
            placeholder="e.g. Verify PUT validation edge cases"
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
          <label htmlFor="task-description">
            Notes <span className="optional">(optional)</span>
          </label>
          <textarea
            id="task-description"
            name="description"
            rows="3"
            placeholder="Add brief context, links, or next steps..."
            value={formData.description}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <span className="field-label">Priority</span>
          <div className="priority-group" role="radiogroup" aria-label="Task priority">
            {PRIORITIES.map((level) => {
              const selected = formData.priority === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`priority-option prio-opt-${level.toLowerCase()} ${
                    selected ? "is-selected" : ""
                  }`}
                  onClick={() => setFormData((prev) => ({ ...prev, priority: level }))}
                  disabled={submitting}
                >
                  <span className="prio-option-dot" aria-hidden="true" />
                  {level}
                </button>
              );
            })}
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
            {submitting ? "Adding task..." : "Add task"}
          </button>
        </div>
      </form>
    </section>
  );
});

export default TaskForm;
