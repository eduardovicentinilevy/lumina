import { formatCompactCents } from "../core/format";

const DEFAULT_SERIES = [
  { key: "grossCents", label: "Bruto", tone: "muted" },
  { key: "netCents", label: "Líquido", tone: "accent" },
];

export function BarChart({ data, series = DEFAULT_SERIES, height = 168, format = formatCompactCents, label }) {
  const max = Math.max(1, ...data.flatMap((bucket) => series.map((s) => bucket[s.key] ?? 0)));

  return (
    <figure className="bar-chart" aria-label={label}>
      <div className="bar-chart-plot">
        {data.map((bucket) => (
          <div key={bucket.key} className="bar-group">
            <div className="bar-stack" style={{ height }}>
              {series.map((s) => (
                <div
                  key={s.key}
                  className={`bar bar-${s.tone}`}
                  style={{ height: `${Math.max(1.5, ((bucket[s.key] ?? 0) / max) * 100)}%` }}
                  data-tip={`${s.label}: ${format(bucket[s.key] ?? 0)}`}
                />
              ))}
            </div>
            <span className="bar-label">{bucket.label}</span>
          </div>
        ))}
      </div>
      <figcaption className="chart-legend">
        {series.map((s) => (
          <span key={s.key}>
            <i className={`swatch swatch-${s.tone}`} />
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
