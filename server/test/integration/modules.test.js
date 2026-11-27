const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestServer } = require("../support/test-server");

let api;
test.before(async () => {
  api = await startTestServer({ DISABLED_MODULES: "credit,tax" });
});
test.after(() => api.close());

test("módulos desligados somem do /meta", async () => {
  const names = (await api.get("/meta")).body.modules.map((m) => m.name);
  assert.ok(!names.includes("credit"));
  assert.ok(!names.includes("tax"));
  assert.ok(names.includes("invoices"));
});

test("rotas de módulos desligados devolvem 404", async () => {
  assert.equal((await api.get("/tax/simulate?amount=10&regime=LUCRO_REAL")).status, 404);
  assert.equal((await api.get("/credit/score")).status, 404);
});

test("os restantes módulos continuam a funcionar", async () => {
  assert.equal((await api.get("/plans")).status, 200);
  assert.equal((await api.get("/accounts")).status, 401);
});
