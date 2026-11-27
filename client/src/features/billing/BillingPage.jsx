import { useCallback, useState } from "react";
import { api } from "../../core/api";
import { formatCents, formatDate, plural, sum } from "../../core/format";
import { useMutation, useResource } from "../../core/hooks";
import { Badge, Button, DataTable, Drawer, Notice, PageHeader, PageSkeleton, Panel, Segmented, StatCard } from "../../ui";
import { INVOICE_STATUS, PAYMENT_METHOD, SETTLED_STATUSES } from "./invoice-meta";
import { NewInvoiceForm } from "./NewInvoiceForm";

const FILTERS = [
  { id: "ALL", label: "Todas" },
  { id: "PENDENTE", label: "Pendentes" },
  { id: "PAGA", label: "Pagas" },
  { id: "ATRASADA", label: "Atrasadas" },
  { id: "FALHOU", label: "Falhas" },
];

const PAGE_SIZE = 15;
const pct = (part, total) => (total > 0 ? (part / total) * 100 : 0);

export default function BillingPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { data: invoices, loading, reload } = useResource(() => api.invoices.list(), []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const onCreated = useCallback(() => {
    setDrawerOpen(false);
    reload();
  }, [reload]);

  const markPaid = useMutation((id) => api.invoices.markPaid(id), { success: "Cobrança marcada como paga.", onSuccess: reload });
  const retry = useMutation((id) => api.invoices.retry(id), { success: "Cobrança reenviada ao pagador.", onSuccess: reload });
  const remove = useMutation((id) => api.invoices.remove(id), { success: "Cobrança excluída.", onSuccess: reload });

  if (loading || !invoices) return <PageSkeleton />;

  const busy = markPaid.pending || retry.pending || remove.pending;
  const settled = invoices.filter((i) => SETTLED_STATUSES.includes(i.status));
  const paid = invoices.filter((i) => i.status === "PAGA");
  const failed = invoices.filter((i) => i.status === "FALHOU");
  const recurring = invoices.filter((i) => i.recurring);
  const successRate = pct(paid.length, settled.length);
  const churnRate = pct(failed.length, settled.length);

  const countFor = (id) => (id === "ALL" ? invoices.length : invoices.filter((i) => i.status === id).length);
  const visible = invoices
    .filter((i) => filter === "ALL" || i.status === filter)
    .sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt));

  function confirmRemove(id) {
    if (window.confirm("Excluir esta cobrança pendente? Esta ação não pode ser desfeita.")) remove.run(id);
  }

  const columns = [
    {
      key: "customer",
      header: "Cliente",
      render: (inv) => (
        <>
          <p className="cell-title">{inv.customerName}</p>
          {inv.recurring && <p className="cell-sub">Assinatura recorrente</p>}
        </>
      ),
    },
    { key: "method", header: "Método", nowrap: true, render: (inv) => <span className="muted">{PAYMENT_METHOD[inv.paymentMethod]}</span> },
    { key: "due", header: "Vencimento", nowrap: true, render: (inv) => <span className="muted">{formatDate(inv.dueDate)}</span> },
    { key: "net", header: "Líquido", align: "right", render: (inv) => <span className="mono cell-title">{formatCents(inv.netAmountCents)}</span> },
    {
      key: "status",
      header: "Status",
      render: (inv) => (
        <>
          <Badge tone={INVOICE_STATUS[inv.status].tone} dot>
            {INVOICE_STATUS[inv.status].label}
          </Badge>
          {inv.failureReason && <p className="cell-sub negative">{inv.failureReason}</p>}
        </>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (inv) => (
        <span className="cell-actions">
          {inv.status === "FALHOU" && (
            <Button size="sm" variant="secondary" icon="refresh" disabled={busy} onClick={() => retry.run(inv.id)}>
              Reenviar
            </Button>
          )}
          {(inv.status === "PENDENTE" || inv.status === "ATRASADA") && (
            <Button size="sm" variant="secondary" icon="check" disabled={busy} onClick={() => markPaid.run(inv.id)}>
              Marcar paga
            </Button>
          )}
          {inv.status === "PENDENTE" && (
            <Button size="sm" variant="danger" icon="trash" aria-label="Excluir cobrança" disabled={busy} onClick={() => confirmRemove(inv.id)} />
          )}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Cobrança B2B"
        title="Cobrança & Pix Automático"
        description="Mandatos de débito recorrente com liquidação D+0, reduzindo MDR e churn involuntário."
        actions={
          <Button icon="plus" onClick={() => setDrawerOpen(true)}>
            Nova cobrança
          </Button>
        }
      />

      <div className="grid-stats">
        <StatCard label="Taxa de sucesso" value={`${successRate.toFixed(0)}%`} tone={successRate >= 80 ? "positive" : "warning"} icon="check" />
        <StatCard
          label="Churn involuntário"
          value={`${churnRate.toFixed(0)}%`}
          hint="Falhas sobre o total liquidado"
          tone={churnRate > 15 ? "negative" : "neutral"}
          icon="alert"
        />
        <StatCard
          label="Receita recorrente líquida"
          value={formatCents(sum(recurring.filter((i) => i.status === "PAGA"), (i) => i.netAmountCents))}
          hint={plural(recurring.length, "assinatura Pix Automático", "assinaturas Pix Automático")}
          tone="positive"
          icon="refresh"
        />
        <StatCard label="Com falha" value={String(failed.length)} tone={failed.length > 0 ? "negative" : "neutral"} icon="receipt" />
      </div>

      {failed.length > 0 && (
        <Notice tone="negative">
          {plural(failed.length, "cobrança falhou", "cobranças falharam")} por inadimplência técnica (cartão expirado, mandato
          cancelado ou limite recusado). Reenvie para reduzir o churn involuntário.
        </Notice>
      )}

      <Panel
        title="Cobranças"
        description={`${Math.min(limit, visible.length)} de ${visible.length} exibidas`}
        action={
          <Segmented
            label="Filtrar por status"
            options={FILTERS.map((f) => ({ id: f.id, label: `${f.label} ${countFor(f.id)}` }))}
            value={filter}
            onChange={(id) => {
              setFilter(id);
              setLimit(PAGE_SIZE);
            }}
          />
        }
        flush
      >
        <DataTable columns={columns} rows={visible.slice(0, limit)} empty="Nenhuma cobrança com este status." />
        {visible.length > limit && (
          <div className="table-more">
            <Button variant="ghost" size="sm" icon="plus" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
              Mostrar mais · {visible.length - limit} restantes
            </Button>
          </div>
        )}
      </Panel>

      <Drawer open={drawerOpen} onClose={closeDrawer} title="Nova cobrança">
        <NewInvoiceForm onCreated={onCreated} />
      </Drawer>
    </>
  );
}
