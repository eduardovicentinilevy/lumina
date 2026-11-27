function toCompany(row) {
  return {
    id: row.id,
    name: row.name,
    cnpj: row.cnpj,
    taxRegime: row.tax_regime,
    sector: row.sector,
    plan: row.plan,
  };
}

function createCompaniesRepository(db) {
  const byId = db.prepare("SELECT id, name, cnpj, tax_regime, sector, plan FROM companies WHERE id = ?");

  return {
    findById(id) {
      const row = byId.get(id);
      return row ? toCompany(row) : null;
    },
  };
}

module.exports = { createCompaniesRepository };
