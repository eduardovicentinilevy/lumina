function toOffer(row) {
  return {
    id: row.id,
    amountCents: row.amount_cents,
    scoreValue: row.score_value,
    factors: JSON.parse(row.score_factors),
    status: row.status,
    baasPartner: row.baas_partner,
    decisionReason: row.decision_reason,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

function createCreditRepository(db) {
  const stmts = {
    invoicesForScoring: db.prepare(
      `SELECT net_amount_cents AS netAmountCents, status, recurring, due_date AS dueDate,
              paid_at AS paidAt, issued_at AS issuedAt
       FROM invoices WHERE company_id = ?`
    ),
    listOffers: db.prepare("SELECT * FROM credit_offers WHERE company_id = ? ORDER BY created_at DESC"),
    expireOpen: db.prepare(
      "UPDATE credit_offers SET status = 'EXPIRADO' WHERE company_id = ? AND status = 'OFERTADO'"
    ),
    insertOffer: db.prepare(
      `INSERT INTO credit_offers
         (id, company_id, amount_cents, score_value, score_factors, status, baas_partner, decision_reason, created_at, expires_at)
       VALUES (@id, @companyId, @amountCents, @scoreValue, @scoreFactors, 'OFERTADO', @baasPartner, @decisionReason, @createdAt, @expiresAt)`
    ),
    respond: db.prepare(
      `UPDATE credit_offers SET status = @status
       WHERE id = @id AND company_id = @companyId AND status = 'OFERTADO'`
    ),
  };

  function insertOffer(offer) {
    stmts.insertOffer.run({ ...offer, scoreFactors: JSON.stringify(offer.factors) });
  }

  return {
    invoicesForScoring: (companyId) => stmts.invoicesForScoring.all(companyId),
    listOffers: (companyId) => stmts.listOffers.all(companyId).map(toOffer),
    insertOffer,

    // Só pode existir uma oferta em aberto: as anteriores expiram na mesma transação.
    replaceOpenOffer: db.transaction((offer) => {
      stmts.expireOpen.run(offer.companyId);
      insertOffer(offer);
    }),

    respond: ({ id, companyId, status }) => stmts.respond.run({ id, companyId, status }).changes > 0,
  };
}

module.exports = { createCreditRepository };
