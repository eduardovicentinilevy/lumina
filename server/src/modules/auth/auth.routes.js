const express = require("express");
const rateLimit = require("express-rate-limit");
const { parse } = require("../../core/validation");
const { createCompaniesRepository } = require("../../shared/companies.repository");
const { createAuthRepository } = require("./auth.repository");
const { createAuthService } = require("./auth.service");
const { registerSchema, loginSchema } = require("./auth.schemas");

function createAuthRouter({ db, config, session, requireAuth }) {
  const service = createAuthService({
    authRepo: createAuthRepository(db),
    companies: createCompaniesRepository(db),
  });

  // Limita tentativas por IP em login/registo para mitigar força bruta.
  const bruteForceGuard = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: config.authRateLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." },
  });

  const router = express.Router();

  router.post("/register", bruteForceGuard, (req, res) => {
    const sessionUser = service.register(parse(registerSchema, req.body));
    session.start(res, sessionUser);
    res.status(201).json({ ok: true });
  });

  router.post("/login", bruteForceGuard, (req, res) => {
    const sessionUser = service.login(parse(loginSchema, req.body));
    session.start(res, sessionUser);
    res.json({ ok: true });
  });

  router.post("/logout", (_req, res) => {
    session.end(res);
    res.json({ ok: true });
  });

  router.get("/me", requireAuth, (req, res) => {
    res.json(service.profile(req.user));
  });

  return router;
}

module.exports = { createAuthRouter };
