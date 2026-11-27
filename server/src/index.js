require("dotenv/config");
const { bootstrap } = require("./bootstrap");
const { createApp } = require("./app");

const { config, logger, db } = bootstrap();
const app = createApp({ config, logger, db });

const server = app.listen(config.port, () => {
  logger.info(`Lumina API em http://localhost:${config.port}`, { modules: app.locals.modules });
});

// Cloud Run envia SIGTERM antes de parar o container: fecha conexões e o banco com calma.
function shutdown(signal) {
  logger.info(`${signal} recebido, a encerrar...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
