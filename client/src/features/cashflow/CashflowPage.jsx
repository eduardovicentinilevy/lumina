import { api } from "../../core/api";
import { fillMonthlyBuckets, groupPendingByWeek } from "../../core/analytics";
import { formatCents, formatDate, formatPercent, sum } from "../../core/format";
import { useNow, useResource } from "../../core/hooks";
import { BarChart, Card, DataTable, Icon, PageHeader, PageSkeleton, Panel, StatCard } from "../../ui";
import { useAuth } from "../auth/auth-context";
import { usePlatform } from "../platform/platform-context";
import { LiquiditySimulator } from "./LiquiditySimulator";

const PENDING_COLUMNS = [
  { key: "customer", header: "Cliente", render: (inv) => <span className="cell-title">{inv.customerName}</span> },
  { key: "due", header: "Vencimento", nowrap: true, render: (inv) => <span className="muted">{formatDate(inv.dueDate)}</span> },
  { key: "gross", header: "Bruto", align: "right", render: (inv) => <span className="mono muted">{formatCents(inv.grossAmountCents)}</span> },
  {
    key: "tax",
    header: "IBS + CBS",
    align: "right",
    render: (inv) => <span className="mono warning">− {formatCents(inv.ibsAmountCents + inv.cbsAmountCents)}</span>,
  },
  { key: "net", header: "Líquido", align: "right", render: (inv) => <span className="mono">{formatCents(inv.netAmountCents)}</span> },
];

export default function CashflowPage() {
  const now = useNow();
  const { session } = useAuth();
  const { has, regimes } = usePlatform();
  const { data, loading } = useResource(() => Promise.all([api.invoices.list(), api.invoices.monthly()]), []);

  if (loading || !data) return <PageSkeleton />;
  const [invoices, monthly] = data;
  const regime = session.company.taxRegime;
  const regimeLabel = regimes.find((r) => r.id === regime)?.label ?? regime;

  const pending = invoices
    .filter((i) => i.status === "PENDENTE")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const gross = sum(pending, (i) => i.grossAmountCents);
  const net = sum(pending, (i) => i.netAmountCents);
  const tax = gross - net;

  return (
    <>
      <PageHeader
        eyebrow="Previsibilidade de liquidez"
        title="Fluxo de caixa"
        description={`Projeção de caixa livre com a segregação automática de IBS e CBS na fonte — regime ${regimeLabel}.`}
      />

      <div className="grid-stats">
        <StatCard label="Bruto pendente" value={formatCents(gross)} icon="receipt" />
        <StatCard label="Líquido projetado" value={formatCents(net)} tone="positive" icon="trendingUp" />
        <StatCard label="Retido em impostos" value={formatCents(tax)} tone="warning" icon="layers" />
        <StatCard label="Alíquota efetiva" value={formatPercent(gross > 0 ? (tax / gross) * 100 : 0)} icon="activity" />
      </div>

      <div className="grid-split">
        <div className="main stack">
          <div className="grid-cards">
            <Card>
              <h2 className="card-title">Histórico mensal</h2>
              <p className="card-subtitle">Bruto faturado vs. líquido recebido (pagas).</p>
              <div style={{ marginTop: 18 }}>
                <BarChart data={fillMonthlyBuckets(monthly, now, 6)} label="Histórico mensal" />
              </div>
            </Card>
            <Card>
              <h2 className="card-title">Radar semanal</h2>
              <p className="card-subtitle">Cobranças pendentes por semana de vencimento.</p>
              <div style={{ marginTop: 18 }}>
                <BarChart data={groupPendingByWeek(invoices, now, 6)} label="Radar semanal" />
              </div>
            </Card>
          </div>

          <Panel title="Cobranças pendentes" description={`${pending.length} a vencer, ordenadas por data.`} flush>
            <DataTable columns={PENDING_COLUMNS} rows={pending.slice(0, 12)} empty="Nenhuma cobrança pendente no momento." />
          </Panel>
        </div>

        <div className="aside stack">
          {has("tax") && <LiquiditySimulator defaultRegime={regime} />}
          <Card className="stack-sm">
            <div className="row">
              <Icon name="info" size={16} className="positive" />
              <h2 className="card-title">Como funciona</h2>
            </div>
            <p className="muted info-text">
              A plataforma pública do Split Payment identifica a liquidação em tempo real e segrega IBS e CBS na origem. A
              Lumina lê a nota fiscal eletrónica (XML) e projeta o impacto antes do recebimento — o financeiro nunca é pego de
              surpresa.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
