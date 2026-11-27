const DAY_MS = 24 * 60 * 60 * 1000;

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const compactCurrency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});
const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

export const formatCents = (cents) => currency.format((cents ?? 0) / 100);
export const formatCompactCents = (cents) => compactCurrency.format((cents ?? 0) / 100);
export const formatPercent = (value, digits = 1) => `${(value ?? 0).toFixed(digits)}%`;
export const formatDate = (value) => (value ? shortDate.format(new Date(value)) : "—");

export function daysUntil(value, now) {
  return Math.ceil((new Date(value) - now) / DAY_MS);
}

export const sum = (items, pick) => items.reduce((acc, item) => acc + pick(item), 0);

export function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
