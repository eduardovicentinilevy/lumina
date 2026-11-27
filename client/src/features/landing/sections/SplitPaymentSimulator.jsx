import { useState } from "react";
import { api, buildUrl } from "../../../core/api";
import { formatCents, formatPercent } from "../../../core/format";
import { useResource } from "../../../core/hooks";
import { Segmented } from "../../../ui";
import { usePlatform } from "../../platform/platform-context";

const VIEWS = [
  { id: "visual", label: "Visual" },
  { id: "json", label: "JSON" },
];

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

function JsonView({ query, result }) {
  const entries = Object.entries(result);
  return (
    <pre className="json-view">
      <code>
        <span className="t-method">GET</span> <span className="t-url">{buildUrl("/tax/simulate", query)}</span>
        {"\n\n"}
        <span className="t-punct">{"{"}</span>
        {entries.map(([key, value], i) => (
          <span key={key}>
            {"\n  "}
            <span className="t-key">"{key}"</span>
            <span className="t-punct">: </span>
            <span className="t-number">{Number.isInteger(value) ? value : value.toFixed(4)}</span>
            {i < entries.length - 1 && <span className="t-punct">,</span>}
          </span>
        ))}
        {"\n"}
        <span className="t-punct">{"}"}</span>
      </code>
    </pre>
  );
}

export function SplitPaymentSimulator() {
  const { regimes } = usePlatform();
  const [amount, setAmount] = useState(50000);
  const [regime, setRegime] = useState("LUCRO_PRESUMIDO");
  const [view, setView] = useState("visual");
  const query = { amount, regime };
  const { data: result } = useResource(() => api.tax.simulate({ amount, regime }), [amount, regime]);

  return (
    <div className="simulator">
      <div className="simulator-controls">
        <label className="field-label-strong" htmlFor="simulator-amount">
          Valor bruto da fatura
        </label>
        <p className="simulator-amount mono">{brl.format(amount)}</p>
        <input
          id="simulator-amount"
          type="range"
          min={1000}
          max={200000}
          step={500}
          value={amount}
          onChange={(event) => setAmount(Number(event.target.value))}
          className="range"
        />
        <p className="field-label-strong" style={{ marginTop: 22 }}>
          Regime tributário
        </p>
        <Segmented label="Regime tributário" options={regimes.map((r) => ({ id: r.id, label: r.label }))} value={regime} onChange={setRegime} />
      </div>

      <div className="simulator-result">
        <div className="row-between">
          <p className="stat-label">Liquidação com Split Payment</p>
          <Segmented label="Formato" options={VIEWS} value={view} onChange={setView} />
        </div>

        {result && view === "json" && <JsonView query={query} result={result} />}
        {result && view === "visual" && (
          <div className="split-breakdown">
            <div className="split-row">
              <span>Valor bruto faturado</span>
              <span className="mono">{formatCents(result.grossAmountCents)}</span>
            </div>
            <div className="split-row warning">
              <span>IBS segregado na fonte</span>
              <span className="mono">− {formatCents(result.ibsAmountCents)}</span>
            </div>
            <div className="split-row warning">
              <span>CBS segregada na fonte</span>
              <span className="mono">− {formatCents(result.cbsAmountCents)}</span>
            </div>
            <div className="split-bar" aria-hidden="true">
              <span className="split-bar-net" style={{ width: `${100 - result.effectiveRate}%` }} />
              <span className="split-bar-tax" style={{ width: `${result.effectiveRate}%` }} />
            </div>
            <div className="split-row split-total">
              <span>Cai na sua conta (D+0)</span>
              <span className="mono">{formatCents(result.netAmountCents)}</span>
            </div>
            <p className="field-hint">
              Retenção efetiva simulada de {formatPercent(result.effectiveRate)}. Alíquotas ilustrativas — dependem de
              regulamentação complementar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
