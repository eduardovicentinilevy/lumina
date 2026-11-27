import { MOD_KEY } from "../../core/keyboard";
import { useTheme } from "../../theme/context";
import { ACCENT_PRESETS, DENSITIES, THEME_MODES } from "../../theme/presets";
import { Badge, BarChart, Button, Card, Kbd, PageHeader, Panel, Segmented, StatCard } from "../../ui";
import { usePlatform } from "../platform/platform-context";

const PREVIEW_DATA = [
  { key: "a", label: "Jan", grossCents: 520000, netCents: 410000 },
  { key: "b", label: "Fev", grossCents: 610000, netCents: 470000 },
  { key: "c", label: "Mar", grossCents: 480000, netCents: 380000 },
  { key: "d", label: "Abr", grossCents: 720000, netCents: 560000 },
];

function AppearanceCard() {
  const theme = useTheme();
  const { prefs } = theme;

  return (
    <Card className="stack">
      <div>
        <h2 className="card-title">Aparência</h2>
        <p className="card-subtitle">As preferências ficam salvas neste navegador.</p>
      </div>

      <div className="pref-row">
        <div>
          <p className="pref-label">Tema</p>
          <p className="pref-hint">"Sistema" acompanha o modo do seu sistema operacional.</p>
        </div>
        <Segmented label="Tema" options={THEME_MODES} value={prefs.mode} onChange={theme.setMode} />
      </div>

      <div className="pref-row">
        <div>
          <p className="pref-label">Cor de destaque</p>
          <p className="pref-hint">Botões, gráficos e realces derivam de um único matiz.</p>
        </div>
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
              onClick={() => theme.setAccent(preset.id)}
            />
          ))}
        </div>
      </div>

      <div className="pref-row">
        <div>
          <p className="pref-label">
            Matiz personalizado <span className="mono subtle">{prefs.hue}°</span>
          </p>
          <p className="pref-hint">Use a cor da sua marca (white-label para escritórios parceiros).</p>
        </div>
        <input
          type="range"
          min={0}
          max={359}
          value={prefs.hue}
          aria-label="Matiz personalizado"
          className="hue-slider"
          onChange={(event) => theme.setCustomHue(Number(event.target.value))}
        />
      </div>

      <div className="pref-row">
        <div>
          <p className="pref-label">Densidade</p>
          <p className="pref-hint">Compacta mostra mais linhas por tela.</p>
        </div>
        <Segmented label="Densidade" options={DENSITIES} value={prefs.density} onChange={theme.setDensity} />
      </div>

      <div className="row-between wrap">
        <p className="pref-hint">Também dá para trocar tudo pela paleta de comandos.</p>
        <Button variant="secondary" size="sm" icon="refresh" onClick={theme.reset}>
          Restaurar padrão
        </Button>
      </div>
    </Card>
  );
}

function PreviewCard() {
  return (
    <Card className="stack">
      <div>
        <h2 className="card-title">Pré-visualização</h2>
        <p className="card-subtitle">Componentes reais, recalculados ao vivo.</p>
      </div>
      <StatCard label="Líquido projetado" value="R$ 58.681,74" hint="10 cobranças pendentes" tone="positive" icon="trendingUp" />
      <div className="row wrap">
        <Button size="sm" icon="plus">
          Primário
        </Button>
        <Button size="sm" variant="secondary">
          Secundário
        </Button>
        <Badge tone="accent" dot>
          Destaque
        </Badge>
        <Badge tone="positive">Paga</Badge>
        <Badge tone="warning">Atrasada</Badge>
      </div>
      <BarChart data={PREVIEW_DATA} height={90} label="Exemplo de gráfico" />
    </Card>
  );
}

function ModulesPanel() {
  const { meta } = usePlatform();

  return (
    <Panel title="Módulos da API" description="Lidos de GET /api/meta — o menu e as rotas se adaptam a esta lista." flush>
      {!meta ? (
        <p className="table-empty">API indisponível.</p>
      ) : (
        <ul className="module-list">
          {meta.modules.map((mod) => (
            <li key={mod.name}>
              <span className="status-dot" />
              <div>
                <p className="mono module-name">{mod.name}</p>
                <p className="module-description">{mod.description}</p>
              </div>
              <Badge tone={mod.core ? "neutral" : "accent"}>{mod.core ? "essencial" : "plugável"}</Badge>
            </li>
          ))}
        </ul>
      )}
      <div className="code-hint">
        <p className="pref-hint">Para desligar módulos, no <span className="mono">server/.env</span>:</p>
        <pre className="code-block">
          <code>DISABLED_MODULES=credit,tax</code>
        </pre>
      </div>
    </Panel>
  );
}

function ShortcutsCard() {
  return (
    <Card className="stack-sm">
      <h2 className="card-title">Atalhos</h2>
      <div className="row-between">
        <span className="muted">Paleta de comandos</span>
        <span className="row" style={{ gap: 4 }}>
          <Kbd>{MOD_KEY}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </div>
      <div className="row-between">
        <span className="muted">Fechar painéis e diálogos</span>
        <Kbd>Esc</Kbd>
      </div>
    </Card>
  );
}

export default function PreferencesPage() {
  return (
    <>
      <PageHeader eyebrow="Sistema" title="Preferências" description="Ajuste a interface ao seu jeito de trabalhar." />
      <div className="grid-split">
        <div className="main stack">
          <AppearanceCard />
          <ModulesPanel />
        </div>
        <div className="aside stack">
          <PreviewCard />
          <ShortcutsCard />
        </div>
      </div>
    </>
  );
}
