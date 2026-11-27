const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");

const { notFound } = require("./core/errors");
const { errorHandler } = require("./core/error-handler");
const { requestLogger } = require("./core/request-logger");
const { createSessionManager } = require("./modules/auth/session");
const { resolveModules } = require("./modules");

const CLIENT_DIST = path.join(__dirname, "..", "..", "client", "dist");

/** Fábrica da API: tudo o que ela usa chega por parâmetro, então testes injetam um banco em memória. */
function createApp({ config, db, logger }) {
  const modules = resolveModules(config.disabledModules);
  const session = createSessionManager(config);
  const deps = { config, db, logger, session, requireAuth: session.requireAuth, modules };

  const app = express();
  app.locals.modules = modules.map((mod) => mod.name);

  // crossOriginEmbedderPolicy desligado para não bloquear os assets do build do React.
  app.use(helmet({ crossOriginEmbedderPolicy: false }));
  app.use("/api", requestLogger(logger));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  if (!config.isProduction) {
    app.use(cors({ origin: config.clientOrigin, credentials: true }));
  }

  const api = express.Router();
  for (const mod of modules) {
    api.use(mod.basePath, mod.createRouter(deps));
  }
  api.use((_req, _res, next) => next(notFound("Rota não encontrada.")));
  app.use("/api", api);

  // Em produção o Express serve o build do React e devolve index.html para o react-router.
  if (fs.existsSync(CLIENT_DIST)) {
    app.use(express.static(CLIENT_DIST));
    app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(CLIENT_DIST, "index.html")));
  }

  app.use(errorHandler(logger));
  return app;
}

module.exports = { createApp };
