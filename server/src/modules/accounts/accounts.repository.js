function toAccount(row) {
  return {
    id: row.id,
    institution: row.institution,
    accountType: row.account_type,
    balanceCents: row.balance_cents,
    consentStatus: row.consent_status,
    consentExpires: row.consent_expires,
    lastSyncedAt: row.last_synced_at,
    transactionCount: row.transaction_count ?? 0,
  };
}

function toTransaction(row) {
  return {
    id: row.id,
    accountId: row.bank_account_id,
    description: row.description,
    amountCents: row.amount_cents,
    isCredit: Boolean(row.is_credit),
    category: row.category,
    occurredAt: row.occurred_at,
  };
}

function createAccountsRepository(db) {
  const stmts = {
    listWithStats: db.prepare(
      `SELECT ba.*, COUNT(t.id) AS transaction_count
       FROM bank_accounts ba
       LEFT JOIN account_transactions t ON t.bank_account_id = ba.id
       WHERE ba.company_id = ?
       GROUP BY ba.id
       ORDER BY ba.balance_cents DESC`
    ),
    // Window function: as N movimentações mais recentes de cada conta numa única query.
    recentTransactions: db.prepare(
      `SELECT * FROM (
         SELECT t.*, ROW_NUMBER() OVER (PARTITION BY t.bank_account_id ORDER BY t.occurred_at DESC) AS position
         FROM account_transactions t
         JOIN bank_accounts ba ON ba.id = t.bank_account_id
         WHERE ba.company_id = ?
       )
       WHERE position <= ?
       ORDER BY occurred_at DESC`
    ),
    institutions: db.prepare("SELECT institution FROM bank_accounts WHERE company_id = ?").pluck(),
    insertAccount: db.prepare(
      `INSERT INTO bank_accounts
         (id, company_id, institution, account_type, balance_cents, consent_status, consent_expires, last_synced_at)
       VALUES (@id, @companyId, @institution, @accountType, @balanceCents, @consentStatus, @consentExpires, @lastSyncedAt)`
    ),
    insertTransaction: db.prepare(
      `INSERT INTO account_transactions (id, bank_account_id, description, amount_cents, is_credit, category, occurred_at)
       VALUES (@id, @accountId, @description, @amountCents, @isCredit, @category, @occurredAt)`
    ),
    renewConsent: db.prepare(
      `UPDATE bank_accounts
       SET consent_status = 'ATIVO', consent_expires = @consentExpires, last_synced_at = @syncedAt
       WHERE id = @id AND company_id = @companyId`
    ),
    remove: db.prepare("DELETE FROM bank_accounts WHERE id = ? AND company_id = ?"),
  };

  return {
    listWithStats: (companyId) => stmts.listWithStats.all(companyId).map(toAccount),

    recentTransactions: (companyId, perAccount) =>
      stmts.recentTransactions.all(companyId, perAccount).map(toTransaction),

    listInstitutions: (companyId) => stmts.institutions.all(companyId),

    insertWithTransactions: db.transaction((account, transactions) => {
      stmts.insertAccount.run(account);
      for (const tx of transactions) {
        stmts.insertTransaction.run({ ...tx, accountId: account.id, isCredit: tx.isCredit ? 1 : 0 });
      }
    }),

    renewConsent: ({ id, companyId, consentExpires, syncedAt }) =>
      stmts.renewConsent.run({ id, companyId, consentExpires, syncedAt }).changes > 0,

    // ON DELETE CASCADE no schema remove as movimentações junto com a conta.
    remove: (id, companyId) => stmts.remove.run(id, companyId).changes > 0,
  };
}

module.exports = { createAccountsRepository };
