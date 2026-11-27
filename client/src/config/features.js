import { lazy } from "react";

// Registo único das features do painel: alimenta rotas, menu lateral e command palette.
// `requires` lista módulos da API; se algum estiver desligado no servidor, a feature some.
export const FEATURES = [
  {
    id: "overview",
    path: "",
    label: "Visão geral",
    description: "Radar de liquidez consolidado",
    icon: "grid",
    group: "Tesouraria",
    requires: [],
    keywords: ["inicio", "dashboard", "resumo"],
    component: lazy(() => import("../features/overview/OverviewPage")),
  },
  {
    id: "accounts",
    path: "contas",
    label: "Contas & Open Finance",
    description: "Agregação patrimonial multibanco",
    icon: "bank",
    group: "Tesouraria",
    requires: ["accounts"],
    keywords: ["banco", "saldo", "consentimento"],
    component: lazy(() => import("../features/accounts/AccountsPage")),
  },
  {
    id: "cashflow",
    path: "fluxo-caixa",
    label: "Fluxo de caixa",
    description: "Previsibilidade com Split Payment",
    icon: "activity",
    group: "Tesouraria",
    requires: ["invoices"],
    keywords: ["liquidez", "split", "ibs", "cbs", "impostos"],
    component: lazy(() => import("../features/cashflow/CashflowPage")),
  },
  {
    id: "credit",
    path: "credito",
    label: "Crédito contextual",
    description: "Score explicável e antecipação",
    icon: "gauge",
    group: "Receita",
    requires: ["credit"],
    keywords: ["score", "antecipacao", "oferta"],
    component: lazy(() => import("../features/credit/CreditPage")),
  },
  {
    id: "billing",
    path: "cobranca",
    label: "Cobrança B2B & Pix",
    description: "Pix Automático e churn involuntário",
    icon: "receipt",
    group: "Receita",
    requires: ["invoices"],
    keywords: ["fatura", "pix", "boleto", "cobranca"],
    component: lazy(() => import("../features/billing/BillingPage")),
  },
  {
    id: "preferences",
    path: "preferencias",
    label: "Preferências",
    description: "Tema, cor de destaque e densidade",
    icon: "sliders",
    group: "Sistema",
    requires: [],
    keywords: ["tema", "cor", "aparencia", "densidade", "modulos"],
    component: lazy(() => import("../features/preferences/PreferencesPage")),
  },
];

export const featurePath = (feature) => (feature.path ? `/dashboard/${feature.path}` : "/dashboard");

export function groupFeatures(features) {
  const groups = new Map();
  for (const feature of features) {
    groups.set(feature.group, [...(groups.get(feature.group) ?? []), feature]);
  }
  return Array.from(groups, ([name, items]) => ({ name, items }));
}
