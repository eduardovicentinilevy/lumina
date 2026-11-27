const express = require("express");
const { createAccountsRepository } = require("./accounts.repository");
const { createAccountsService } = require("./accounts.service");
const { createSimulatedProvider } = require("./providers/simulated");

function createAccountsRouter({ db, requireAuth, provider = createSimulatedProvider() }) {
  const service = createAccountsService({ repo: createAccountsRepository(db), provider });
  const router = express.Router();
  router.use(requireAuth);

  router.get("/", (req, res) => {
    res.json(service.list(req.user.companyId));
  });

  router.post("/", (req, res) => {
    const accountId = service.connect(req.user.companyId);
    res.status(201).json({ ok: true, accountId });
  });

  router.patch("/:id/renew", (req, res) => {
    service.renewConsent(req.user.companyId, req.params.id);
    res.json({ ok: true });
  });

  router.delete("/:id", (req, res) => {
    service.disconnect(req.user.companyId, req.params.id);
    res.json({ ok: true });
  });

  return router;
}

module.exports = {
  name: "accounts",
  basePath: "/accounts",
  description: "Agregação Patrimonial: contas e movimentações via Open Finance.",
  createRouter: createAccountsRouter,
};
