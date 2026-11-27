export const INVOICE_STATUS = {
  PENDENTE: { label: "Pendente", tone: "neutral" },
  PAGA: { label: "Paga", tone: "positive" },
  ATRASADA: { label: "Atrasada", tone: "warning" },
  FALHOU: { label: "Falhou", tone: "negative" },
};

export const PAYMENT_METHOD = {
  PIX_AUTOMATICO: "Pix Automático",
  PIX_MANUAL: "Pix manual",
  BOLETO: "Boleto",
  CARTAO: "Cartão",
};

export const SETTLED_STATUSES = ["PAGA", "ATRASADA", "FALHOU"];
