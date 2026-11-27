const { addDays } = require("../../../shared/dates");

const INSTITUTIONS = [
  "Banco Inter",
  "Itaú Unibanco",
  "Nubank PJ",
  "Banco do Brasil",
  "Santander PJ",
  "C6 Bank Empresas",
  "Sicoob",
  "Banco Safra",
  "Stone Conta PJ",
];

const CATEGORIES = [
  { label: "Recebimento Pix de clientes", isCredit: true },
  { label: "Fornecedores", isCredit: false },
  { label: "Tarifas bancárias", isCredit: false },
];

// Mesmo contrato que um conector real (Pluggy, Klavi) implementaria: trocar o provedor não muda o serviço.
function createSimulatedProvider({ random = Math.random } = {}) {
  return {
    name: "simulated",

    fetchNewAccount({ excludeInstitutions = [], now = new Date() } = {}) {
      const available = INSTITUTIONS.filter((name) => !excludeInstitutions.includes(name));
      const institution = available[Math.floor(random() * available.length)] ?? "Nova Instituição Financeira";

      return {
        institution,
        accountType: "Conta Corrente PJ",
        balanceCents: 50_000 + Math.round(random() * 900_000),
        transactions: Array.from({ length: 6 }, (_, i) => {
          const category = CATEGORIES[i % CATEGORIES.length];
          return {
            description: category.label,
            category: category.label,
            isCredit: category.isCredit,
            amountCents: 20_000 + Math.round(random() * 200_000),
            occurredAt: addDays(now, -i * 2).toISOString(),
          };
        }),
      };
    },
  };
}

module.exports = { createSimulatedProvider, INSTITUTIONS };
