const { AppError } = require("./errors");

function errorHandler(logger) {
  // Express reconhece middlewares de erro pela aridade 4 — `_next` é obrigatório.
  return (err, req, res, _next) => {
    if (err instanceof AppError) {
      return res.status(err.status).json({ error: err.message, ...err.details });
    }
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "O corpo do pedido não é um JSON válido." });
    }
    if (err.expose && err.status < 500) {
      return res.status(err.status).json({ error: err.message });
    }
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ error: "Registo duplicado." });
    }

    logger.error("erro não tratado", { path: req.originalUrl, message: err.message, stack: err.stack });
    res.status(500).json({ error: "Erro interno do servidor." });
  };
}

module.exports = { errorHandler };
