const jwt = require("jsonwebtoken");
const { unauthorized } = require("../../core/errors");
const { DAY_MS } = require("../../shared/dates");

const COOKIE_NAME = "lumina_token";

function createSessionManager({ jwtSecret, sessionTtlDays, isProduction }) {
  const cookieOptions = { httpOnly: true, secure: isProduction, sameSite: "lax", path: "/" };

  return {
    start(res, { userId, companyId, email, name }) {
      const token = jwt.sign({ userId, companyId, email, name }, jwtSecret, { expiresIn: `${sessionTtlDays}d` });
      res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: sessionTtlDays * DAY_MS });
    },

    end(res) {
      res.clearCookie(COOKIE_NAME, cookieOptions);
    },

    requireAuth(req, _res, next) {
      const token = req.cookies?.[COOKIE_NAME];
      if (!token) return next(unauthorized("Não autenticado."));
      try {
        const { userId, companyId, email, name } = jwt.verify(token, jwtSecret);
        req.user = { userId, companyId, email, name };
        next();
      } catch {
        next(unauthorized("Sessão inválida ou expirada."));
      }
    },
  };
}

module.exports = { createSessionManager, COOKIE_NAME };
