const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CNPJ_WEIGHTS_12 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const CNPJ_WEIGHTS_13 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function isValidEmail(email) {
  return typeof email === "string" && EMAIL_RE.test(email.trim());
}

function onlyDigits(value) {
  return String(value ?? "").replace(/\D/g, "");
}

function cnpjCheckDigit(digits, weights) {
  const sum = weights.reduce((acc, weight, i) => acc + weight * digits[i], 0);
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

/** Algoritmo oficial dos dois dígitos verificadores (módulo 11); aceita com ou sem máscara. */
function isValidCNPJ(rawCnpj) {
  const cnpj = onlyDigits(rawCnpj);
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;

  const digits = cnpj.split("").map(Number);
  return (
    cnpjCheckDigit(digits, CNPJ_WEIGHTS_12) === digits[12] &&
    cnpjCheckDigit(digits, CNPJ_WEIGHTS_13) === digits[13]
  );
}

/** Forma canónica "00.000.000/0000-00", para que o UNIQUE do banco não seja contornado pela máscara. */
function formatCNPJ(rawCnpj) {
  return onlyDigits(rawCnpj).replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

module.exports = { isValidEmail, isValidCNPJ, formatCNPJ, onlyDigits };
