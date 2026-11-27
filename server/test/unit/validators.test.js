const test = require("node:test");
const assert = require("node:assert/strict");
const { isValidEmail, isValidCNPJ, formatCNPJ } = require("../../src/domain/validators");

test("isValidEmail: aceita e-mails bem formados", () => {
  assert.equal(isValidEmail("demo@lumina.com.br"), true);
  assert.equal(isValidEmail("a.b+c@sub.dominio.com"), true);
});

test("isValidEmail: rejeita strings sem formato de e-mail", () => {
  assert.equal(isValidEmail("nao-e-email"), false);
  assert.equal(isValidEmail("falta@dominio"), false);
  assert.equal(isValidEmail(""), false);
  assert.equal(isValidEmail(undefined), false);
});

test("isValidCNPJ: aceita CNPJ com ou sem máscara quando os dígitos verificadores batem", () => {
  assert.equal(isValidCNPJ("11.222.333/0001-81"), true);
  assert.equal(isValidCNPJ("11222333000181"), true);
});

test("isValidCNPJ: rejeita dígito verificador incorreto", () => {
  assert.equal(isValidCNPJ("11.222.333/0001-82"), false);
});

test("isValidCNPJ: rejeita sequências repetidas e tamanho incorreto", () => {
  assert.equal(isValidCNPJ("11111111111111"), false);
  assert.equal(isValidCNPJ("00000000000000"), false);
  assert.equal(isValidCNPJ("123"), false);
  assert.equal(isValidCNPJ(""), false);
});

test("formatCNPJ: converge qualquer entrada para a forma canónica", () => {
  assert.equal(formatCNPJ("11222333000181"), "11.222.333/0001-81");
  assert.equal(formatCNPJ("11.222.333/0001-81"), "11.222.333/0001-81");
});
