import { api } from "../../core/api";
import { formatCents, formatDate } from "../../core/format";
import { useMutation, useResource } from "../../core/hooks";
import { Badge, Button, Card, DataTable, Notice, PageHeader, PageSkeleton, Panel, ScoreGauge } from "../../ui";

const TIER_TONE = { A: "positive", B: "accent", C: "warning", D: "negative" };
const OFFER_STATUS = {
  OFERTADO: { label: "Aguardando decisão", tone: "accent" },
  ACEITO: { label: "Aceita", tone: "positive" },
  RECUSADO: { label: "Recusada", tone: "neutral" },
  EXPIRADO: { label: "Expirada", tone: "negative" },
};

function FactorRow({ factor }) {
  const ratio = factor.maxPoints > 0 ? factor.points / factor.maxPoints : 0;
  return (
    <div className="factor">
      <div className="row-between">
        <span className="factor-label">{factor.label}</span>
        <span className={`mono ${factor.positive ? "positive" : "warning"}`}>
          {factor.points}
          <span className="subtle"> / {factor.maxPoints}</span>
        </span>
      </div>
      <div className="factor-track">
        <div className={`factor-fill ${factor.positive ? "is-positive" : "is-warning"}`} style={{ width: `${ratio * 100}%` }} />
      </div>
      <p className="cell-sub">{factor.detail}</p>
    </div>
  );
}

export default function CreditPage() {
  const { data, loading, reload } = useResource(() => Promise.all([api.credit.score(), api.credit.offers()]), []);

  const analyze = useMutation(() => api.credit.requestAnalysis(), {
    success: (res) => (res.created ? "Nova oferta de antecipação gerada." : "Score atualizado — sem pré-aprovação nesta faixa."),
    onSuccess: reload,
  });
  const respond = useMutation(({ id, accept }) => api.credit.respond(id, accept), {
    success: "Resposta enviada ao parceiro BaaS.",
    onSuccess: reload,
  });

  if (loading || !data) return <PageSkeleton />;
  const [score, offers] = data;
  const busy = analyze.pending || respond.pending;

  const offerColumns = [
    { key: "amount", header: "Valor", render: (o) => <span className="mono cell-title">{formatCents(o.amountCents)}</span> },
    { key: "score", header: "Score", render: (o) => <span className="mono muted">{o.scoreValue}</span> },
    { key: "partner", header: "Parceiro", render: (o) => <span className="muted">{o.baasPartner}</span> },
    { key: "created", header: "Gerada em", nowrap: true, render: (o) => <span className="muted">{formatDate(o.createdAt)}</span> },
    {
      key: "status",
      header: "Status",
      render: (o) => <Badge tone={OFFER_STATUS[o.status].tone}>{OFFER_STATUS[o.status].label}</Badge>,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (o) =>
        o.status === "OFERTADO" && (
          <span className="cell-actions">
            <Button size="sm" icon="check" disabled={busy} onClick={() => respond.run({ id: o.id, accept: true })}>
              Aceitar
            </Button>
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => respond.run({ id: o.id, accept: false })}>
              Recusar
            </Button>
          </span>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Crédito contextual"
        title="Score explicável"
        description="Calculado a partir do fluxo de caixa real via Open Finance — cada ponto tem um porquê."
        actions={
          <Button icon="refresh" disabled={busy} onClick={() => analyze.run()}>
            Solicitar nova análise
          </Button>
        }
      />

      <div className="credit-grid">
        <Card className="score-card">
          <p className="stat-label">Score atual</p>
          <ScoreGauge
            value={score.score}
            max={score.maxScore}
            caption={
              <Badge tone={TIER_TONE[score.tier] ?? "neutral"} dot>
                Faixa {score.tier}
              </Badge>
            }
          />
          <p className="muted info-text">{score.decisionReason}</p>
        </Card>

        <Panel title="Fatores explicáveis" description="Exigência de explicabilidade do PL 2338/2023 para IA de alto risco.">
          <div className="factor-list">
            {score.factors.map((factor) => (
              <FactorRow key={factor.id} factor={factor} />
            ))}
          </div>
        </Panel>
      </div>

      <Notice tone="neutral" icon="shield">
        <strong>Responsabilidade regulatória:</strong> a Lumina atua como Entidade Tomadora de BaaS. A decisão final de crédito,
        o KYC e a análise de PLD/FT cabem à Instituição Prestadora licenciada pelo Banco Central (Celcoin Instituição de
        Pagamento S.A.), nos termos da Resolução Conjunta BCB/CMN nº 16/2025.
      </Notice>

      <Panel title="Ofertas de antecipação de recebíveis" flush>
        <DataTable columns={offerColumns} rows={offers} empty="Nenhuma oferta gerada ainda. Solicite uma nova análise." />
      </Panel>
    </>
  );
}
