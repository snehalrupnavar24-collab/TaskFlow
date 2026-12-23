function StatsBar({ stats, loading }) {
  const total = stats?.total ?? 0;
  const todo = stats?.todo ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const done = stats?.done ?? 0;
  const highPriority = stats?.highPriority ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const cards = [
    { key: "total", label: "Total Tasks", value: total, tone: "tone-total" },
    { key: "todo", label: "To Do", value: todo, tone: "tone-todo" },
    { key: "inProgress", label: "In Progress", value: inProgress, tone: "tone-progress" },
    { key: "done", label: "Completed", value: done, tone: "tone-done" },
  ];

  return (
    <section className="stats-section" aria-label="Task overview">
      <div className="stats-grid">
        {cards.map((card) => (
          <div key={card.key} className={`stat-card ${card.tone}`}>
            <div className="stat-label-row">
              <span className="stat-indicator" aria-hidden="true" />
              <span className="stat-label">{card.label}</span>
            </div>
            <div className="stat-value tabular">{loading ? "—" : card.value}</div>
          </div>
        ))}
      </div>

      <div className="progress-card">
        <div className="progress-header">
          <div className="progress-left">
            <span className="progress-title">Overall completion</span>
            {highPriority > 0 && (
              <span className="priority-summary">
                {highPriority} high priority
              </span>
            )}
          </div>
          <span className="progress-meta tabular">
            {done} of {total} done &middot; <strong>{pct}%</strong>
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion"
        >
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
