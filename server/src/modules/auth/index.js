const { createAuthRouter } = require("./auth.routes");

module.exports = {
  name: "auth",
  core: true,
  basePath: "/auth",
  description: "Registo de empresas, login e sessão por cookie httpOnly (JWT).",
  createRouter: createAuthRouter,
};
