// Todo o texto da landing vive aqui: mudar a copy não exige tocar em componentes.

export const NAV_LINKS = [
  { href: "#simulador", label: "Simulador" },
  { href: "#modulos", label: "Módulos" },
  { href: "#plataforma", label: "Plataforma" },
  { href: "#precos", label: "Preços" },
];

export const HERO = {
  badge: "Reforma Tributária · Split Payment em 2026",
  titleBefore: "O radar de liquidez para a sua empresa atravessar o",
  titleHighlight: "Split Payment",
  lead: "A Lumina consolida as suas contas via Open Finance, projeta o caixa realmente disponível depois da retenção automática de IBS e CBS e orquestra crédito e cobrança B2B com Pix Automático — antes que o buraco de caixa aconteça.",
  primaryCta: { to: "/registro", label: "Testar 14 dias grátis" },
  secondaryCta: { href: "#simulador", label: "Simular o meu impacto" },
  note: "Sem cartão de crédito · FAPI 2.0 / DPoP · LGPD",
  stats: [
    { label: "PMEs no SAM paulista", value: "~380 mil" },
    { label: "Churn evitável por falha de cobrança", value: "20–40%" },
    { label: "Alíquota estimada IBS + CBS", value: "~26,5%" },
    { label: "Meta de NRR", value: "> 110%" },
  ],
  terminal: {
    command: "curl lumina.app/api/tax/simulate?amount=50000&regime=LUCRO_PRESUMIDO",
    response: [
      ["grossAmountCents", "5000000"],
      ["ibsAmountCents", "885000"],
      ["cbsAmountCents", "440000"],
      ["netAmountCents", "3675000"],
      ["effectiveRate", "26.5"],
    ],
  },
};

export const SIMULATOR = {
  eyebrow: "O choque de liquidez de 2026",
  title: "O “float tributário” vai desaparecer",
  paragraphs: [
    "Com o Split Payment do IBS e da CBS, a plataforma pública identifica a transação no instante da liquidação e segrega os impostos direto na fonte. Só o líquido cai na sua conta — o capital de giro informal que financiava despesas correntes some do dia para a noite.",
    "Simule o efeito real sobre uma fatura da sua empresa, por regime tributário. Os números vêm da mesma API que alimenta o painel.",
  ],
};

export const MODULES = {
  eyebrow: "A plataforma",
  title: "Quatro módulos, uma camada de tesouraria",
  lead: "A Lumina não é um ERP. É a camada de Embedded Finance entre a sua conta bancária, a Receita e o seu cliente.",
  items: [
    {
      icon: "bank",
      tag: "01",
      title: "Agregação Patrimonial",
      description: "Saldos, extratos e passivos de várias instituições via Open Finance, com consentimento granular — sem guardar credenciais bancárias.",
      points: ["Parceiros licenciados (Pluggy, Klavi)", "Consentimento LGPD auditável", "Dados padronizados em JSON"],
    },
    {
      icon: "activity",
      tag: "02",
      title: "Previsibilidade de Liquidez",
      description: "Lê a nota fiscal eletrónica, simula a retenção de IBS/CBS na fonte e projeta o caixa estritamente livre.",
      points: ["Simulador por regime tributário", "Alertas de descasamento", "Projeção semanal de caixa"],
    },
    {
      icon: "gauge",
      tag: "03",
      title: "Crédito Contextual",
      description: "Score explicável a partir do fluxo de caixa real, para antecipação de recebíveis. Decisão final e KYC ficam com a instituição licenciada.",
      points: ["Fatores auditáveis (PL 2338/2023)", "Parceria transparente com BaaS", "Sem acesso direto ao SCR"],
    },
    {
      icon: "receipt",
      tag: "04",
      title: "Cobrança B2B & Pix Automático",
      description: "Assinaturas e cobranças recorrentes com mandato Pix, liquidação D+0 e custo muito menor que cartão.",
      points: ["Mandatos de débito recorrente", "Liquidação instantânea D+0", "Alertas de falha de cobrança"],
    },
  ],
};

export const PLATFORM = {
  eyebrow: "API-first & white-label",
  title: "Feita para se moldar ao seu negócio",
  lead: "Escritórios de contabilidade e BPOs financeiros usam a Lumina com a própria marca. A plataforma é modular de ponta a ponta.",
  items: [
    {
      icon: "code",
      title: "API REST aberta",
      description: "Tudo o que o painel faz passa por endpoints REST documentados — integre ao ERP ou ao seu próprio app.",
    },
    {
      icon: "layers",
      title: "Módulos plugáveis",
      description: "Ative só o que o cliente contratou. O painel lê os módulos ativos e se reorganiza sozinho.",
    },
    {
      icon: "sliders",
      title: "Identidade visual sua",
      description: "Cores derivadas de um único matiz: escolha a cor da sua marca e a interface inteira acompanha.",
    },
  ],
  tryLabel: "Experimente agora — a página muda de cor:",
};

export const TRUST = {
  eyebrow: "Conformidade",
  title: "Construída para o rigor regulatório de 2026",
  lead: "Desenhada dentro dos limites do Banco Central, da CVM e da futura Lei de IA.",
  items: [
    {
      icon: "shield",
      title: "FAPI 2.0 + DPoP",
      description: "Autenticação de nível financeiro com prova de posse por chave — sem bearer tokens vulneráveis a replay.",
    },
    {
      icon: "bank",
      title: "Resolução BCB/CMN nº 16/2025",
      description: "A Lumina é Entidade Tomadora de BaaS. KYC, PLD/FT e risco de crédito são da instituição licenciada.",
    },
    {
      icon: "link",
      title: "LGPD & Open Finance",
      description: "Consentimento granular e revogável, com criptografia em repouso e em trânsito.",
    },
    {
      icon: "gauge",
      title: "PL 2338/2023 — IA",
      description: "Cada score vem com os fatores que o determinaram e supervisão humana no ciclo de decisão.",
    },
  ],
};

export const CHANNELS = {
  eyebrow: "Go-to-market",
  title: "Distribuição por canais, não por anúncio",
  items: [
    {
      title: "Contabilidades & BPO financeiro",
      description: "Contadores lidam com o impacto do Split Payment no caixa de dezenas de clientes e viram promotores da Lumina.",
    },
    {
      title: "Ecossistema Cubo Itaú",
      description: "Presença nos polos de inovação de São Paulo para validação com scale-ups e acesso a fundos de VC.",
    },
    {
      title: "Conectores com ERPs",
      description: "Integrações via API e webhooks com TOTVS, SAP e Senior — a Lumina como camada inteligente sobre o legado.",
    },
  ],
};

export const PRICING = {
  eyebrow: "Preços",
  title: "Planos que crescem com a sua tesouraria",
  lead: "Assinatura mensal fixa, mais uma margem fracionária sobre volumes transacionados e antecipados via BaaS.",
};

export const CTA = {
  title: "O Split Payment não vai esperar. A sua tesouraria também não deveria.",
  lead: "Conecte as contas, simule o impacto da Reforma Tributária e comece a orquestrar crédito e cobrança em minutos.",
  action: { to: "/registro", label: "Criar minha conta grátis" },
};

export const FOOTER = {
  tagline: "Camada de tesouraria integrada para o mercado médio paulista, orientada por dados.",
  columns: [
    { title: "Produto", links: [{ href: "#modulos", label: "Módulos" }, { href: "#simulador", label: "Simulador" }, { href: "#precos", label: "Preços" }] },
    { title: "Conformidade", items: ["Open Finance · FAPI 2.0 / DPoP", "Resolução BCB/CMN nº 16/2025", "LGPD · PL 2338/2023"] },
    { title: "Infraestrutura", items: ["Open Finance: Pluggy, Klavi", "BaaS: Celcoin, QI Tech", "ERP: TOTVS, SAP, Senior"] },
  ],
  legal:
    "A Lumina atua como Entidade Tomadora em Banking as a Service. Gestão de risco, PLD/FT e crédito são de responsabilidade das Instituições Prestadoras licenciadas pelo Banco Central.",
};
