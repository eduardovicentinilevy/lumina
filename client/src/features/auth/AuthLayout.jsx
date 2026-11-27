import { Link } from "react-router-dom";
import { Icon, Logo } from "../../ui";

const HIGHLIGHTS = [
  { icon: "layers", text: "Split Payment do IBS/CBS projetado antes do recebimento" },
  { icon: "bank", text: "Contas de vários bancos via Open Finance, num só saldo" },
  { icon: "gauge", text: "Score de crédito explicável, fator por fator" },
];

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand">
        <div className="auth-brand-grid" aria-hidden="true" />
        <Link to="/" className="auth-brand-logo">
          <Logo />
        </Link>
        <div className="auth-brand-body">
          <p className="eyebrow">Tesouraria inteligente</p>
          <h2>A liquidez da sua empresa, em tempo real.</h2>
          <ul>
            {HIGHLIGHTS.map((item) => (
              <li key={item.text}>
                <Icon name={item.icon} size={17} />
                {item.text}
              </li>
            ))}
          </ul>
        </div>
        <pre className="auth-terminal" aria-hidden="true">
          <code>
            <span className="subtle">$</span> curl /api/meta{"\n"}
            <span className="subtle">{"{"}</span> <span className="accent">"modules"</span>: [<span className="positive">"accounts"</span>, <span className="positive">"invoices"</span>, <span className="positive">"credit"</span>] <span className="subtle">{"}"}</span>
          </code>
        </pre>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Link to="/" className="auth-mobile-logo">
            <Logo />
          </Link>
          <h1>{title}</h1>
          <p className="muted auth-subtitle">{subtitle}</p>
          {children}
          {footer && <p className="auth-footer muted">{footer}</p>}
        </div>
      </main>
    </div>
  );
}
