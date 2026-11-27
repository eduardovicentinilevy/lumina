const path = require("node:path");

const DEV_JWT_SECRET = "lumina-dev-secret-nao-usar-em-producao";

function parseList(value) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

// Único ponto que lê variáveis de ambiente; o resto do código recebe `config`.
function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || "development";
  const isProduction = nodeEnv === "production";

  if (isProduction && !env.JWT_SECRET) {
    throw new Error("JWT_SECRET é obrigatório em produção.");
  }

  return Object.freeze({
    env: nodeEnv,
    isProduction,
    port: Number(env.PORT) || 4000,
    databasePath: env.DATABASE_PATH || path.join(__dirname, "..", "data", "lumina.db"),
    clientOrigin: env.CLIENT_ORIGIN || "http://localhost:5173",
    jwtSecret: env.JWT_SECRET || DEV_JWT_SECRET,
    usingDevSecret: !env.JWT_SECRET,
    sessionTtlDays: Number(env.SESSION_TTL_DAYS) || 7,
    authRateLimit: Number(env.AUTH_RATE_LIMIT) || 30,
    logLevel: env.LOG_LEVEL || (nodeEnv === "test" ? "silent" : "info"),
    disabledModules: parseList(env.DISABLED_MODULES),
  });
}

module.exports = { loadConfig };
