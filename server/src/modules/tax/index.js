const express = require("express");
const { parse } = require("../../core/validation");
const { REGIME_IDS, listRegimes, simulateSplitPayment } = require("../../domain/tax");

const simulateQuery = {
  amount: { type: "number", required: true, min: 0, max: 1e9, message: "Parâmetro 'amount' inválido." },
  regime: { type: "string", required: true, oneOf: REGIME_IDS, message: "Parâmetro 'regime' inválido." },
};

module.exports = {
  name: "tax",
  basePath: "/tax",
  description: "Simulador público do Split Payment (IBS + CBS) por regime tributário.",

  createRouter() {
    const router = express.Router();

    router.get("/simulate", (req, res) => {
      const { amount, regime } = parse(simulateQuery, req.query);
      res.json(simulateSplitPayment(Math.round(amount * 100), regime));
    });

    router.get("/regimes", (_req, res) => res.json(listRegimes()));

    return router;
  },
};
