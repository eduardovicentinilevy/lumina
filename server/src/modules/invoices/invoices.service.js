const { conflict, notFound } = require("../../core/errors");
const { simulateSplitPayment } = require("../../domain/tax");
const { generateId } = require("../../shared/id");
const { isoInDays } = require("../../shared/dates");

// Ações de atualização de status: uma ação nova é uma entrada a mais neste mapa.
const ACTIONS = {
  markAsPaid: (repo, target) => repo.markPaid({ ...target, paidAt: new Date().toISOString() }),
  retry: (repo, target) => repo.retry(target),
};

function createInvoicesService({ repo, companies }) {
  return {
    list: (companyId, filters) => repo.list(companyId, filters),
    summary: (companyId) => repo.metrics(companyId),
    monthly: (companyId) => repo.monthlyPaid(companyId),

    create(companyId, input) {
      const company = companies.findById(companyId);
      if (!company) throw notFound("Empresa não encontrada.");

      const split = simulateSplitPayment(Math.round(input.grossAmount * 100), company.taxRegime);
      const id = generateId("inv");

      repo.insert({
        id,
        companyId,
        customerName: input.customerName,
        customerDocument: input.customerDocument,
        grossAmountCents: split.grossAmountCents,
        ibsAmountCents: split.ibsAmountCents,
        cbsAmountCents: split.cbsAmountCents,
        netAmountCents: split.netAmountCents,
        status: "PENDENTE",
        paymentMethod: "PIX_AUTOMATICO",
        recurring: input.recurring,
        pixMandateActive: true,
        issuedAt: new Date().toISOString(),
        dueDate: isoInDays(input.dueInDays),
      });
      return id;
    },

    applyAction(companyId, id, action) {
      if (!ACTIONS[action](repo, { id, companyId })) throw notFound("Cobrança não encontrada.");
    },

    remove(companyId, id) {
      if (repo.removePending(id, companyId)) return;
      if (repo.exists(id, companyId)) {
        throw conflict("Só é possível excluir cobranças pendentes. Esta já foi liquidada ou processada.");
      }
      throw notFound("Cobrança não encontrada.");
    },
  };
}

module.exports = { createInvoicesService, ACTION_NAMES: Object.keys(ACTIONS) };
