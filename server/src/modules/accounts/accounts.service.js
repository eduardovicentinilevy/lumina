const { notFound } = require("../../core/errors");
const { generateId } = require("../../shared/id");
const { isoInDays } = require("../../shared/dates");

const CONSENT_DAYS = 90;
const RECENT_TRANSACTIONS = 5;

function createAccountsService({ repo, provider }) {
  return {
    list(companyId) {
      const accounts = repo.listWithStats(companyId);
      const byAccount = new Map();
      for (const tx of repo.recentTransactions(companyId, RECENT_TRANSACTIONS)) {
        const list = byAccount.get(tx.accountId) ?? [];
        list.push(tx);
        byAccount.set(tx.accountId, list);
      }
      return accounts.map((account) => ({ ...account, transactions: byAccount.get(account.id) ?? [] }));
    },

    connect(companyId) {
      const now = new Date();
      const snapshot = provider.fetchNewAccount({ excludeInstitutions: repo.listInstitutions(companyId), now });
      const accountId = generateId("acc");

      repo.insertWithTransactions(
        {
          id: accountId,
          companyId,
          institution: snapshot.institution,
          accountType: snapshot.accountType,
          balanceCents: snapshot.balanceCents,
          consentStatus: "ATIVO",
          consentExpires: isoInDays(CONSENT_DAYS, now),
          lastSyncedAt: now.toISOString(),
        },
        snapshot.transactions.map((tx) => ({ id: generateId("tx"), ...tx }))
      );
      return accountId;
    },

    renewConsent(companyId, id) {
      const renewed = repo.renewConsent({
        id,
        companyId,
        consentExpires: isoInDays(CONSENT_DAYS),
        syncedAt: new Date().toISOString(),
      });
      if (!renewed) throw notFound("Conta não encontrada.");
    },

    disconnect(companyId, id) {
      if (!repo.remove(id, companyId)) throw notFound("Conta não encontrada.");
    },
  };
}

module.exports = { createAccountsService };
