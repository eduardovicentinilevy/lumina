const DAY_MS = 24 * 60 * 60 * 1000;

function addDays(date, days) {
  return new Date(new Date(date).getTime() + days * DAY_MS);
}

function isoInDays(days, from = new Date()) {
  return addDays(from, days).toISOString();
}

module.exports = { DAY_MS, addDays, isoInDays };
