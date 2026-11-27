-- Métricas de cobrança por empresa, agregadas no próprio banco (LEFT JOIN + GROUP BY).
CREATE VIEW IF NOT EXISTS v_company_invoice_metrics AS
SELECT
  c.id AS company_id,
  COUNT(i.id) AS total_invoices,
  SUM(CASE WHEN i.status = 'PAGA' THEN 1 ELSE 0 END) AS paid_count,
  SUM(CASE WHEN i.status = 'ATRASADA' THEN 1 ELSE 0 END) AS overdue_count,
  SUM(CASE WHEN i.status = 'FALHOU' THEN 1 ELSE 0 END) AS failed_count,
  SUM(CASE WHEN i.status = 'PENDENTE' THEN 1 ELSE 0 END) AS pending_count,
  COALESCE(SUM(CASE WHEN i.status = 'PAGA' THEN i.net_amount_cents ELSE 0 END), 0) AS paid_net_cents,
  COALESCE(SUM(CASE WHEN i.status = 'PENDENTE' THEN i.net_amount_cents ELSE 0 END), 0) AS pending_net_cents,
  COALESCE(SUM(CASE WHEN i.status = 'PENDENTE' THEN i.ibs_amount_cents + i.cbs_amount_cents ELSE 0 END), 0) AS pending_tax_cents
FROM companies c
LEFT JOIN invoices i ON i.company_id = c.id
GROUP BY c.id;
