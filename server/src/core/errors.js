/** Erro de domínio com status HTTP — o error handler o converte em JSON. */
class AppError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.details = details;
  }
}

const badRequest = (message, details) => new AppError(400, message, details);
const unauthorized = (message = "Não autenticado.") => new AppError(401, message);
const notFound = (message = "Recurso não encontrado.") => new AppError(404, message);
const conflict = (message) => new AppError(409, message);

module.exports = { AppError, badRequest, unauthorized, notFound, conflict };
