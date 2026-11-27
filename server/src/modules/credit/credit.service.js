const { notFound } = require("../../core/errors");
const { computeCreditScore } = require("../../domain/scoring/engine");
const { generateId } = require("../../shared/id");
const { isoInDays } = require("../../shared/dates");

const BAAS_PARTNER = "Celcoin Instituição de Pagamento S.A.";
const OFFER_VALIDITY_DAYS = 15;

function createCreditService({ repo, scoreEngine = computeCreditScore }) {
  return {
    score: (companyId) => scoreEngine(repo.invoicesForScoring(companyId)),

    listOffers: (companyId) => repo.listOffers(companyId),

    requestOffer(companyId) {
      const result = scoreEngine(repo.invoicesForScoring(companyId));
      if (result.approvedAmountCents <= 0) return { created: false, ...result };

      const id = generateId("cro");
      repo.replaceOpenOffer({
        id,
        companyId,
        amountCents: result.approvedAmountCents,
        scoreValue: result.score,
        factors: result.factors,
        baasPartner: BAAS_PARTNER,
        decisionReason: result.decisionReason,
        createdAt: new Date().toISOString(),
        expiresAt: isoInDays(OFFER_VALIDITY_DAYS),
      });
      return { created: true, id };
    },

    respond(companyId, id, accept) {
      const status = accept ? "ACEITO" : "RECUSADO";
      if (!repo.respond({ id, companyId, status })) throw notFound("Oferta não encontrada ou já respondida.");
    },
  };
}

module.exports = { createCreditService, BAAS_PARTNER };
