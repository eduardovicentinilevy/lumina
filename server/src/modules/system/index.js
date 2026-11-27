const express = require("express");
const { version } = require("../../../package.json");
const { listRegimes } = require("../../domain/tax");

module.exports = {
  name: "system",
  core: true,
  basePath: "/",
  description: "Saúde da API e metadados que o front-end usa para se adaptar aos módulos ativos.",

  createRouter({ config, modules }) {
    const router = express.Router();

    router.get("/health", (_req, res) => res.json({ ok: true }));

    router.get("/meta", (_req, res) => {
      res.json({
        name: "Lumina API",
        version,
        env: config.env,
        modules: modules.map(({ name, description, core }) => ({ name, description, core: Boolean(core) })),
        regimes: listRegimes(),
      });
    });

    return router;
  },
};
