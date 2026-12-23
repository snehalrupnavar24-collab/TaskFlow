function StatsBar({ stats, loading }) {
  const total = stats?.total ?? 0;
  const todo = stats?.todo ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const done = stats?.done ?? 0;
  const highPriority = stats?.highPriority ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const items = [
    { key: "total", label: "Total tasks", value: total },
    { key: "todo", label: "To Do", value: todo },
    { key: "inProgress", label: "In Progress", value: inProgress },
    { key: "done", label: "Done", value: done },
  ];

  return (
    <section className="stats-strip" aria-label="Task statistics">
      <div className="stats-cells">
        {items.map((item) => (
          <div key={item.key} className="stats-cell">
            <span className="stats-label">{item.label}</span>
            <span className="stats-number">{loading ? "—" : item.value}</span>
          </div>
        ))}
      </div>

      <div className="stats-progress">
        <div className="stats-progress-top">
          <span className="stats-progress-label">
            Progress{" "}
            {highPriority > 0 && (
              <span className="high-pill">{highPriority} High priority</span>
            )}
          </span>
          <span className="stats-progress-pct">{pct}%</span>
        </div>
        <div
          className="stats-bar-track"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion"
        >
          <div className="stats-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
