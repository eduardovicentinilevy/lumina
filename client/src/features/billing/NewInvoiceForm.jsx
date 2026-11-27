import { useState } from "react";
import { api } from "../../core/api";
import { formatCents } from "../../core/format";
import { useMutation } from "../../core/hooks";
import { Button, Field, Input, Switch } from "../../ui";
import { useAuth } from "../auth/auth-context";
import { usePlatform } from "../platform/platform-context";

const EMPTY_FORM = { customerName: "", customerDocument: "", grossAmount: "", dueInDays: "7", recurring: false };

function previewSplit(grossCents, regime) {
  const ibs = Math.round(grossCents * regime.ibsRate);
  const cbs = Math.round(grossCents * regime.cbsRate);
  return { ibs, cbs, net: grossCents - ibs - cbs };
}

export function NewInvoiceForm({ onCreated }) {
  const { session } = useAuth();
  const { regimes } = usePlatform();
  const [form, setForm] = useState(EMPTY_FORM);
  const create = useMutation((input) => api.invoices.create(input), {
    success: "Cobrança criada com Split Payment calculado.",
    onSuccess: onCreated,
  });

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const errorFor = (field) => (create.error?.field === field ? create.error.message : undefined);

  const regime = regimes.find((r) => r.id === session.company.taxRegime);
  const grossCents = Math.round((Number(form.grossAmount) || 0) * 100);
  const preview = regime && grossCents > 0 ? previewSplit(grossCents, regime) : null;

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        create.run(form);
      }}
    >
      <Field label="Cliente" htmlFor="inv-customer" error={errorFor("customerName")}>
        <Input id="inv-customer" required value={form.customerName} onChange={update("customerName")} placeholder="Razão social do cliente" />
      </Field>
      <Field label="CNPJ do cliente (opcional)" htmlFor="inv-document" error={errorFor("customerDocument")}>
        <Input id="inv-document" value={form.customerDocument} onChange={update("customerDocument")} placeholder="00.000.000/0001-00" />
      </Field>
      <div className="field-row">
        <Field label="Valor bruto (R$)" htmlFor="inv-gross" error={errorFor("grossAmount")}>
          <Input id="inv-gross" required type="number" min={0.01} step="0.01" value={form.grossAmount} onChange={update("grossAmount")} />
        </Field>
        <Field label="Vence em (dias)" htmlFor="inv-due" error={errorFor("dueInDays")}>
          <Input id="inv-due" type="number" min={1} max={365} value={form.dueInDays} onChange={update("dueInDays")} />
        </Field>
      </div>
      <Switch
        checked={form.recurring}
        onChange={(recurring) => setForm((prev) => ({ ...prev, recurring }))}
        label="Assinatura recorrente (mandato Pix Automático)"
      />

      <div className="sim-breakdown">
        <p className="stat-label">Prévia do Split Payment · {regime?.label ?? "—"}</p>
        <div className="row-between">
          <span className="muted">IBS</span>
          <span className="mono warning">− {formatCents(preview?.ibs ?? 0)}</span>
        </div>
        <div className="row-between">
          <span className="muted">CBS</span>
          <span className="mono warning">− {formatCents(preview?.cbs ?? 0)}</span>
        </div>
        <div className="row-between sim-total">
          <span>Cai na conta (D+0)</span>
          <span className="mono">{formatCents(preview?.net ?? 0)}</span>
        </div>
      </div>

      <Button type="submit" icon="plus" block disabled={create.pending}>
        {create.pending ? "A criar..." : "Criar cobrança"}
      </Button>
    </form>
  );
}
