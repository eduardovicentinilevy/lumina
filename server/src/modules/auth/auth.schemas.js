const { REGIME_IDS } = require("../../domain/tax");
const { isValidCNPJ, isValidEmail, formatCNPJ } = require("../../domain/validators");

const toLower = (value) => value.toLowerCase();

const email = {
  type: "string",
  required: true,
  label: "o e-mail",
  maxLength: 254,
  check: isValidEmail,
  transform: toLower,
  message: "E-mail inválido.",
};

const registerSchema = {
  companyName: { type: "string", required: true, label: "a razão social", maxLength: 160 },
  cnpj: {
    type: "string",
    required: true,
    label: "o CNPJ",
    check: isValidCNPJ,
    transform: formatCNPJ,
    message: "CNPJ inválido — confira os dígitos verificadores.",
  },
  taxRegime: { type: "string", required: true, label: "o regime tributário", oneOf: REGIME_IDS, message: "Regime tributário inválido." },
  sector: { type: "string", default: "Serviços", maxLength: 80 },
  name: { type: "string", required: true, label: "o seu nome", maxLength: 120 },
  email,
  password: {
    type: "string",
    required: true,
    trim: false,
    label: "uma senha",
    minLength: 8,
    maxLength: 72,
    message: "A senha deve ter entre 8 e 72 caracteres.",
  },
};

const loginSchema = {
  email: { ...email, requiredMessage: "Informe e-mail e senha." },
  password: { type: "string", required: true, trim: false, requiredMessage: "Informe e-mail e senha." },
};

module.exports = { registerSchema, loginSchema };
