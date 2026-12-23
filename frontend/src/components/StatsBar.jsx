function StatsBar({ stats, loading }) {
  const total = stats?.total ?? 0;
  const todo = stats?.todo ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const done = stats?.done ?? 0;
  const highPriority = stats?.highPriority ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const todoPct = total > 0 ? (todo / total) * 100 : 0;
  const progPct = total > 0 ? (inProgress / total) * 100 : 0;
  const donePct = total > 0 ? (done / total) * 100 : 0;

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const cards = [
    {
      key: "total",
      label: "Total Tasks",
      sub: "In workspace",
      value: total,
      tone: "kpi-indigo",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3.5" width="14" height="13" rx="2" />
          <path d="M6.5 7.5h7M6.5 10.5h7M6.5 13.5h4" />
        </svg>
      ),
    },
    {
      key: "todo",
      label: "To Do",
      sub: "Queued up",
      value: todo,
      tone: "kpi-slate",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="10" r="7" />
          <path d="M10 6.5V10l2.3 2" />
        </svg>
      ),
    },
    {
      key: "inProgress",
      label: "In Progress",
      sub: "Actively moving",
      value: inProgress,
      tone: "kpi-cyan",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2.5v3M10 14.5v3M2.5 10h3M14.5 10h3M4.7 4.7l2.1 2.1M13.2 13.2l2.1 2.1M4.7 15.3l2.1-2.1M13.2 6.8l2.1-2.1" />
        </svg>
      ),
    },
    {
      key: "done",
      label: "Completed",
      sub: "Shipped & done",
      value: done,
      tone: "kpi-emerald",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="10" r="7" />
          <path d="M6.8 10.2 9 12.4l4.4-4.6" />
        </svg>
      ),
    },
  ];

  return (
    <section className="analytics-block" aria-label="Workspace overview">
      <div className="kpi-grid">
        {cards.map((card) => (
          <div key={card.key} className={`kpi-card ${card.tone}`}>
            <div className="kpi-top">
              <div className="kpi-copy">
                <span className="kpi-label">{card.label}</span>
                <span className="kpi-value">{loading ? "—" : card.value}</span>
              </div>
              <span className="kpi-icon" aria-hidden="true">
                {card.icon}
              </span>
            </div>
            <span className="kpi-sub">{card.sub}</span>
          </div>
        ))}
      </div>

      <div className="velocity-card">
        <div className="velocity-ring-block">
          <div className="ring-wrap" aria-hidden="true">
            <svg className="progress-ring" viewBox="0 0 60 60">
              <defs>
                <linearGradient id="tfRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="50%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <circle className="ring-bg" cx="30" cy="30" r={radius} />
              <circle
                className="ring-fg"
                cx="30"
                cy="30"
                r={radius}
                stroke="url(#tfRingGrad)"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="ring-pct">{pct}%</span>
          </div>
          <div className="velocity-text">
            <span className="velocity-title">Sprint Completion</span>
            <span className="velocity-sub">
              {done} of {total} tasks closed
              {highPriority > 0 && (
                <span className="urgent-inline"> &middot; {highPriority} urgent</span>
              )}
            </span>
          </div>
        </div>

        <div className="dist-block">
          <div className="dist-labels">
            <span>Status distribution</span>
            <div className="dist-legend">
              <span><i className="leg-dot leg-todo" />{todo} To Do</span>
              <span><i className="leg-dot leg-prog" />{inProgress} Active</span>
              <span><i className="leg-dot leg-done" />{done} Done</span>
            </div>
          </div>
          <div className="dist-track" aria-hidden="true">
            <div className="dist-seg seg-done" style={{ width: `${donePct}%` }} />
            <div className="dist-seg seg-prog" style={{ width: `${progPct}%` }} />
            <div className="dist-seg seg-todo" style={{ width: `${todoPct}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
