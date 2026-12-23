function StatsBar({ stats, loading }) {
  const total = stats?.total ?? 0;
  const todo = stats?.todo ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const done = stats?.done ?? 0;
  const highPriority = stats?.highPriority ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <section className="summary-bar" aria-label="Task summary">
      <div className="summary-items">
        <div className="summary-cell">
          <span className="summary-label">Total</span>
          <span className="summary-count">{loading ? "-" : total}</span>
        </div>
        <div className="summary-divider" aria-hidden="true" />
        <div className="summary-cell">
          <span className="summary-label">To Do</span>
          <span className="summary-count">{loading ? "-" : todo}</span>
        </div>
        <div className="summary-divider" aria-hidden="true" />
        <div className="summary-cell">
          <span className="summary-label">In Progress</span>
          <span className="summary-count">{loading ? "-" : inProgress}</span>
        </div>
        <div className="summary-divider" aria-hidden="true" />
        <div className="summary-cell">
          <span className="summary-label">Done</span>
          <span className="summary-count">{loading ? "-" : done}</span>
        </div>
      </div>

      <div className="summary-right">
        {highPriority > 0 && (
          <span className="high-note">{highPriority} high priority</span>
        )}
        <div className="completion-wrap">
          <span className="completion-text">{pct}% done</span>
          <div
            className="completion-track"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Completion percentage"
          >
            <div className="completion-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
