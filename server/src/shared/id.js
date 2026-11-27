const crypto = require("node:crypto");

function generateId(prefix) {
  const random = crypto.randomBytes(10).toString("hex");
  return prefix ? `${prefix}_${random}` : random;
}

module.exports = { generateId };
