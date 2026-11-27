const test = require("node:test");
const assert = require("node:assert/strict");
const { parse } = require("../../src/core/validation");
const { AppError } = require("../../src/core/errors");

function failure(fn) {
  try {
    fn();
  } catch (err) {
    return err;
  }
  assert.fail("era esperado um erro de validação");
}

test("remove espaços, aplica defaults e descarta campos não declarados", () => {
  const result = parse(
    { name: { type: "string", required: true }, sector: { type: "string", default: "Serviços" } },
    { name: "  Ana  ", role: "ADMIN" }
  );
  assert.deepEqual(result, { name: "Ana", sector: "Serviços" });
});

test("campo obrigatório ausente gera AppError 400 com o nome do campo", () => {
  const err = failure(() => parse({ email: { type: "string", required: true, label: "o e-mail" } }, {}));
  assert.ok(err instanceof AppError);
  assert.equal(err.status, 400);
  assert.equal(err.details.field, "email");
  assert.equal(err.message, "Informe o e-mail.");
});

test("números chegam como string do formulário e são convertidos", () => {
  assert.deepEqual(parse({ amount: { type: "number" } }, { amount: "12.5" }), { amount: 12.5 });
});

test("NaN, negativos e limites são rejeitados", () => {
  const schema = { amount: { type: "number", positive: true, max: 100 } };
  for (const amount of ["abc", -1, 0, 101, true]) {
    assert.equal(failure(() => parse(schema, { amount })).details.field, "amount");
  }
});

test("integer recusa casas decimais", () => {
  assert.equal(failure(() => parse({ days: { type: "integer" } }, { days: 1.5 })).status, 400);
});

test("boolean aceita representações comuns e recusa o resto", () => {
  const schema = { flag: { type: "boolean" } };
  assert.equal(parse(schema, { flag: "true" }).flag, true);
  assert.equal(parse(schema, { flag: 0 }).flag, false);
  assert.equal(failure(() => parse(schema, { flag: "talvez" })).status, 400);
});

test("oneOf, check e transform são aplicados nesta ordem", () => {
  const schema = {
    code: { type: "string", oneOf: ["abc", "xyz"], check: (v) => v.startsWith("a"), transform: (v) => v.toUpperCase() },
  };
  assert.equal(parse(schema, { code: "abc" }).code, "ABC");
  assert.equal(failure(() => parse(schema, { code: "xyz" })).details.field, "code");
  assert.equal(failure(() => parse(schema, { code: "zzz" })).details.field, "code");
});

test("trim: false preserva espaços (senhas)", () => {
  assert.equal(parse({ password: { type: "string", trim: false } }, { password: " a b " }).password, " a b ");
});
