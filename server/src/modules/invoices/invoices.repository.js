function toInvoice(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerDocument: row.customer_document,
    grossAmountCents: row.gross_amount_cents,
    ibsAmountCents: row.ibs_amount_cents,
    cbsAmountCents: row.cbs_amount_cents,
    netAmountCents: row.net_amount_cents,
    status: row.status,
    paymentMethod: row.payment_method,
    recurring: Boolean(row.recurring),
    pixMandateActive: Boolean(row.pix_mandate_active),
    issuedAt: row.issued_at,
    dueDate: row.due_date,
    paidAt: row.paid_at,
    failureReason: row.failure_reason,
  };
}

function toMetrics(row) {
  return {
    totalInvoices: row?.total_invoices ?? 0,
    paidCount: row?.paid_count ?? 0,
    pendingCount: row?.pending_count ?? 0,
    overdueCount: row?.overdue_count ?? 0,
    failedCount: row?.failed_count ?? 0,
    paidNetCents: row?.paid_net_cents ?? 0,
    pendingNetCents: row?.pending_net_cents ?? 0,
    pendingTaxCents: row?.pending_tax_cents ?? 0,
  };
}

function createInvoicesRepository(db) {
  const stmts = {
    listAll: db.prepare("SELECT * FROM invoices WHERE company_id = ? ORDER BY issued_at DESC"),
    listByStatus: db.prepare(
      "SELECT * FROM invoices WHERE company_id = ? AND status = ? ORDER BY due_date ASC"
    ),
    exists: db.prepare("SELECT 1 FROM invoices WHERE id = ? AND company_id = ?").pluck(),
    insert: db.prepare(
      `INSERT INTO invoices
         (id, company_id, customer_name, customer_document, gross_amount_cents, ibs_amount_cents,
          cbs_amount_cents, net_amount_cents, status, payment_method, recurring, pix_mandate_active,
          issued_at, due_date, paid_at, failure_reason)
       VALUES
         (@id, @companyId, @customerName, @customerDocument, @grossAmountCents, @ibsAmountCents,
          @cbsAmountCents, @netAmountCents, @status, @paymentMethod, @recurring, @pixMandateActive,
          @issuedAt, @dueDate, @paidAt, @failureReason)`
    ),
    markPaid: db.prepare(
      `UPDATE invoices SET status = 'PAGA', paid_at = @paidAt, failure_reason = NULL
       WHERE id = @id AND company_id = @companyId`
    ),
    retry: db.prepare(
      `UPDATE invoices SET status = 'PENDENTE', failure_reason = NULL, pix_mandate_active = 1
       WHERE id = @id AND company_id = @companyId`
    ),
    // Só pendentes podem ser excluídas: o histórico liquidado fica para auditoria.
    removePending: db.prepare(
      "DELETE FROM invoices WHERE id = ? AND company_id = ? AND status = 'PENDENTE'"
    ),
    metrics: db.prepare("SELECT * FROM v_company_invoice_metrics WHERE company_id = ?"),
    monthlyPaid: db.prepare(
      `SELECT strftime('%Y-%m', issued_at) AS month_key,
              SUM(gross_amount_cents) AS gross_cents,
              SUM(net_amount_cents) AS net_cents
       FROM invoices
       WHERE company_id = ? AND status = 'PAGA'
       GROUP BY month_key
       ORDER BY month_key ASC`
    ),
  };

  return {
    list(companyId, { status } = {}) {
      const rows = status ? stmts.listByStatus.all(companyId, status) : stmts.listAll.all(companyId);
      return rows.map(toInvoice);
    },

    exists: (id, companyId) => Boolean(stmts.exists.get(id, companyId)),

    insert(invoice) {
      stmts.insert.run({
        paidAt: null,
        failureReason: null,
        ...invoice,
        recurring: invoice.recurring ? 1 : 0,
        pixMandateActive: invoice.pixMandateActive ? 1 : 0,
      });
    },

    markPaid: ({ id, companyId, paidAt }) => stmts.markPaid.run({ id, companyId, paidAt }).changes > 0,
    retry: ({ id, companyId }) => stmts.retry.run({ id, companyId }).changes > 0,
    removePending: (id, companyId) => stmts.removePending.run(id, companyId).changes > 0,

    metrics: (companyId) => toMetrics(stmts.metrics.get(companyId)),

    monthlyPaid: (companyId) =>
      stmts.monthlyPaid.all(companyId).map((row) => ({
        key: row.month_key,
        grossCents: row.gross_cents,
        netCents: row.net_cents,
      })),
  };
}

module.exports = { createInvoicesRepository };
