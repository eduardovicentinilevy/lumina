import { HERO } from "../../../content/landing";
import { Button } from "../../../ui";

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow hero-glow-a" aria-hidden="true" />
      <div className="hero-glow hero-glow-b" aria-hidden="true" />

      <div className="container hero-inner">
        <span className="hero-badge">
          <span className="badge-dot" />
          {HERO.badge}
        </span>
        <h1>
          {HERO.titleBefore} <span className="gradient-text">{HERO.titleHighlight}</span>
        </h1>
        <p className="hero-lead">{HERO.lead}</p>
        <div className="hero-actions">
          <Button size="lg" to={HERO.primaryCta.to} iconRight="arrowRight">
            {HERO.primaryCta.label}
          </Button>
          <Button size="lg" variant="secondary" href={HERO.secondaryCta.href} icon="activity">
            {HERO.secondaryCta.label}
          </Button>
        </div>
        <p className="hero-note mono">{HERO.note}</p>

        <div className="terminal" aria-label="Exemplo de chamada à API">
          <div className="terminal-bar">
            <span />
            <span />
            <span />
            <p className="mono">lumina — api</p>
          </div>
          <pre className="terminal-body">
            <code>
              <span className="t-prompt">$</span> {HERO.terminal.command}
              {"\n"}
              <span className="t-punct">{"{"}</span>
              {HERO.terminal.response.map(([key, value], i) => (
                <span key={key}>
                  {"\n  "}
                  <span className="t-key">"{key}"</span>
                  <span className="t-punct">: </span>
                  <span className="t-number">{value}</span>
                  {i < HERO.terminal.response.length - 1 && <span className="t-punct">,</span>}
                </span>
              ))}
              {"\n"}
              <span className="t-punct">{"}"}</span>
            </code>
          </pre>
        </div>

        <dl className="hero-stats">
          {HERO.stats.map((stat) => (
            <div key={stat.label}>
              <dd className="mono">{stat.value}</dd>
              <dt>{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
