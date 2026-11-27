import { useId } from "react";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ARC = CIRCUMFERENCE * 0.75;

export function ScoreGauge({ value, max, caption }) {
  const gradientId = useId();
  const ratio = Math.min(1, Math.max(0, value / max));

  return (
    <div className="gauge">
      <svg viewBox="0 0 120 120" role="img" aria-label={`Score ${value} de ${max}`}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "var(--accent-2)" }} />
            <stop offset="100%" style={{ stopColor: "var(--accent)" }} />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={RADIUS} className="gauge-track" strokeDasharray={`${ARC} ${CIRCUMFERENCE}`} transform="rotate(135 60 60)" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          className="gauge-fill"
          stroke={`url(#${gradientId})`}
          strokeDasharray={`${ARC * ratio} ${CIRCUMFERENCE}`}
          transform="rotate(135 60 60)"
        />
      </svg>
      <div className="gauge-center">
        <span className="gauge-value">{value}</span>
        <span className="gauge-max">/ {max}</span>
        {caption}
      </div>
    </div>
  );
}
