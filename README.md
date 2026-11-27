# Lumina — Tesouraria Inteligente para PMEs

Lumina é uma plataforma SaaS B2B de tesouraria integrada (*Embedded Finance*)
para o mercado médio paulista, desenhada a partir de um relatório estratégico
sobre o mercado financeiro de São Paulo e o impacto da Reforma Tributária
(Split Payment do IBS/CBS), da Resolução Conjunta BCB/CMN nº 16/2025 (Banking
as a Service), do Open Finance/Pix Automático e do PL 2338/2023 (Marco Legal
da IA).

A versão 2 foi refatorada de ponta a ponta com dois objetivos: uma interface
com identidade **tech** (dark-first, tipografia mono para números, command
palette) e um código **maleável** — módulos plugáveis, dependências
injetadas, migrações versionadas, tema derivado de tokens e menus gerados a
partir de um registo único.

> **Aviso:** projeto de demonstração/portfólio. Os parceiros citados (Pluggy,
> Klavi, Celcoin, QI Tech, TOTVS, SAP, Senior) são referências de integração
> de mercado; nenhuma integração externa é realizada — os dados são simulados.

## Stack técnica

| Camada | Tecnologias |
| --- | --- |
| **Backend** (`/server`) | Node.js, Express, SQLite (`better-sqlite3`, SQL escrito à mão — sem ORM), JWT em cookie httpOnly, `bcryptjs`, `helmet`, `express-rate-limit` |
| **Frontend** (`/client`) | React (JavaScript), React Router, Vite, CSS puro com design tokens (Flexbox, sem frameworks utilitários) |
| **Testes** | `node:test` + `node:assert` (nativos, sem dependências extra) e verificação E2E com Playwright durante o desenvolvimento |
| **Infra** | Dockerfile multi-stage para Google Cloud Run; logs JSON compatíveis com Cloud Logging |

## Arquitetura

### Backend: módulos plugáveis em camadas

```
HTTP ─► routes (finas) ─► service (regras de negócio) ─► repository (SQL) ─► SQLite
                              │
                              └─► domain/ (regras puras: impostos, score, validadores)
```

- **Fábrica da aplicação** — `createApp({ config, db, logger })` recebe tudo
  por parâmetro. Os testes injetam um banco `:memory:`; o servidor injeta o
  ficheiro real.
- **Registo de módulos** — `src/modules/index.js` lista os módulos
  (`system`, `auth`, `plans`, `tax`, `accounts`, `invoices`, `credit`). Cada
  um é uma pasta autocontida que exporta `{ name, basePath, createRouter }`.
  A variável `DISABLED_MODULES` desliga módulos sem tocar no código, e
  `GET /api/meta` publica os ativos para o front-end se adaptar.
- **SQL só nos repositórios** — os serviços nunca veem `snake_case` nem
  `prepare()`. Os repositórios devolvem objetos de domínio e preparam as
  queries uma vez.
- **Validação declarativa** — `core/validation.js` valida e normaliza cada
  entrada contra um schema (`type`, `required`, `min`, `oneOf`, `check`,
  `transform`…). Só campos declarados passam, e o erro devolve o nome do
  campo (`{ error, field }`) para a interface destacá-lo.
- **Migrações versionadas** — `db/migrations/NNN_nome.sql`, aplicadas em
  ordem, cada uma numa transação, com controlo na tabela `schema_migrations`.
- **Motor de score plugável** — `domain/scoring/` separa o motor dos
  fatores. Cada fator é um objeto `{ id, label, maxPoints, evaluate(ctx) }`;
  pesos e faixas são configuráveis.
- **Adaptador de Open Finance** — `modules/accounts/providers/simulated.js`
  implementa o contrato que um conector real (Pluggy/Klavi) seguiria.

### Frontend: registo de features + design tokens

- **Registo único de features** (`src/config/features.js`) — cada entrada
  declara rota, rótulo, ícone, grupo e os módulos da API de que depende. Esse
  registo gera as rotas, o menu lateral e a command palette; se o servidor
  desligar um módulo, a página some sozinha. As páginas carregam sob demanda
  (`React.lazy`).
- **Tema por tokens** (`src/styles/tokens.css`) — componentes só consomem
  variáveis CSS. A cor de destaque nasce de um único matiz (`--accent-h`) e a
  segunda cor dos gráficos é o seu complementar (+150° no círculo
  cromático). Tema escuro (padrão), claro ou do sistema; presets de cor e
  matiz livre (white-label); densidade confortável ou compacta. As
  preferências são aplicadas antes do React montar (`public/theme-init.js`),
  sem piscar o tema errado.
- **Kit de UI próprio** (`src/ui/`) — `Button`, `Panel`, `StatCard`,
  `DataTable` (colunas como dados), `BarChart`, `ScoreGauge`, `Drawer`,
  `Segmented`, `Toast` e ícones SVG inline.
- **Hooks de dados** (`src/core/hooks.js`) — `useResource` (carregar e
  recarregar) e `useMutation` (estado pendente, toast de sucesso e erro com
  campo). Substituem o `useEffect` repetido que existia em cada página.
- **Cliente HTTP único** (`src/core/api.js`) — todas as URLs da API num só
  lugar; as páginas falam com recursos (`api.invoices.create(...)`).
- **Landing orientada a conteúdo** — todo o texto vive em
  `src/content/landing.js`, e a página é uma lista de secções com
  dependências de módulos.
- **Command palette** (`Ctrl/⌘ + K`) — navegar, trocar tema, cor e
  densidade, ou sair, só pelo teclado.

## Receitas: como estender

| Quero… | Faça |
| --- | --- |
| Desligar um módulo | `DISABLED_MODULES=credit,tax` no `server/.env`. API, menu, rotas, paleta e landing se ajustam. |
| Criar um módulo de API | Pasta em `server/src/modules/<nome>/` com `index.js` exportando `{ name, basePath, description, createRouter }` + uma linha em `modules/index.js`. |
| Mudar o schema do banco | Novo ficheiro `server/src/db/migrations/003_descricao.sql`. É aplicado no próximo arranque. |
| Novo critério de score | Novo objeto em `domain/scoring/factors.js` com `evaluate(ctx) → { ratio, detail, positive }`. |
| Mudar alíquotas ou regimes | `server/src/domain/tax.js`. O front lê os regimes de `/api/meta` (inclusive a prévia do formulário de cobrança). |
| Nova página no painel | Componente em `client/src/features/<nome>/` + entrada em `config/features.js`. |
| Nova cor de destaque | Entrada em `client/src/theme/presets.js` (`hue` + `saturation`). |
| Mudar textos da landing | `client/src/content/landing.js`. |

## Módulos de negócio

| Módulo | O que resolve | Onde está |
| --- | --- | --- |
| **Agregação Patrimonial** | Fragmentação bancária | `modules/accounts`, `features/accounts` |
| **Previsibilidade de Liquidez** | Choque de caixa do Split Payment | `modules/invoices` (`/summary`, `/monthly`), `modules/tax`, `features/cashflow` |
| **Crédito Contextual** | Capital de giro pós-Split Payment | `modules/credit`, `domain/scoring`, `features/credit` |
| **Cobrança B2B & Pix Automático** | Churn involuntário e custo de MDR | `modules/invoices`, `features/billing` |

A Lumina nunca decide crédito sozinha: o motor gera a **pré-visualização
explicável** que seria enviada a uma Instituição Prestadora de BaaS
licenciada, conforme a separação de responsabilidades da Resolução Conjunta
nº 16/2025.

SQL demonstrado: `JOIN` + `GROUP BY`, uma `VIEW` (`v_company_invoice_metrics`),
**window function** (`ROW_NUMBER() OVER (PARTITION BY …)` para as últimas
movimentações por conta), `strftime` para agregação mensal e transações
explícitas.

## Qualidade e segurança

- **Validação real**: CNPJ pelos dígitos verificadores (módulo 11) e
  guardado em forma canónica, para que o `UNIQUE` não seja contornado pela
  máscara; e-mail normalizado; números protegidos contra `NaN`, negativos e
  limites.
- **Erros consistentes**: `AppError` com status HTTP, JSON inválido devolve
  400 (não 500), 404 em JSON para rotas inexistentes e violação de `UNIQUE`
  devolve 409.
- **Segurança**: `helmet`, rate limiting em login/registo, cookie httpOnly
  `SameSite=Lax` (e `Secure` em produção), comparação de senha com hash fixo
  quando o e-mail não existe (evita enumerar contas pelo tempo de resposta)
  e `JWT_SECRET` obrigatório em produção.
- **Observabilidade**: logger com níveis, `X-Request-Id` por pedido, logs
  JSON com `severity` em produção (Cloud Logging) e desligamento gracioso em
  `SIGTERM` (Cloud Run).
- **Testes** (`cd server && npm test`, 64 casos): validação, migrações
  (incluindo rollback de migração quebrada), registo de módulos, motor de
  score com fatores e pesos customizados, impostos, validadores e integração
  HTTP completa contra a API real com banco em memória.

## Estrutura do projeto

```
server/src/
  index.js               arranque + desligamento gracioso
  bootstrap.js           config + logger + banco migrado (servidor, scripts e testes)
  app.js                 createApp({ config, db, logger })
  config.js              única leitura de variáveis de ambiente
  core/                  errors, error-handler, validation, logger, request-logger
  db/                    connection, migrator, migrations/*.sql
  domain/                tax, plans, validators, scoring/{engine,factors,context}
  modules/               index.js (registo) + system, auth, plans, tax, accounts, invoices, credit
  shared/                id, dates, companies.repository
  scripts/               migrate.js, seed.js
server/test/             unit/ + integration/ (+ support/test-server.js)

client/src/
  app/App.jsx            providers + rotas geradas do registo
  config/features.js     registo de features
  content/landing.js     textos da landing
  core/                  api, hooks, format, analytics, keyboard
  theme/                 ThemeProvider, presets, context
  ui/                    kit de componentes
  features/              auth, platform, shell, landing, overview, accounts, cashflow, credit, billing, preferences
  styles/                tokens, base, ui, shell, pages, landing
```

## Rodando localmente

Recomendado **Node.js 22 LTS**. O SQLite é embutido — não é preciso instalar
servidor de banco.

> **Windows + Node 24:** o `better-sqlite3` 11 ainda não publica binário
> pronto para Node 24 no Windows e tenta compilar (exige Visual Studio C++).
> Com Node 22 LTS o binário é baixado pronto.

```bash
# 1. Backend
cd server
npm install
cp .env.example .env
npm run db:seed        # aplica as migrações e popula uma empresa de demonstração
npm run dev            # http://localhost:4000

# 2. Frontend (noutro terminal)
cd client
npm install
npm run dev            # http://localhost:5173 (proxy de /api para :4000)
```

Entre com a conta de demonstração já preenchida no login
(`demo@lumina.com.br` / `lumina123`) ou crie uma empresa em `/registro`.

### Scripts

| Local | Comando | Descrição |
| --- | --- | --- |
| `server/` | `npm run dev` | API com reload automático (`node --watch`) |
| `server/` | `npm start` | API em produção (também serve `client/dist`) |
| `server/` | `npm run db:migrate` | Aplica migrações pendentes e lista as aplicadas |
| `server/` | `npm run db:seed` | Repopula o banco com dados de demonstração |
| `server/` | `npm test` | Testes unitários e de integração |
| `client/` | `npm run dev` | Vite em desenvolvimento |
| `client/` | `npm run build` | Build de produção (páginas em chunks separados) |
| `client/` | `npm run lint` | oxlint |

### Variáveis de ambiente (`server/.env`)

| Variável | Padrão | Uso |
| --- | --- | --- |
| `PORT` | `4000` | Porta HTTP |
| `JWT_SECRET` | segredo de dev | **Obrigatório em produção** |
| `DATABASE_PATH` | `server/data/lumina.db` | Ficheiro SQLite (`:memory:` nos testes) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS em desenvolvimento |
| `LOG_LEVEL` | `info` | `silent`, `error`, `warn`, `info`, `debug` |
| `DISABLED_MODULES` | vazio | Módulos a desligar, separados por vírgula |

## Implantação (Google Cloud Run)

```bash
gcloud builds submit --tag gcr.io/SEU_PROJETO/lumina
gcloud run deploy lumina \
  --image gcr.io/SEU_PROJETO/lumina \
  --set-env-vars JWT_SECRET=troque-este-segredo,DATABASE_PATH=/app/data/lumina.db \
  --port 8080
```

> SQLite é um ficheiro local: no Cloud Run cada instância teria o seu
> próprio banco. Como o driver está isolado em `db/connection.js` e o SQL nos
> repositórios, o próximo passo natural é trocar por **Cloud SQL
> (PostgreSQL/MySQL)** sem mexer em serviços nem rotas.

## Limitações conhecidas

- Alíquotas de IBS/CBS ilustrativas — a regulamentação complementar ainda
  está em curso.
- Motor de crédito simulado; não há ligação real a Instituição Prestadora de
  BaaS, SCR ou parceiro de Open Finance.
- SQLite serve para demonstração; produção multi-instância exige banco gerido.
- Autenticação com JWT em cookie e rate limiting básico; produção exigiria
  rotação de chaves e MFA.
