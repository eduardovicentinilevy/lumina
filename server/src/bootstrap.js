const { loadConfig } = require("./config");
const { createLogger } = require("./core/logger");
const { openDatabase } = require("./db/connection");
const { migrate } = require("./db/migrator");

/** Monta config + logger + banco migrado; usado pelo servidor, pelos scripts e pelos testes. */
function bootstrap(env = process.env) {
  const config = loadConfig(env);
  const logger = createLogger({ level: config.logLevel, json: config.isProduction });
  const db = openDatabase(config.databasePath);

  const applied = migrate(db);
  if (applied.length > 0) logger.info("migrações aplicadas", { applied });
  if (config.usingDevSecret) logger.warn("JWT_SECRET ausente — a usar segredo de desenvolvimento.");

  return { config, logger, db };
}

module.exports = { bootstrap };
