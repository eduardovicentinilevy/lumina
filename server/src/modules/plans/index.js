const express = require("express");
const { PLANS } = require("../../domain/plans");

module.exports = {
  name: "plans",
  basePath: "/plans",
  description: "Catálogo público de planos e preços.",

  createRouter() {
    const router = express.Router();
    router.get("/", (_req, res) => res.json(PLANS));
    return router;
  },
};
