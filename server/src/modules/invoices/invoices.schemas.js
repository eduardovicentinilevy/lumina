const { ACTION_NAMES } = require("./invoices.service");

const STATUSES = ["PENDENTE", "PAGA", "ATRASADA", "FALHOU"];

const createInvoiceSchema = {
  customerName: {
    type: "string",
    required: true,
    maxLength: 160,
    requiredMessage: "Informe o nome do cliente.",
    message: "Nome do cliente muito longo.",
  },
  customerDocument: { type: "string", default: "N/A", maxLength: 32 },
  grossAmount: {
    type: "number",
    required: true,
    positive: true,
    max: 1e9,
    requiredMessage: "Informe um valor bruto numérico maior que zero.",
    message: "Informe um valor bruto numérico maior que zero.",
  },
  dueInDays: {
    type: "integer",
    default: 7,
    min: 1,
    max: 365,
    message: "O prazo de vencimento deve ser entre 1 e 365 dias.",
  },
  recurring: { type: "boolean", default: false },
};

const listQuerySchema = {
  status: { type: "string", oneOf: STATUSES, message: "Status inválido." },
};

const actionSchema = {
  action: { type: "string", required: true, oneOf: ACTION_NAMES, requiredMessage: "Ação inválida.", message: "Ação inválida." },
};

module.exports = { createInvoiceSchema, listQuerySchema, actionSchema, STATUSES };
