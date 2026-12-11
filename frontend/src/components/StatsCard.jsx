function StatsCard({ title, value, hint, tone }) {
  const icons = {
    "Total Packets": "01",
    "Data Captured": "02",
    "Packets / sec": "03",
    Alerts: "04",
  };

  return (
    <div className={`stats-card ${tone ? `tone-${tone}` : ""}`}>
      <div className="stats-card-top">
        <span className="stats-title">{title}</span>
        <span className="stats-icon" aria-hidden="true">{icons[title]}</span>
      </div>
      <div>
        <span className="stats-value">{value}</span>
        {hint && <span className="stats-hint">{hint}</span>}
      </div>
    </div>
  );
}

export default StatsCard;
