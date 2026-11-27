// Fluxo completo pela API real: registo, sessão, validação, CRUD e proteção de rotas.
const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestServer } = require("../support/test-server");

const COMPANY = {
  companyName: "Empresa Teste Ltda",
  cnpj: "11.222.333/0001-81",
  taxRegime: "SIMPLES_NACIONAL",
  sector: "Varejo",
  name: "Fulano de Tal",
  email: "fulano@teste.com",
  password: "senha1234",
};

let api;
test.before(async () => {
  api = await startTestServer();
});
test.after(() => api.close());

test("GET /health responde ok", async () => {
  const res = await api.get("/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
});

test("rota inexistente devolve 404 em JSON", async () => {
  const res = await api.get("/rota-inexistente");
  assert.equal(res.status, 404);
  assert.ok(res.body.error);
});

test("GET /meta lista os módulos ativos e os regimes tributários", async () => {
  const res = await api.get("/meta");
  assert.equal(res.status, 200);
  const names = res.body.modules.map((m) => m.name);
  assert.ok(["auth", "accounts", "invoices", "credit"].every((name) => names.includes(name)));
  assert.equal(res.body.regimes.length, 3);
});

test("rotas privadas sem sessão devolvem 401", async () => {
  const res = await api.get("/accounts");
  assert.equal(res.status, 401);
});

test("registo rejeita CNPJ com dígito verificador inválido e aponta o campo", async () => {
  const res = await api.post("/auth/register", { ...COMPANY, cnpj: "11.222.333/0001-99" });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, "cnpj");
});

test("registo rejeita senha curta", async () => {
  const res = await api.post("/auth/register", { ...COMPANY, password: "123" });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, "password");
});

test("JSON malformado devolve 400 em vez de 500", async () => {
  const res = await api.post("/auth/register", "{ isto não é json");
  assert.equal(res.status, 400);
});

test("registo cria empresa e abre a sessão", async () => {
  const res = await api.post("/auth/register", COMPANY);
  assert.equal(res.status, 201);
  assert.ok(api.hasSession(), "deveria ter recebido um cookie de sessão");
});

test("CNPJ duplicado sem máscara continua a ser detetado (409)", async () => {
  const res = await api.post("/auth/register", { ...COMPANY, cnpj: "11222333000181", email: "outro@teste.com" });
  assert.equal(res.status, 409);
});

test("GET /auth/me devolve os dados da empresa", async () => {
  const res = await api.get("/auth/me");
  assert.equal(res.status, 200);
  assert.equal(res.body.company.name, "Empresa Teste Ltda");
  assert.equal(res.body.company.plan, "STARTER");
});

test("cobrança rejeita valor bruto não numérico", async () => {
  const res = await api.post("/invoices", { customerName: "Cliente X", grossAmount: "abc" });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, "grossAmount");
});

let invoiceId;

test("cria cobrança com Split Payment calculado no servidor", async () => {
  const res = await api.post("/invoices", { customerName: "Cliente Y", grossAmount: 1000, dueInDays: 15 });
  assert.equal(res.status, 201);
  invoiceId = res.body.id;

  const list = await api.get("/invoices");
  const created = list.body.find((i) => i.id === invoiceId);
  assert.equal(created.grossAmountCents, 100_000);
  assert.ok(created.netAmountCents < created.grossAmountCents);
  assert.equal(created.ibsAmountCents + created.cbsAmountCents + created.netAmountCents, created.grossAmountCents);
  assert.equal(created.customerDocument, "N/A");
});

test("filtro por status valida o valor recebido", async () => {
  assert.equal((await api.get("/invoices?status=INEXISTENTE")).status, 400);
  const pending = await api.get("/invoices?status=PENDENTE");
  assert.ok(pending.body.every((i) => i.status === "PENDENTE"));
});

test("ação desconhecida numa cobrança devolve 400", async () => {
  const res = await api.patch(`/invoices/${invoiceId}`, { action: "apagarTudo" });
  assert.equal(res.status, 400);
});

test("marca a cobrança como paga e reflete na VIEW de métricas", async () => {
  assert.equal((await api.patch(`/invoices/${invoiceId}`, { action: "markAsPaid" })).status, 200);
  const summary = await api.get("/invoices/summary");
  assert.equal(summary.body.paidCount, 1);
});

test("não exclui cobrança já paga (409)", async () => {
  assert.equal((await api.delete(`/invoices/${invoiceId}`)).status, 409);
});

test("exclui cobrança pendente e depois devolve 404", async () => {
  const { body } = await api.post("/invoices", { customerName: "Cliente Z", grossAmount: 300 });
  assert.equal((await api.delete(`/invoices/${body.id}`)).status, 200);
  assert.equal((await api.delete(`/invoices/${body.id}`)).status, 404);
});

test("conecta conta via Open Finance, lista movimentações e desconecta", async () => {
  const connect = await api.post("/accounts");
  assert.equal(connect.status, 201);

  const listed = (await api.get("/accounts")).body.find((a) => a.id === connect.body.accountId);
  assert.equal(listed.transactionCount, 6);
  assert.equal(listed.transactions.length, 5, "só as 5 movimentações mais recentes vêm na listagem");

  assert.equal((await api.patch(`/accounts/${connect.body.accountId}/renew`)).status, 200);
  assert.equal((await api.delete(`/accounts/${connect.body.accountId}`)).status, 200);
  const after = await api.get("/accounts");
  assert.ok(!after.body.some((a) => a.id === connect.body.accountId));
});

test("score de crédito é calculado em tempo real e explica os fatores", async () => {
  const res = await api.get("/credit/score");
  assert.equal(res.status, 200);
  assert.ok(res.body.score >= 0 && res.body.score <= res.body.maxScore);
  assert.ok(["A", "B", "C", "D"].includes(res.body.tier));
  assert.ok(res.body.factors.every((f) => f.id && f.detail));
});

test("simulador público valida parâmetros", async () => {
  assert.equal((await api.get("/tax/simulate?amount=-1&regime=LUCRO_REAL")).status, 400);
  const ok = await api.get("/tax/simulate?amount=1000&regime=LUCRO_REAL");
  assert.equal(ok.body.netAmountCents + ok.body.totalTaxCents, ok.body.grossAmountCents);
});

test("login com senha errada devolve 401", async () => {
  const res = await api.post("/auth/login", { email: "fulano@teste.com", password: "senha-errada" });
  assert.equal(res.status, 401);
});

test("login aceita e-mail com maiúsculas", async () => {
  const res = await api.post("/auth/login", { email: "  FULANO@teste.com ", password: "senha1234" });
  assert.equal(res.status, 200);
});

test("logout encerra a sessão", async () => {
  assert.equal((await api.post("/auth/logout")).status, 200);
  assert.equal((await api.get("/auth/me")).status, 401);
});
