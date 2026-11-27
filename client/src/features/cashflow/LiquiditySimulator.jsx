import { useState } from "react";
import { api } from "../../core/api";
import { formatCents, formatPercent } from "../../core/format";
import { useResource } from "../../core/hooks";
import { Card, Field, Input, Select } from "../../ui";
import { usePlatform } from "../platform/platform-context";

export function LiquiditySimulator({ defaultRegime }) {
  const { regimes } = usePlatform();
  const [amount, setAmount] = useState(10000);
  const [regime, setRegime] = useState(defaultRegime);
  const { data: result } = useResource(() => api.tax.simulate({ amount, regime }), [amount, regime]);

  return (
    <Card className="stack-sm">
      <div>
        <h2 className="card-title">Simulador de nota fiscal</h2>
        <p className="card-subtitle">Quanto cai líquido antes de emitir a cobrança.</p>
      </div>

      <Field label="Valor bruto (R$)" htmlFor="sim-amount">
        <Input
          id="sim-amount"
          type="number"
          min={0}
          value={amount}
          onChange={(event) => setAmount(Math.max(0, Number(event.target.value) || 0))}
        />
      </Field>
      <Field label="Regime tributário" htmlFor="sim-regime">
        <Select
          id="sim-regime"
          value={regime}
          onChange={(event) => setRegime(event.target.value)}
          options={regimes.map((r) => ({ value: r.id, label: r.label }))}
        />
      </Field>

      {result && (
        <div className="sim-breakdown">
          <div className="row-between">
            <span className="muted">IBS</span>
            <span className="mono warning">− {formatCents(result.ibsAmountCents)}</span>
          </div>
          <div className="row-between">
            <span className="muted">CBS</span>
            <span className="mono warning">− {formatCents(result.cbsAmountCents)}</span>
          </div>
          <div className="row-between sim-total">
            <span>Líquido (D+0)</span>
            <span className="mono">{formatCents(result.netAmountCents)}</span>
          </div>
          <p className="field-hint">Retenção efetiva: {formatPercent(result.effectiveRate)}</p>
        </div>
      )}
    </Card>
  );
}
