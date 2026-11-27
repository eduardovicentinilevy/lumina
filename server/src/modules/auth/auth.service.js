const bcrypt = require("bcryptjs");
const { conflict, notFound, unauthorized } = require("../../core/errors");
const { getPlan } = require("../../domain/plans");
const { generateId } = require("../../shared/id");
const { isoInDays } = require("../../shared/dates");

const BCRYPT_ROUNDS = 10;
const TRIAL_DAYS = 14;
// Comparar contra um hash fixo quando o e-mail não existe evita revelar contas pelo tempo de resposta.
const TIMING_GUARD_HASH = bcrypt.hashSync("lumina-timing-guard", BCRYPT_ROUNDS);

function createAuthService({ authRepo, companies }) {
  return {
    register(input) {
      if (authRepo.emailExists(input.email)) throw conflict("Já existe uma conta com este e-mail.");
      if (authRepo.cnpjExists(input.cnpj)) throw conflict("Já existe uma empresa cadastrada com este CNPJ.");

      const companyId = generateId("cmp");
      const userId = generateId("usr");
      const starter = getPlan("STARTER");

      authRepo.createAccount({
        company: {
          id: companyId,
          name: input.companyName,
          cnpj: input.cnpj,
          taxRegime: input.taxRegime,
          sector: input.sector,
          plan: starter.id,
        },
        user: {
          id: userId,
          companyId,
          name: input.name,
          email: input.email,
          passwordHash: bcrypt.hashSync(input.password, BCRYPT_ROUNDS),
          role: "ADMIN",
        },
        subscription: {
          id: generateId("sub"),
          companyId,
          plan: starter.id,
          priceCents: starter.priceCents,
          periodEnd: isoInDays(TRIAL_DAYS),
        },
      });

      return { userId, companyId, email: input.email, name: input.name };
    },

    login({ email, password }) {
      const user = authRepo.findUserByEmail(email);
      const passwordMatches = bcrypt.compareSync(password, user?.passwordHash ?? TIMING_GUARD_HASH);
      if (!user || !passwordMatches) throw unauthorized("Credenciais inválidas.");
      return { userId: user.id, companyId: user.companyId, email: user.email, name: user.name };
    },

    profile(sessionUser) {
      const company = companies.findById(sessionUser.companyId);
      if (!company) throw notFound("Empresa não encontrada.");
      return { user: { name: sessionUser.name, email: sessionUser.email }, company };
    },
  };
}

module.exports = { createAuthService };
