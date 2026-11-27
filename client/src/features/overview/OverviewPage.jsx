import { Link } from "react-router-dom";
import { api } from "../../core/api";
import { groupPendingByWeek } from "../../core/analytics";
import { daysUntil, formatCents, formatDate, plural, sum } from "../../core/format";
import { useNow, useResource } from "../../core/hooks";
import { Badge, BarChart, Card, DataTable, Icon, Notice, PageHeader, PageSkeleton, Panel, StatCard } from "../../ui";
import { usePlatform } from "../platform/platform-context";

const RADAR_DAYS = 30;

function NoticeLink({ to, children }) {
  return (
    <Link to={to} className="notice-link">
      {children}
      <Icon name="arrowRight" size={14} />
    </Link>
  );
}

export default function OverviewPage() {
  const { has } = usePlatform();
  const now = useNow();
  const { data, loading } = useResource(
    () =>
      Promise.all([
        has("invoices") ? api.invoices.list() : [],
        has("accounts") ? api.accounts.list() : [],
        has("credit") ? api.credit.offers() : [],
      ]),
    [has]
  );

  if (loading || !data) return <PageSkeleton />;
  const [invoices, accounts, offers] = data;

  const activeAccounts = accounts.filter((a) => a.consentStatus === "ATIVO");
  const upcoming = invoices
    .filter((i) => i.status === "PENDENTE" && daysUntil(i.dueDate, now) <= RADAR_DAYS)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const overdue = invoices.filter((i) => i.status === "ATRASADA");
  const failed = invoices.filter((i) => i.status === "FALHOU");
  const expiring = accounts.filter((a) => a.consentStatus !== "REVOGADO" && daysUntil(a.consentExpires, now) <= 15);
  const openOffer = offers.find((o) => o.status === "OFERTADO");
  const atRisk = overdue.length + failed.length;

  const columns = [
    {
      key: "customer",
      header: "Cliente",
      render: (inv) => {
        const days = daysUntil(inv.dueDate, now);
        return (
          <>
            <p className="cell-title">{inv.customerName}</p>
            <p className="cell-sub">
              Vence {formatDate(inv.dueDate)} · {days <= 0 ? "hoje" : `em ${plural(days, "dia")}`}
            </p>
          </>
        );
      },
    },
    { key: "gross", header: "Bruto", align: "right", render: (inv) => <span className="mono muted">{formatCents(inv.grossAmountCents)}</span> },
    { key: "net", header: "Líquido", align: "right", render: (inv) => <span className="mono">{formatCents(inv.netAmountCents)}</span> },
    {
      key: "status",
      header: "Janela",
      align: "right",
      render: (inv) =>
        daysUntil(inv.dueDate, now) <= 3 ? <Badge tone="warning" dot>Vence em breve</Badge> : <Badge>Programada</Badge>,
    },
  ];

  return (
    <>
      <PageHeader eyebrow="Tesouraria" title="Visão geral" description="Radar de liquidez consolidado de todas as contas e cobranças." />

      <div className="grid-stats">
        {has("accounts") && (
          <StatCard
            label="Saldo consolidado"
            value={formatCents(sum(activeAccounts, (a) => a.balanceCents))}
            hint={`${plural(activeAccounts.length, "conta ativa", "contas ativas")} de ${accounts.length}`}
            icon="bank"
          />
        )}
        {has("invoices") && (
          <>
            <StatCard
              label={`Líquido a receber · ${RADAR_DAYS}d`}
              value={formatCents(sum(upcoming, (i) => i.netAmountCents))}
              hint={plural(upcoming.length, "cobrança pendente", "cobranças pendentes")}
              tone="positive"
              icon="trendingUp"
            />
            <StatCard
              label="Retido · IBS + CBS"
              value={formatCents(sum(upcoming, (i) => i.ibsAmountCents + i.cbsAmountCents))}
              hint="Segregado na fonte pelo Split Payment"
              tone="warning"
              icon="layers"
            />
            <StatCard
              label="Cobranças em risco"
              value={String(atRisk)}
              hint={`${plural(overdue.length, "atrasada")} · ${plural(failed.length, "com falha", "com falha")}`}
              tone={atRisk > 0 ? "negative" : "neutral"}
              icon="alert"
            />
          </>
        )}
      </div>

      {(openOffer || failed.length > 0 || expiring.length > 0) && (
        <div className="stack-sm">
          {openOffer && (
            <Notice tone="accent" action={<NoticeLink to="/dashboard/credito">Ver oferta</NoticeLink>}>
              <strong>Antecipação pré-aprovada: {formatCents(openOffer.amountCents)}</strong>
              <p className="notice-sub">
                Score {openOffer.scoreValue} via {openOffer.baasPartner}
              </p>
            </Notice>
          )}
          {failed.length > 0 && (
            <Notice tone="negative" action={<NoticeLink to="/dashboard/cobranca">Resolver</NoticeLink>}>
              {plural(failed.length, "cobrança falhou", "cobranças falharam")} por inadimplência técnica — risco de churn involuntário.
            </Notice>
          )}
          {expiring.length > 0 && (
            <Notice tone="warning" action={<NoticeLink to="/dashboard/contas">Renovar</NoticeLink>}>
              {plural(expiring.length, "consentimento", "consentimentos")} de Open Finance{" "}
              {expiring.length === 1 ? "precisa" : "precisam"} de renovação.
            </Notice>
          )}
        </div>
      )}

      {has("invoices") && (
        <div className="grid-split">
          <div className="main">
            <Panel
              title={`Radar de liquidez · próximos ${RADAR_DAYS} dias`}
              description="Valores já descontados do IBS/CBS retido na fonte."
              action={
                <Link to="/dashboard/fluxo-caixa" className="notice-link">
                  Fluxo de caixa <Icon name="arrowRight" size={14} />
                </Link>
              }
              flush
            >
              <DataTable columns={columns} rows={upcoming.slice(0, 8)} empty="Nenhuma cobrança pendente nos próximos 30 dias." />
            </Panel>
          </div>
          <div className="aside stack">
            <Card>
              <h2 className="card-title">Entradas por semana</h2>
              <p className="card-subtitle">Bruto faturado vs. líquido que cai na conta.</p>
              <div style={{ marginTop: 18 }}>
                <BarChart data={groupPendingByWeek(invoices, now, 5)} height={130} label="Entradas por semana" />
              </div>
            </Card>
            {has("accounts") && accounts.length > 0 && (
              <Card className="stack-sm">
                <h2 className="card-title">Contas conectadas</h2>
                {accounts.slice(0, 4).map((account) => (
                  <div key={account.id} className="row-between mini-account">
                    <span className="row">
                      <span className={`status-dot${account.consentStatus === "ATIVO" ? "" : " offline"}`} />
                      {account.institution}
                    </span>
                    <span className="mono">{formatCents(account.balanceCents)}</span>
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
      )}
    </>
  );
}
