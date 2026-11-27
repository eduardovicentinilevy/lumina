import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { featurePath } from "../../config/features";
import { useTheme } from "../../theme/context";
import { ACCENT_PRESETS, THEME_MODES } from "../../theme/presets";
import { Icon, Kbd } from "../../ui";
import { useAuth } from "../auth/auth-context";
import { useEnabledFeatures } from "../platform/platform-context";

const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function useCommands() {
  const navigate = useNavigate();
  const features = useEnabledFeatures();
  const theme = useTheme();
  const { logout } = useAuth();
  const compact = theme.prefs.density === "compact";

  return useMemo(
    () => [
      ...features.map((feature) => ({
        id: `nav-${feature.id}`,
        group: "Ir para",
        label: feature.label,
        hint: feature.description,
        icon: feature.icon,
        keywords: feature.keywords,
        run: () => navigate(featurePath(feature)),
      })),
      ...THEME_MODES.map((mode) => ({
        id: `mode-${mode.id}`,
        group: "Aparência",
        label: `Tema ${mode.label.toLowerCase()}`,
        icon: mode.icon,
        keywords: ["tema", "modo", "dark", "light"],
        run: () => theme.setMode(mode.id),
      })),
      ...ACCENT_PRESETS.map((preset) => ({
        id: `accent-${preset.id}`,
        group: "Aparência",
        label: `Cor de destaque: ${preset.label}`,
        swatch: `hsl(${preset.hue} ${preset.saturation}% 58%)`,
        keywords: ["cor", "destaque", "accent", "paleta"],
        run: () => theme.setAccent(preset.id),
      })),
      {
        id: "density",
        group: "Aparência",
        label: compact ? "Densidade confortável" : "Densidade compacta",
        icon: "layers",
        keywords: ["densidade", "compacto", "espaçamento"],
        run: () => theme.setDensity(compact ? "comfortable" : "compact"),
      },
      {
        id: "logout",
        group: "Sessão",
        label: "Sair da conta",
        icon: "logout",
        keywords: ["logout", "sair", "encerrar"],
        run: async () => {
          await logout();
          navigate("/");
        },
      },
    ],
    [features, navigate, theme, logout, compact]
  );
}

function PaletteDialog({ onClose }) {
  const commands = useCommands();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    const matches = q
      ? commands.filter((c) => normalize([c.label, c.hint ?? "", ...(c.keywords ?? [])].join(" ")).includes(q))
      : commands;
    return matches.map((command, index) => ({ ...command, index }));
  }, [commands, query]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const command of results) map.set(command.group, [...(map.get(command.group) ?? []), command]);
    return Array.from(map);
  }, [results]);

  const activeIndex = Math.min(active, Math.max(0, results.length - 1));

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function execute(command) {
    onClose();
    command.run();
  }

  function onKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((activeIndex + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((activeIndex - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      execute(results[activeIndex]);
    }
  }

  return (
    <div className="palette-root" onKeyDown={onKeyDown}>
      <div className="palette-backdrop" onClick={onClose} />
      <div className="palette" role="dialog" aria-modal="true" aria-label="Paleta de comandos">
        <div className="palette-search">
          <Icon name="search" size={17} />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[activeIndex] ? `cmd-${results[activeIndex].id}` : undefined}
            value={query}
            placeholder="Buscar páginas, temas e ações…"
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
          />
          <Kbd>Esc</Kbd>
        </div>

        <div className="palette-list" id="palette-list" role="listbox" ref={listRef}>
          {results.length === 0 && <p className="palette-empty">Nenhum comando encontrado para “{query}”.</p>}
          {groups.map(([group, items]) => (
            <div key={group} className="palette-group">
              <p className="palette-group-label">{group}</p>
              {items.map((command) => (
                <button
                  key={command.id}
                  id={`cmd-${command.id}`}
                  type="button"
                  role="option"
                  aria-selected={command.index === activeIndex}
                  className="palette-item"
                  onMouseMove={() => setActive(command.index)}
                  onClick={() => execute(command)}
                >
                  {command.swatch ? (
                    <span className="palette-swatch" style={{ background: command.swatch }} />
                  ) : (
                    <Icon name={command.icon} size={16} />
                  )}
                  <span className="palette-label">{command.label}</span>
                  {command.hint && <span className="palette-hint">{command.hint}</span>}
                  <Icon name="chevronRight" size={14} className="palette-chevron" />
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="palette-footer">
          <span>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> navegar
          </span>
          <span>
            <Kbd>↵</Kbd> executar
          </span>
          <span>
            <Kbd>Esc</Kbd> fechar
          </span>
        </div>
      </div>
    </div>
  );
}

export function CommandPalette({ open, onClose }) {
  if (!open) return null;
  return createPortal(<PaletteDialog onClose={onClose} />, document.body);
}
