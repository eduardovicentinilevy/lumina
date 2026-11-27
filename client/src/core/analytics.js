const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export function groupPendingByWeek(invoices, now, weeks = 6) {
  const buckets = Array.from({ length: weeks }, (_, i) => ({
    key: `w${i}`,
    label: i === 0 ? "Esta sem." : `+${i} sem.`,
    grossCents: 0,
    netCents: 0,
  }));

  for (const invoice of invoices) {
    if (invoice.status !== "PENDENTE") continue;
    const diffDays = Math.floor((new Date(invoice.dueDate) - now) / DAY_MS);
    const week = Math.floor(diffDays / 7);
    if (diffDays < 0 || week >= weeks) continue;
    buckets[week].grossCents += invoice.grossAmountCents;
    buckets[week].netCents += invoice.netAmountCents;
  }
  return buckets;
}

export function fillMonthlyBuckets(rows, now, months = 6) {
  const byKey = new Map(rows.map((row) => [row.key, row]));
  return Array.from({ length: months }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      label: MONTH_LABELS[date.getMonth()],
      grossCents: byKey.get(key)?.grossCents ?? 0,
      netCents: byKey.get(key)?.netCents ?? 0,
    };
  });
}
