const system = require("./system");
const auth = require("./auth");
const plans = require("./plans");
const tax = require("./tax");
const accounts = require("./accounts");
const invoices = require("./invoices");
const credit = require("./credit");

// Registo único dos módulos. Um módulo novo = uma pasta com `index.js` + uma linha aqui.
const MODULES = [system, auth, plans, tax, accounts, invoices, credit];

function resolveModules(disabled = []) {
  const known = new Set(MODULES.map((mod) => mod.name));
  const unknown = disabled.filter((name) => !known.has(name));
  if (unknown.length > 0) {
    throw new Error(`DISABLED_MODULES contém módulos desconhecidos: ${unknown.join(", ")}`);
  }

  const essential = MODULES.filter((mod) => mod.core && disabled.includes(mod.name));
  if (essential.length > 0) {
    throw new Error(`Módulos essenciais não podem ser desativados: ${essential.map((m) => m.name).join(", ")}`);
  }

  return MODULES.filter((mod) => !disabled.includes(mod.name));
}

module.exports = { MODULES, resolveModules };
