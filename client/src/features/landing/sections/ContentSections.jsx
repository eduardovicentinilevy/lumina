import { Link } from "react-router-dom";
import { api } from "../../../core/api";
import { useResource } from "../../../core/hooks";
import { CHANNELS, CTA, FOOTER, MODULES, PLATFORM, PRICING, SIMULATOR, TRUST } from "../../../content/landing";
import { useTheme } from "../../../theme/context";
import { ACCENT_PRESETS } from "../../../theme/presets";
import { Button, Icon, Logo } from "../../../ui";
import { SectionHeading } from "./SectionHeading";
import { SplitPaymentSimulator } from "./SplitPaymentSimulator";

const YEAR = new Date().getFullYear();

export function SimulatorSection() {
  return (
    <section id="simulador" className="section container">
      <div className="simulator-layout">
        <div className="simulator-copy">
          <SectionHeading eyebrow={SIMULATOR.eyebrow} title={SIMULATOR.title} align="left" />
          {SIMULATOR.paragraphs.map((text) => (
            <p key={text} className="section-lead">
              {text}
            </p>
          ))}
        </div>
        <SplitPaymentSimulator />
      </div>
    </section>
  );
}

export function ModulesSection() {
  return (
    <section id="modulos" className="section container">
      <SectionHeading eyebrow={MODULES.eyebrow} title={MODULES.title} lead={MODULES.lead} />
      <div className="feature-grid feature-grid-2">
        {MODULES.items.map((item) => (
          <article key={item.title} className="feature-card">
            <div className="row-between">
              <span className="feature-icon">
                <Icon name={item.icon} size={20} />
              </span>
              <span className="mono subtle">{item.tag}</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <ul>
              {item.points.map((point) => (
                <li key={point}>
                  <Icon name="check" size={14} />
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PlatformSection() {
  const { prefs, setAccent } = useTheme();

  return (
    <section id="plataforma" className="section-band">
      <div className="section container">
        <SectionHeading eyebrow={PLATFORM.eyebrow} title={PLATFORM.title} lead={PLATFORM.lead} />
        <div className="feature-grid feature-grid-3">
          {PLATFORM.items.map((item) => (
            <article key={item.title} className="feature-card">
              <span className="feature-icon">
                <Icon name={item.icon} size={20} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        <div className="try-accent">
          <p className="muted">{PLATFORM.tryLabel}</p>
          <div className="swatches" role="radiogroup" aria-label="Cor de destaque">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={prefs.accent === preset.id}
                aria-label={preset.label}
                title={preset.label}
                className={`swatch-button${prefs.accent === preset.id ? " active" : ""}`}
                style={{ "--swatch": `hsl(${preset.hue} ${preset.saturation}% 56%)` }}
                onClick={() => setAccent(preset.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustSection() {
  return (
    <section id="confianca" className="section container">
      <SectionHeading eyebrow={TRUST.eyebrow} title={TRUST.title} lead={TRUST.lead} />
      <div className="feature-grid feature-grid-4">
        {TRUST.items.map((item) => (
          <article key={item.title} className="feature-card feature-card-compact">
            <Icon name={item.icon} size={18} className="trust-icon" />
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ChannelsSection() {
  return (
    <section className="section container">
      <SectionHeading eyebrow={CHANNELS.eyebrow} title={CHANNELS.title} />
      <div className="feature-grid feature-grid-3">
        {CHANNELS.items.map((item, i) => (
          <article key={item.title} className="feature-card">
            <span className="step mono">{String(i + 1).padStart(2, "0")}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PricingSection() {
  const { data: plans = [] } = useResource(() => api.plans.list(), []);

  return (
    <section id="precos" className="section-band">
      <div className="section container">
        <SectionHeading eyebrow={PRICING.eyebrow} title={PRICING.title} lead={PRICING.lead} />
        <div className="pricing-grid">
          {plans.map((plan) => (
            <article key={plan.id} className={`pricing-card${plan.highlighted ? " featured" : ""}`}>
              {plan.highlighted && <span className="pricing-tag mono">Mais escolhido</span>}
              <h3>{plan.name}</h3>
              <p className="muted pricing-tagline">{plan.tagline}</p>
              <p className="pricing-price mono">{plan.priceLabel}</p>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Icon name="check" size={14} />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button to="/registro" variant={plan.highlighted ? "primary" : "secondary"} block>
                {plan.priceCents ? "Começar agora" : "Falar com vendas"}
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section className="section container">
      <div className="cta">
        <div className="hero-grid" aria-hidden="true" />
        <h2>{CTA.title}</h2>
        <p>{CTA.lead}</p>
        <Button size="lg" to={CTA.action.to} iconRight="arrowRight">
          {CTA.action.label}
        </Button>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p className="muted footer-tagline">{FOOTER.tagline}</p>
          </div>
          {FOOTER.columns.map((column) => (
            <div key={column.title}>
              <h4>{column.title}</h4>
              <ul>
                {column.links?.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
                {column.items?.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p>© {YEAR} Lumina Tesouraria Inteligente · São Paulo, SP</p>
          <p className="footer-legal">{FOOTER.legal}</p>
          <Link to="/login" className="mono subtle">
            painel →
          </Link>
        </div>
      </div>
    </footer>
  );
}
