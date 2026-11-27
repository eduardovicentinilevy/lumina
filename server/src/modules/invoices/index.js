const express = require("express");
const { parse } = require("../../core/validation");
const { createCompaniesRepository } = require("../../shared/companies.repository");
const { createInvoicesRepository } = require("./invoices.repository");
const { createInvoicesService } = require("./invoices.service");
const { createInvoiceSchema, listQuerySchema, actionSchema } = require("./invoices.schemas");

function createInvoicesRouter({ db, requireAuth }) {
  const service = createInvoicesService({
    repo: createInvoicesRepository(db),
    companies: createCompaniesRepository(db),
  });
  const router = express.Router();
  router.use(requireAuth);

  router.get("/", (req, res) => {
    res.json(service.list(req.user.companyId, parse(listQuerySchema, req.query)));
  });

  router.get("/summary", (req, res) => {
    res.json(service.summary(req.user.companyId));
  });

  router.get("/monthly", (req, res) => {
    res.json(service.monthly(req.user.companyId));
  });

  router.post("/", (req, res) => {
    const id = service.create(req.user.companyId, parse(createInvoiceSchema, req.body));
    res.status(201).json({ ok: true, id });
  });

  router.patch("/:id", (req, res) => {
    const { action } = parse(actionSchema, req.body);
    service.applyAction(req.user.companyId, req.params.id, action);
    res.json({ ok: true });
  });

  router.delete("/:id", (req, res) => {
    service.remove(req.user.companyId, req.params.id);
    res.json({ ok: true });
  });

  return router;
}

module.exports = {
  name: "invoices",
  basePath: "/invoices",
  description: "Cobrança B2B com Split Payment calculado e métricas agregadas em SQL.",
  createRouter: createInvoicesRouter,
};
