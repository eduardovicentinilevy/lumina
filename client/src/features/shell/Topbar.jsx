import { useNavigate } from "react-router-dom";
import { useMutation } from "../../core/hooks";
import { MOD_KEY } from "../../core/keyboard";
import { useTheme } from "../../theme/context";
import { Badge, Button, Icon, Kbd } from "../../ui";
import { useAuth } from "../auth/auth-context";

const PLAN_NAMES = { STARTER: "Starter", PRO: "Pro", ENTERPRISE: "Enterprise" };

const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export function Topbar({ onOpenPalette, onOpenNav }) {
  const { session, logout } = useAuth();
  const { resolvedMode, toggleMode } = useTheme();
  const navigate = useNavigate();
  const signOut = useMutation(async () => {
    await logout();
    navigate("/");
  });

  const { user, company } = session;

  return (
    <header className="topbar">
      <Button variant="ghost" size="sm" icon="menu" className="topbar-menu" aria-label="Abrir navegação" onClick={onOpenNav} />

      <div className="topbar-company">
        <p className="company-name">{company.name}</p>
        <p className="company-meta">
          <span className="mono">{company.cnpj}</span> · Plano {PLAN_NAMES[company.plan]}
        </p>
      </div>

      <button type="button" className="command-trigger" onClick={onOpenPalette}>
        <Icon name="search" size={15} />
        <span className="command-trigger-label">Buscar ou executar comando…</span>
        <span className="row" style={{ gap: 4 }}>
          <Kbd>{MOD_KEY}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="topbar-actions">
        <span className="topbar-badge">
          <Badge tone="accent" dot>
            BaaS · Celcoin
          </Badge>
        </span>
        <Button
          variant="ghost"
          size="sm"
          icon={resolvedMode === "dark" ? "sun" : "moon"}
          aria-label={resolvedMode === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"}
          onClick={toggleMode}
        />
        <div className="user-chip" title={user.email}>
          <span className="avatar">{initials(user.name)}</span>
          <span className="user-name">{user.name.split(" ")[0]}</span>
        </div>
        <Button variant="ghost" size="sm" icon="logout" aria-label="Sair" disabled={signOut.pending} onClick={() => signOut.run()} />
      </div>
    </header>
  );
}
