function createAuthRepository(db) {
  const stmts = {
    userByEmail: db.prepare(
      "SELECT id, company_id, name, email, password_hash FROM users WHERE email = ?"
    ),
    emailExists: db.prepare("SELECT 1 FROM users WHERE email = ?").pluck(),
    cnpjExists: db.prepare("SELECT 1 FROM companies WHERE cnpj = ?").pluck(),
    insertCompany: db.prepare(
      `INSERT INTO companies (id, name, cnpj, tax_regime, sector, plan)
       VALUES (@id, @name, @cnpj, @taxRegime, @sector, @plan)`
    ),
    insertUser: db.prepare(
      `INSERT INTO users (id, company_id, name, email, password_hash, role)
       VALUES (@id, @companyId, @name, @email, @passwordHash, @role)`
    ),
    insertSubscription: db.prepare(
      `INSERT INTO subscriptions (id, company_id, plan, price_per_month_cents, current_period_end, active)
       VALUES (@id, @companyId, @plan, @priceCents, @periodEnd, 1)`
    ),
  };

  return {
    findUserByEmail(email) {
      const row = stmts.userByEmail.get(email);
      if (!row) return null;
      return {
        id: row.id,
        companyId: row.company_id,
        name: row.name,
        email: row.email,
        passwordHash: row.password_hash,
      };
    },

    emailExists: (email) => Boolean(stmts.emailExists.get(email)),
    cnpjExists: (cnpj) => Boolean(stmts.cnpjExists.get(cnpj)),

    // Empresa, utilizador e assinatura nascem juntos ou não nascem (transação atómica).
    createAccount: db.transaction(({ company, user, subscription }) => {
      stmts.insertCompany.run(company);
      stmts.insertUser.run(user);
      stmts.insertSubscription.run(subscription);
    }),
  };
}

module.exports = { createAuthRepository };
