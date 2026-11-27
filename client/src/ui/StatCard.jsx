import { Icon } from "./Icon";

export function StatCard({ label, value, hint, tone = "neutral", icon }) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <div className="stat-head">
        <p className="stat-label">{label}</p>
        {icon && <Icon name={icon} size={16} className="stat-icon" />}
      </div>
      <p className="stat-value">{value}</p>
      {hint && <p className="stat-hint">{hint}</p>}
    </div>
  );
}
