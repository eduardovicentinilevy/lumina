const test = require("node:test");
const assert = require("node:assert/strict");
const { computeCreditScore, createScoringEngine, DEFAULT_FACTORS } = require("../../src/domain/scoring/engine");

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

function exemplaryHistory() {
  return Array.from({ length: 6 }, (_, i) => {
    const month = 5 - i;
    return {
      netAmountCents: 1_000_000,
      status: "PAGA",
      recurring: true,
      issuedAt: daysAgo(month * 30 + 5),
      dueDate: daysAgo(month * 30 - 10),
      paidAt: daysAgo(month * 30 - 11),
    };
  });
}

test("sem histórico não há volume para pré-aprovar crédito", () => {
  const result = computeCreditScore([]);
  assert.equal(result.approvedAmountCents, 0);
  assert.ok(["C", "D"].includes(result.tier));
});

test("os pesos padrão somam exatamente 1000 pontos", () => {
  assert.equal(computeCreditScore([]).maxScore, 1000);
});

test("histórico exemplar gera faixa alta e oferta de crédito", () => {
  const result = computeCreditScore(exemplaryHistory());
  assert.ok(result.score >= 600, `esperava score alto, veio ${result.score}`);
  assert.ok(["A", "B"].includes(result.tier));
  assert.ok(result.approvedAmountCents > 0);
});

test("muitas falhas de cobrança zeram o fator de churn", () => {
  const invoices = Array.from({ length: 10 }, (_, i) => ({
    netAmountCents: 500_000,
    status: "FALHOU",
    recurring: false,
    issuedAt: daysAgo(i * 10),
    dueDate: daysAgo(i * 10 - 5),
    paidAt: null,
  }));
  const churn = computeCreditScore(invoices).factors.find((f) => f.id === "involuntary-churn");
  assert.equal(churn.points, 0);
  assert.equal(churn.positive, false);
});

test("cobranças pendentes futuras não contam como liquidadas", () => {
  const result = computeCreditScore([
    { netAmountCents: 100_000, status: "PENDENTE", recurring: false, issuedAt: new Date(), dueDate: daysFromNow(10), paidAt: null },
  ]);
  assert.match(result.factors.find((f) => f.id === "punctuality").detail, /0 de 0/);
});

test("motor aceita fatores próprios sem alterar o código do engine", () => {
  const alwaysHalf = { id: "custom", label: "Fator customizado", maxPoints: 40, evaluate: () => ({ ratio: 0.5, detail: "metade", positive: true }) };
  const engine = createScoringEngine({ factors: [alwaysHalf] });
  const result = engine([]);
  assert.equal(result.maxScore, 40);
  assert.equal(result.score, 20);
  assert.deepEqual(result.factors.map((f) => f.id), ["custom"]);
});

test("motor aceita pesos e faixas reconfigurados", () => {
  const reweighted = DEFAULT_FACTORS.map((f) => ({ ...f, maxPoints: f.id === "punctuality" ? 700 : f.maxPoints }));
  const strictTiers = [
    { id: "OURO", minScore: 1200, advanceRate: 0.5 },
    { id: "BASE", minScore: 0, advanceRate: 0 },
  ];
  const result = createScoringEngine({ factors: reweighted, tiers: strictTiers })(exemplaryHistory());
  assert.equal(result.maxScore, 1350);
  assert.ok(["OURO", "BASE"].includes(result.tier));
});

test("ratio fora de [0, 1] é limitado pelo motor", () => {
  const broken = { id: "x", label: "x", maxPoints: 100, evaluate: () => ({ ratio: 7, detail: "", positive: true }) };
  assert.equal(createScoringEngine({ factors: [broken] })([]).score, 100);
});
