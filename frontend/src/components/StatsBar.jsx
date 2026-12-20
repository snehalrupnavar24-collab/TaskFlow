const STAT_ITEMS = [
  {
    key: "total",
    label: "Total Tasks",
    accentClass: "stat-total",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 8h10M7 12h10M7 16h6" />
      </svg>
    ),
  },
  {
    key: "todo",
    label: "To Do",
    accentClass: "stat-todo",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4l2.5 2.5" />
      </svg>
    ),
  },
  {
    key: "inProgress",
    label: "In Progress",
    accentClass: "stat-progress",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
    ),
  },
  {
    key: "done",
    label: "Done",
    accentClass: "stat-done",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <path d="M22 4 12 14.01l-3-3" />
      </svg>
    ),
  },
];

function StatsBar({ stats, loading }) {
  const total = stats?.total ?? 0;
  const done = stats?.done ?? 0;
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <section className="stats-wrapper" aria-label="Task statistics">
      <div className="stats-grid">
        {STAT_ITEMS.map(({ key, label, accentClass, icon }) => (
          <div key={key} className={`stat-card ${accentClass}`}>
            <div className="stat-top">
              <div>
                <p className="stat-label">{label}</p>
                <p className="stat-value">
                  {loading ? "—" : (stats?.[key] ?? 0)}
                </p>
              </div>
              <div className="stat-icon" aria-hidden="true">
                {icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="progress-bar-card">
        <div className="progress-meta">
          <span className="progress-title">Overall Progress</span>
          <span className="progress-stats">
            {done} of {total} completed ({completionPct}%)
          </span>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={completionPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${completionPct}%` }} />
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
