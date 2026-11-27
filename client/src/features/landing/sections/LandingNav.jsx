import { Link } from "react-router-dom";
import { NAV_LINKS } from "../../../content/landing";
import { useTheme } from "../../../theme/context";
import { Button, Logo } from "../../../ui";

export function LandingNav() {
  const { resolvedMode, toggleMode } = useTheme();

  return (
    <header className="landing-nav">
      <div className="container landing-nav-inner">
        <Link to="/" aria-label="Lumina — início">
          <Logo />
        </Link>
        <nav className="landing-nav-links" aria-label="Secções">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="row">
          <Button
            variant="ghost"
            size="sm"
            icon={resolvedMode === "dark" ? "sun" : "moon"}
            aria-label={resolvedMode === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"}
            onClick={toggleMode}
          />
          <Button variant="ghost" size="sm" to="/login">
            Entrar
          </Button>
          <Button size="sm" to="/registro">
            Começar grátis
          </Button>
        </div>
      </div>
    </header>
  );
}
