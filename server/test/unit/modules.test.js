const test = require("node:test");
const assert = require("node:assert/strict");
const { MODULES, resolveModules } = require("../../src/modules");
const { loadConfig } = require("../../src/config");

test("sem DISABLED_MODULES todos os módulos ficam ativos", () => {
  assert.equal(resolveModules([]).length, MODULES.length);
});

test("módulos listados são removidos", () => {
  const names = resolveModules(["credit", "tax"]).map((m) => m.name);
  assert.ok(!names.includes("credit") && !names.includes("tax"));
  assert.ok(names.includes("invoices"));
});

test("nome desconhecido falha no arranque em vez de ser ignorado", () => {
  assert.throws(() => resolveModules(["credito"]), /desconhecidos: credito/);
});

test("módulos essenciais não podem ser desligados", () => {
  assert.throws(() => resolveModules(["auth"]), /essenciais/);
});

test("todo módulo declara nome, caminho e fábrica de rotas", () => {
  for (const mod of MODULES) {
    assert.ok(mod.name && mod.basePath.startsWith("/") && typeof mod.createRouter === "function", mod.name);
  }
});

test("config lê a lista de módulos e exige JWT_SECRET só em produção", () => {
  assert.deepEqual(loadConfig({ DISABLED_MODULES: " credit , tax ," }).disabledModules, ["credit", "tax"]);
  assert.equal(loadConfig({}).usingDevSecret, true);
  assert.throws(() => loadConfig({ NODE_ENV: "production" }), /JWT_SECRET/);
});
