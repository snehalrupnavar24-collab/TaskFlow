function StatsBar({ stats, loading }) {
  const total = stats?.total ?? 0;
  const todo = stats?.todo ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const done = stats?.done ?? 0;
  const highPriority = stats?.highPriority ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const metrics = [
    { key: "total", label: "Total", value: total, tone: "tone-total" },
    { key: "todo", label: "To Do", value: todo, tone: "tone-todo" },
    { key: "inProgress", label: "In Progress", value: inProgress, tone: "tone-progress" },
    { key: "done", label: "Completed", value: done, tone: "tone-done" },
  ];

  return (
    <section className="overview-strip" aria-label="Workspace summary">
      <div className="overview-metrics">
        {metrics.map((m) => (
          <div key={m.key} className={`ov-metric ${m.tone}`}>
            <div className="ov-metric-top">
              <span className="ov-dot" aria-hidden="true" />
              <span className="ov-label">{m.label}</span>
            </div>
            <span className="ov-value">{loading ? "—" : m.value}</span>
          </div>
        ))}
      </div>

      <div className="overview-progress">
        <div className="ring-wrap" aria-hidden="true">
          <svg className="progress-ring" viewBox="0 0 52 52">
            <circle className="ring-bg" cx="26" cy="26" r={radius} />
            <circle
              className="ring-fg"
              cx="26"
              cy="26"
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="ring-pct">{pct}%</span>
        </div>

        <div className="ring-meta">
          <span className="ring-title">Sprint Progress</span>
          <span className="ring-sub">
            {done} of {total} completed
            {highPriority > 0 && (
              <>
                {" "}
                &middot; <strong className="high-text">{highPriority} urgent</strong>
              </>
            )}
          </span>
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
