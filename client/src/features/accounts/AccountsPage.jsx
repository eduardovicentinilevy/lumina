import { api } from "../../core/api";
import { daysUntil, formatCents, formatDate, plural, sum } from "../../core/format";
import { useMutation, useNow, useResource } from "../../core/hooks";
import { Badge, Button, Card, PageHeader, PageSkeleton, StatCard } from "../../ui";

const CONSENT = {
  ATIVO: { label: "Ativo", tone: "positive" },
  EXPIRADO: { label: "Expirado", tone: "warning" },
  REVOGADO: { label: "Revogado", tone: "negative" },
};

function monogramHue(name) {
  return [...name].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 360, 7);
}

function AccountCard({ account, now, busy, onRenew, onDisconnect }) {
  const daysLeft = daysUntil(account.consentExpires, now);
  const needsRenewal = account.consentStatus !== "ATIVO" || daysLeft <= 15;
  const consent = CONSENT[account.consentStatus];

  return (
    <Card className="account-card">
      <div className="row-between">
        <div className="row">
          <span className="monogram" style={{ "--mono-h": monogramHue(account.institution) }}>
            {account.institution.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <p className="account-name">{account.institution}</p>
            <p className="cell-sub">{account.accountType}</p>
          </div>
        </div>
        <span title="Consentimento Open Finance">
          <Badge tone={consent.tone} dot>
            {consent.label}
          </Badge>
        </span>
      </div>

      <p className="account-balance mono">{formatCents(account.balanceCents)}</p>
      <p className={needsRenewal ? "account-hint warning" : "account-hint"}>
        {account.consentStatus !== "ATIVO"
          ? "Renove o consentimento para voltar a sincronizar."
          : daysLeft <= 15
            ? `Consentimento expira em ${plural(daysLeft, "dia")}.`
            : `Sincronizado em ${formatDate(account.lastSyncedAt)}.`}
      </p>

      <div className="row wrap">
        {needsRenewal && (
          <Button size="sm" variant="secondary" icon="refresh" disabled={busy} onClick={() => onRenew(account)}>
            Renovar consentimento
          </Button>
        )}
        <Button size="sm" variant="danger" icon="link" disabled={busy} onClick={() => onDisconnect(account)}>
          Desconectar
        </Button>
      </div>

      <div className="tx-list">
        <p className="tx-title">
          Movimentações recentes <span className="subtle">· {account.transactionCount} no total</span>
        </p>
        {account.transactions.map((tx) => (
          <div key={tx.id} className="tx-row">
            <span className="tx-description">{tx.description}</span>
            <span className={`mono ${tx.isCredit ? "positive" : "muted"}`}>
              {tx.isCredit ? "+" : "−"} {formatCents(tx.amountCents)}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function AccountsPage() {
  const now = useNow();
  const { data: accounts, loading, reload } = useResource(() => api.accounts.list(), []);

  const connect = useMutation(() => api.accounts.connect(), {
    success: "Conta conectada via Open Finance.",
    onSuccess: reload,
  });
  const renew = useMutation((account) => api.accounts.renew(account.id), {
    success: "Consentimento renovado por 90 dias.",
    onSuccess: reload,
  });
  const disconnect = useMutation((account) => api.accounts.disconnect(account.id), {
    success: "Conta desconectada.",
    onSuccess: reload,
  });

  if (loading || !accounts) return <PageSkeleton />;

  const active = accounts.filter((a) => a.consentStatus === "ATIVO").length;
  const busy = connect.pending || renew.pending || disconnect.pending;

  function confirmDisconnect(account) {
    if (window.confirm(`Desconectar "${account.institution}"? O histórico de movimentações desta conta será removido.`)) {
      disconnect.run(account);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Agregação patrimonial"
        title="Contas & Open Finance"
        description="Contas conectadas via Open Finance (Pluggy / Klavi), sob consentimento granular LGPD."
        actions={
          <Button icon="plus" disabled={busy} onClick={() => connect.run()}>
            Conectar conta
          </Button>
        }
      />

      <div className="grid-stats">
        <StatCard label="Saldo consolidado" value={formatCents(sum(accounts, (a) => a.balanceCents))} icon="bank" />
        <StatCard label="Contas conectadas" value={String(accounts.length)} icon="link" />
        <StatCard
          label="Consentimentos ativos"
          value={`${active}/${accounts.length}`}
          tone={active === accounts.length ? "positive" : "warning"}
          icon="shield"
        />
      </div>

      {accounts.length === 0 ? (
        <Card className="empty-state">
          <p className="card-title">Nenhuma conta conectada</p>
          <p className="card-subtitle">Conecte a primeira conta para consolidar saldos e extratos.</p>
        </Card>
      ) : (
        <div className="grid-cards">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              now={now}
              busy={busy}
              onRenew={renew.run}
              onDisconnect={confirmDisconnect}
            />
          ))}
        </div>
      )}
    </>
  );
}
