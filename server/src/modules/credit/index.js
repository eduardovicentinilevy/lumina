const express = require("express");
const { parse } = require("../../core/validation");
const { createCreditRepository } = require("./credit.repository");
const { createCreditService } = require("./credit.service");

const respondSchema = {
  accept: { type: "boolean", required: true, requiredMessage: "Informe se a oferta foi aceita.", message: "Valor inválido para accept." },
};

function createCreditRouter({ db, requireAuth, scoreEngine }) {
  const service = createCreditService({ repo: createCreditRepository(db), scoreEngine });
  const router = express.Router();
  router.use(requireAuth);

  router.get("/score", (req, res) => {
    res.json(service.score(req.user.companyId));
  });

  router.get("/offers", (req, res) => {
    res.json(service.listOffers(req.user.companyId));
  });

  router.post("/offers", (req, res) => {
    const result = service.requestOffer(req.user.companyId);
    res.status(result.created ? 201 : 200).json({ ok: true, ...result });
  });

  router.patch("/offers/:id", (req, res) => {
    const { accept } = parse(respondSchema, req.body);
    service.respond(req.user.companyId, req.params.id, accept);
    res.json({ ok: true });
  });

  return router;
}

module.exports = {
  name: "credit",
  basePath: "/credit",
  description: "Crédito Contextual: score explicável e ofertas de antecipação via parceiro BaaS.",
  createRouter: createCreditRouter,
};
