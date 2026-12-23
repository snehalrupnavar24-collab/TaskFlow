import { forwardRef, useState } from "react";

const INITIAL_FORM = {
  title: "",
  description: "",
  priority: "Medium",
};

const PRIORITIES = ["Low", "Medium", "High"];

const TaskForm = forwardRef(function TaskForm(
  { onAddTask, heading = "Create Task", onCancel },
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
      setError(err.message || "Could not create task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="composer-card" aria-labelledby="task-form-heading">
      <div className="composer-head">
        <div className="composer-title-wrap">
          <span className="composer-icon" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 3.5v11M3.5 9h11" />
            </svg>
          </span>
          <div>
            <h2 id="task-form-heading">{heading}</h2>
            <p className="composer-sub">Add a task straight to your queue</p>
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            className="icon-close"
            onClick={onCancel}
            aria-label="Close modal"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        )}
      </div>

      <form className="composer-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="task-title">
            Task title <span className="req">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            placeholder="e.g. Deploy backend to Render"
            value={formData.title}
            onChange={handleChange}
            className={error ? "input-invalid" : ""}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "title-error" : undefined}
            maxLength={120}
            disabled={submitting}
          />
          {error && (
            <p id="title-error" className="field-err" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="task-description">
            Description <span className="opt">optional</span>
          </label>
          <textarea
            id="task-description"
            name="description"
            rows="3"
            placeholder="Context, acceptance notes, or links..."
            value={formData.description}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="form-group">
          <span className="group-label">Priority</span>
          <div className="prio-segmented" role="radiogroup" aria-label="Task priority">
            {PRIORITIES.map((level) => {
              const active = formData.priority === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`prio-seg prio-seg-${level.toLowerCase()} ${
                    active ? "active" : ""
                  }`}
                  onClick={() => setFormData((prev) => ({ ...prev, priority: level }))}
                  disabled={submitting}
                >
                  <span className="prio-seg-dot" aria-hidden="true" />
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="composer-actions">
          {onCancel && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className={`btn btn-primary ${onCancel ? "btn-flex" : "btn-block"}`}
            disabled={submitting}
          >
            {submitting ? "Creating..." : "Create Task"}
          </button>
        </div>
      </form>
    </section>
  );
});

export default TaskForm;
