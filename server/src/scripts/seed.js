require("dotenv/config");
const bcrypt = require("bcryptjs");
const { bootstrap } = require("../bootstrap");
const { getPlan } = require("../domain/plans");
const { simulateSplitPayment } = require("../domain/tax");
const { computeCreditScore } = require("../domain/scoring/engine");
const { generateId } = require("../shared/id");
const { addDays } = require("../shared/dates");
const { createAuthRepository } = require("../modules/auth/auth.repository");
const { createAccountsRepository } = require("../modules/accounts/accounts.repository");
const { createInvoicesRepository } = require("../modules/invoices/invoices.repository");
const { createCreditRepository } = require("../modules/credit/credit.repository");
const { BAAS_PARTNER } = require("../modules/credit/credit.service");

const DEMO = {
  company: { name: "Padaria Alvorada Ltda", cnpj: "12.345.678/0001-95", sector: "Alimentação & Panificação" },
  user: { name: "Marina Souza", email: "demo@lumina.com.br", password: "lumina123" },
  accounts: [
    { institution: "Banco Inter", balanceCents: 4_821_530, consentStatus: "ATIVO", consentInDays: 47 },
    { institution: "Itaú Unibanco", balanceCents: 1_204_870, consentStatus: "ATIVO", consentInDays: 12 },
    { institution: "Nubank PJ", balanceCents: 356_940, consentStatus: "EXPIRADO", consentInDays: -6 },
  ],
  categories: [
    { label: "Fornecedores de insumos", isCredit: false },
    { label: "Folha de pagamento", isCredit: false },
    { label: "Recebimento Pix de clientes", isCredit: true },
    { label: "Aluguel do ponto comercial", isCredit: false },
    { label: "Recebimento cartão de crédito", isCredit: true },
    { label: "Energia elétrica", isCredit: false },
  ],
  customers: [
    "Distribuidora São Jorge Alimentos",
    "Mercado Bom Preço Ltda",
    "Cafeteria Grão Nobre",
    "Rede Doce Vida Confeitarias",
    "Hotel Vila Madalena",
    "Restaurante Sabor Paulista",
  ],
  failureReasons: [
    "Cartão de crédito cadastrado expirado",
    "Limite recusado pela adquirente",
    "Mandato de débito automático cancelado pelo pagador",
  ],
  manualMethods: ["PIX_MANUAL", "BOLETO", "CARTAO"],
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = (min, max) => min + Math.round(Math.random() * (max - min));
const fakeCnpj = () => `${between(10, 99)}.${between(100, 999)}.${between(100, 999)}/0001-${between(10, 99)}`;

function historicalStatus(monthOffset) {
  const roll = Math.random();
  if (monthOffset === 0) return roll < 0.55 ? "PAGA" : "PENDENTE";
  if (roll < 0.78) return "PAGA";
  if (roll < 0.92) return "ATRASADA";
  return "FALHOU";
}

function seed() {
  const { db } = bootstrap({ ...process.env, LOG_LEVEL: "warn" });
  const auth = createAuthRepository(db);
  const accounts = createAccountsRepository(db);
  const invoices = createInvoicesRepository(db);
  const credit = createCreditRepository(db);
  const now = new Date();

  console.log("A limpar a base de dados...");
  db.exec(`
    DELETE FROM credit_offers;
    DELETE FROM invoices;
    DELETE FROM account_transactions;
    DELETE FROM bank_accounts;
    DELETE FROM subscriptions;
    DELETE FROM users;
    DELETE FROM companies;
  `);

  console.log("A criar a empresa de demonstração...");
  const companyId = generateId("cmp");
  const pro = getPlan("PRO");
  auth.createAccount({
    company: { id: companyId, ...DEMO.company, taxRegime: "SIMPLES_NACIONAL", plan: pro.id },
    user: {
      id: generateId("usr"),
      companyId,
      name: DEMO.user.name,
      email: DEMO.user.email,
      passwordHash: bcrypt.hashSync(DEMO.user.password, 10),
      role: "ADMIN",
    },
    subscription: {
      id: generateId("sub"),
      companyId,
      plan: pro.id,
      priceCents: pro.priceCents,
      periodEnd: addDays(now, 21).toISOString(),
    },
  });

  console.log("A agregar contas bancárias (Open Finance)...");
  for (const account of DEMO.accounts) {
    const transactions = Array.from({ length: 24 }, (_, i) => {
      const category = DEMO.categories[i % DEMO.categories.length];
      return {
        id: generateId("tx"),
        description: category.label,
        category: category.label,
        isCredit: category.isCredit,
        amountCents: category.isCredit ? between(80_000, 400_000) : between(15_000, 195_000),
        occurredAt: addDays(now, -(i * 3) - between(0, 2)).toISOString(),
      };
    });
    accounts.insertWithTransactions(
      {
        id: generateId("acc"),
        companyId,
        institution: account.institution,
        accountType: "Conta Corrente PJ",
        balanceCents: account.balanceCents,
        consentStatus: account.consentStatus,
        consentExpires: addDays(now, account.consentInDays).toISOString(),
        lastSyncedAt: now.toISOString(),
      },
      transactions
    );
  }

  console.log("A gerar notas e cobranças B2B (com Split Payment)...");
  const insertInvoice = (fields) => {
    const split = simulateSplitPayment(fields.grossAmountCents, "SIMPLES_NACIONAL");
    invoices.insert({ id: generateId("inv"), companyId, ...split, ...fields });
  };

  let count = 0;
  db.transaction(() => {
    for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
      const perMonth = between(4, 7);
      for (let i = 0; i < perMonth; i++) {
        const issuedAt = addDays(now, -(monthOffset * 30) - between(0, 25));
        const dueDate = addDays(issuedAt, 15);
        const status = historicalStatus(monthOffset);
        const recurring = Math.random() > 0.45;
        const paidOnTime = Math.random() < 0.75;

        insertInvoice({
          customerName: pick(DEMO.customers),
          customerDocument: fakeCnpj(),
          grossAmountCents: between(180_000, 1_100_000),
          status,
          paymentMethod: recurring ? "PIX_AUTOMATICO" : pick(DEMO.manualMethods),
          recurring,
          pixMandateActive: status !== "FALHOU",
          issuedAt: issuedAt.toISOString(),
          dueDate: dueDate.toISOString(),
          paidAt:
            status === "PAGA"
              ? addDays(dueDate, paidOnTime ? -between(0, 3) : between(1, 6)).toISOString()
              : null,
          failureReason: status === "FALHOU" ? pick(DEMO.failureReasons) : null,
        });
        count++;
      }
    }

    for (let i = 0; i < 6; i++) {
      insertInvoice({
        customerName: pick(DEMO.customers),
        customerDocument: "45.678.912/0001-33",
        grossAmountCents: between(220_000, 1_000_000),
        status: "PENDENTE",
        paymentMethod: "PIX_AUTOMATICO",
        recurring: i % 2 === 0,
        pixMandateActive: true,
        issuedAt: now.toISOString(),
        dueDate: addDays(now, 3 + i * 3).toISOString(),
      });
      count++;
    }
  })();
  console.log(`  -> ${count} notas/cobranças criadas`);

  console.log("A calcular o score de crédito contextual...");
  const score = computeCreditScore(credit.invoicesForScoring(companyId));
  if (score.approvedAmountCents > 0) {
    credit.insertOffer({
      id: generateId("cro"),
      companyId,
      amountCents: score.approvedAmountCents,
      scoreValue: score.score,
      factors: score.factors,
      baasPartner: BAAS_PARTNER,
      decisionReason: score.decisionReason,
      createdAt: now.toISOString(),
      expiresAt: addDays(now, 15).toISOString(),
    });
  }

  console.log("\nSeed concluído.");
  console.log(`Empresa: ${DEMO.company.name} (${DEMO.company.cnpj})`);
  console.log(`Login: ${DEMO.user.email} / senha: ${DEMO.user.password}`);
  console.log(`Score de crédito calculado: ${score.score} (faixa ${score.tier})`);
  db.close();
}

seed();
