const SETTLED_STATUSES = new Set(["PAGA", "ATRASADA", "FALHOU"]);

/** Estatísticas calculadas uma única vez e partilhadas por todos os fatores do score. */
function buildScoringContext(invoices) {
  const settled = invoices.filter((i) => SETTLED_STATUSES.has(i.status));
  const paid = invoices.filter((i) => i.status === "PAGA");
  const failed = invoices.filter((i) => i.status === "FALHOU");

  const netByMonth = new Map();
  for (const invoice of paid) {
    const issued = new Date(invoice.issuedAt);
    const key = `${issued.getFullYear()}-${issued.getMonth()}`;
    netByMonth.set(key, (netByMonth.get(key) ?? 0) + invoice.netAmountCents);
  }
  const monthlyNet = Array.from(netByMonth.values());
  const totalNet = paid.reduce((acc, i) => acc + i.netAmountCents, 0);

  return {
    invoices,
    settled,
    paid,
    failed,
    monthlyNet,
    avgMonthlyNet: totalNet / Math.max(1, monthlyNet.length),
  };
}

module.exports = { buildScoringContext };
