// Alíquotas ilustrativas (dependem de regulamentação complementar); servem só para simular caixa.
const REGIMES = {
  SIMPLES_NACIONAL: { label: "Simples Nacional", rates: { ibs: 0.052, cbs: 0.021 } },
  LUCRO_PRESUMIDO: { label: "Lucro Presumido", rates: { ibs: 0.177, cbs: 0.088 } },
  LUCRO_REAL: { label: "Lucro Real", rates: { ibs: 0.177, cbs: 0.088 } },
};

const REGIME_IDS = Object.keys(REGIMES);

function listRegimes() {
  return REGIME_IDS.map((id) => ({
    id,
    label: REGIMES[id].label,
    ibsRate: REGIMES[id].rates.ibs,
    cbsRate: REGIMES[id].rates.cbs,
  }));
}

function simulateSplitPayment(grossAmountCents, regimeId) {
  const { rates } = REGIMES[regimeId] ?? REGIMES.SIMPLES_NACIONAL;
  const ibsAmountCents = Math.round(grossAmountCents * rates.ibs);
  const cbsAmountCents = Math.round(grossAmountCents * rates.cbs);
  const totalTaxCents = ibsAmountCents + cbsAmountCents;

  return {
    grossAmountCents,
    ibsAmountCents,
    cbsAmountCents,
    totalTaxCents,
    netAmountCents: grossAmountCents - totalTaxCents,
    effectiveRate: grossAmountCents > 0 ? (totalTaxCents / grossAmountCents) * 100 : 0,
  };
}

module.exports = { REGIMES, REGIME_IDS, listRegimes, simulateSplitPayment };
