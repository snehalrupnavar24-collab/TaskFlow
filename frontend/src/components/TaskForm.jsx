import { forwardRef, useState } from "react";

const INITIAL_FORM = {
  title: "",
  description: "",
  priority: "Medium",
};

const PRIORITIES = ["Low", "Medium", "High"];

const TaskForm = forwardRef(function TaskForm(
  { onAddTask, heading = "New task", onCancel },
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
    <section className="form-card" aria-labelledby="task-form-heading">
      <div className="form-card-head">
        <div>
          <h2 id="task-form-heading">{heading}</h2>
          <p className="form-card-sub">Add a task with title, notes, and priority.</p>
        </div>
        {onCancel && (
          <button
            type="button"
            className="modal-x"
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
            Title <span className="req">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            placeholder="e.g. Prepare weekly review notes"
            value={formData.title}
            onChange={handleChange}
            className={error ? "is-invalid" : ""}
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
            Description <span className="opt">(optional)</span>
          </label>
          <textarea
            id="task-description"
            name="description"
            rows="3"
            placeholder="Details, checklist, or next step..."
            value={formData.description}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <span className="field-label">Priority</span>
          <div className="prio-group" role="radiogroup" aria-label="Task priority">
            {PRIORITIES.map((level) => {
              const active = formData.priority === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`prio-btn prio-btn-${level.toLowerCase()} ${
                    active ? "is-selected" : ""
                  }`}
                  onClick={() => setFormData((prev) => ({ ...prev, priority: level }))}
                  disabled={submitting}
                >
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
            {submitting ? "Adding..." : "Add task"}
          </button>
        </div>
      </form>
    </section>
  );
});

export default TaskForm;
