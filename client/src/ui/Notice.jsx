import { Icon } from "./Icon";

const TONE_ICON = { accent: "zap", negative: "alert", warning: "clock", neutral: "info" };

export function Notice({ tone = "neutral", icon, action, children }) {
  return (
    <div className={`notice notice-${tone}`}>
      <Icon name={icon ?? TONE_ICON[tone]} size={18} className="notice-icon" />
      <div className="notice-body">{children}</div>
      {action}
    </div>
  );
}
