function StatsBar({ stats, loading }) {
  const total = stats?.total ?? 0;
  const todo = stats?.todo ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const done = stats?.done ?? 0;
  const highPriority = stats?.highPriority ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <section className="stats-bar" aria-label="Task counts">
      <div className="stats-row">
        <div className="stat-item">
          <span className="stat-num">{loading ? "-" : total}</span>
          <span className="stat-name">Total</span>
        </div>
        <div className="stat-item">
          <span className="stat-num">{loading ? "-" : todo}</span>
          <span className="stat-name">To Do</span>
        </div>
        <div className="stat-item">
          <span className="stat-num">{loading ? "-" : inProgress}</span>
          <span className="stat-name">In Progress</span>
        </div>
        <div className="stat-item">
          <span className="stat-num">{loading ? "-" : done}</span>
          <span className="stat-name">Done</span>
        </div>
        <div className="stat-item stat-item-right">
          <span className="stat-small">
            {highPriority} high priority &middot; {pct}% complete
          </span>
        </div>
      </div>

      <div
        className="progress-line"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Completion progress"
      >
        <div className="progress-line-fill" style={{ width: `${pct}%` }} />
      </div>
    </section>
  );
}

export default StatsBar;
