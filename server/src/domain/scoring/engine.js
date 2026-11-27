const { buildScoringContext } = require("./context");
const { DEFAULT_FACTORS } = require("./factors");

const DEFAULT_TIERS = [
  { id: "A", minScore: 800, advanceRate: 0.35 },
  { id: "B", minScore: 600, advanceRate: 0.25 },
  { id: "C", minScore: 400, advanceRate: 0.15 },
  { id: "D", minScore: 0, advanceRate: 0 },
];

const clamp01 = (value) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));

// A Lumina (Entidade Tomadora de BaaS) só gera a pré-visualização; quem decide é a instituição licenciada.
function describeDecision(tier) {
  if (tier.advanceRate === 0) {
    return "Histórico de recebíveis ainda insuficiente ou volátil para pré-aprovação automática. A decisão final e a análise de PLD/FT cabem exclusivamente à instituição parceira licenciada.";
  }
  return `Pré-visualização de score gerada a partir do fluxo de caixa real via Open Finance. Faixa ${tier.id} sugere linha de antecipação de recebíveis de até ${tier.advanceRate * 100}% da média mensal líquida. A decisão de crédito final, incluindo KYC e PLD/FT, é de responsabilidade exclusiva da Instituição Prestadora de BaaS.`;
}

function createScoringEngine({ factors = DEFAULT_FACTORS, tiers = DEFAULT_TIERS } = {}) {
  const orderedTiers = [...tiers].sort((a, b) => b.minScore - a.minScore);
  const maxScore = factors.reduce((acc, factor) => acc + factor.maxPoints, 0);

  return function computeCreditScore(invoices) {
    const context = buildScoringContext(invoices);

    const evaluated = factors.map((factor) => {
      const { ratio, detail, positive } = factor.evaluate(context);
      return {
        id: factor.id,
        label: factor.label,
        points: Math.round(clamp01(ratio) * factor.maxPoints),
        maxPoints: factor.maxPoints,
        detail,
        positive,
      };
    });

    const score = evaluated.reduce((acc, factor) => acc + factor.points, 0);
    const tier = orderedTiers.find((t) => score >= t.minScore) ?? orderedTiers.at(-1);

    return {
      score,
      maxScore,
      tier: tier.id,
      factors: evaluated,
      approvedAmountCents: Math.round(context.avgMonthlyNet * tier.advanceRate),
      decisionReason: describeDecision(tier),
    };
  };
}

const computeCreditScore = createScoringEngine();

module.exports = { createScoringEngine, computeCreditScore, DEFAULT_TIERS, DEFAULT_FACTORS };
