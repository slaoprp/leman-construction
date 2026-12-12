# SaaS Blueprint

Template SaaS multi-tenant en architecture hexagonale. Kernel B2B/B2C avec
plan engine, quotas (Redis Lua atomique), metering, feature flags, billing
Stripe — pensé pour `gh repo create --template`.

> **État (2026-10-19)** : l'API compile, démarre, se construit en image et
> sert le parcours complet d'une organisation contre une vraie base — le job
> CI `api-image` le rejoue à chaque PR. Voir [État du kernel](#état-du-kernel).

## Stack

| Couche | Outils |
|---|---|
| Backend | AdonisJS 6, Lucid, Vitest, Zod, pg, BullMQ, ioredis, Pino, OpenTelemetry |
| Front | Vue 3 / Vite / Ionic / Tauri 2 |
| Infra | Neon (Postgres, hard multi-tenant), Redis, Stripe, Cloudflare R2 |
| Mono | pnpm workspace, Node 20+, single root `.env` |

## Apps du monorepo

| App | Rôle | État |
|---|---|---|
| `apps/api` | Backend AdonisJS (kernel) | OK, image Docker |
| `apps/backoffice` | Back-office d'administration (Vite/Vue 3) | Coquille vide |
| `apps/webapp` | Webapp client (Vite/Vue 3), porte la démo recettes | Squelette + démo |
| `apps/desktop` | App desktop (Tauri 2 + Vue 3) | Scaffold, compilé en CI |
| `apps/mobile` | App mobile (Ionic 8 + Vue 3 + Capacitor 6) | Scaffold |
| `apps/worker` | Worker BullMQ | **Dossier vide** — à créer |

Paquet partagé : `packages/shared`.

## État du kernel

Légende : **OK** câblé HTTP bout-en-bout · **Partial** core OK mais
intégration incomplète · **Mock** interface OK, impl stub.

| Mécanique | Statut | Route HTTP | Note |
|---|---|---|---|
| Auth + sessions | **OK** | `/v1/auth/{register,login,logout,me}` | Access tokens (guard `api`). |
| Organizations | **OK** | `POST /v1/organizations`, `GET /v1/organizations/me` | Audit log en base. Pas encore d'invitation ni de rôles. |
| Multi-tenancy | **OK** | toutes les routes d'organisation | Une base par organisation (`TenantDbManager`), migrée par `--connection=tenant`. Pas de provisioner Neon. |
| Plan engine | **OK** | middleware `resolvePlan` | Presets free / pro / enterprise. |
| Rate limiting + metering | **OK** | middlewares sur les routes d'organisation | Journal `usage_events` immuable (trigger). |
| Quotas (Redis Lua) | **Partial** | `GET /tenants/:t/quotas/:m/remaining` | Route authentifiée, mais `limit=100` encore codé en dur. |
| MCP runtime | **OK** | `POST/GET /mcp` + stdio | Organisation résolue à chaque appel. |
| Uploads R2 | **OK** | `POST /v1/uploads/presign` | URL présignées ; 503 si R2 non configuré. |
| Health + Prometheus | **OK** | `GET /health`, `GET /metrics` | Délai de 2 s par dépendance. |
| Billing Stripe | **Partial** | `POST /billing/webhook` | Webhook complet. Pas de checkout. |
| Feature flags | **Mock** | — | Core testé. `NullFeatureRepository` → toujours `defaultEnabled`. |
| Module system | **Partial** | — | Core testé, pas démarré au boot. |
| Worker / PDF | **Mock** | — | `apps/worker/` vide, `PDFService` ne génère rien. |

## Démarrer

```bash
cp .env.example .env       # remplir MASTER_DB_*, APP_KEY, etc.
pnpm install
pnpm test                  # tests de l'API
pnpm verify                # le plancher : les audits qui gardent le dépôt
```

### Scripts utiles

```bash
pnpm dev                   # = pnpm dev:api (AdonisJS, watch)
pnpm --filter @saas-blueprint/api mcp:stdio  # serveur MCP kernel sur stdio
pnpm dev:backoffice        # Back-office seul
pnpm dev:webapp            # Webapp Vite seule
pnpm dev:desktop           # Tauri 2 (nécessite Rust toolchain)
pnpm dev:mobile            # Ionic 8 (web preview)
pnpm test:all              # api + apps:front + packages
pnpm typecheck:apps:all    # tous les apps
pnpm verify                # le plancher : les audits qui gardent le dépôt (hook Stop + CI)
pnpm check:surfaces        # API entière + 4 apps compilées
pnpm check:desktop         # la coque Tauri compile (cargo test)
```

Mettre en ligne la première fois : [`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md) — la liste, dans l'ordre.

## MCP natif (serveur MCP runtime du kernel)

La template est **MCP native** : chaque SaaS généré embarque un serveur
[Model Context Protocol](https://modelcontextprotocol.io) qui expose les
capacités du kernel comme *tools*, en plus du REST. Un agent IA peut donc
piloter l'application.

**Tools exposés** (registre unique, source de vérité) :

| Tool | Statut | Délègue à |
|---|---|---|
| `kernel.plan.list` / `kernel.plan.get` | OK | plan engine (`plan.registry`) |
| `kernel.quota.remaining` | OK | `RemainingQuotaService` (limite dérivée du plan) |
| `kernel.feature.isEnabled` | OK | `FeatureFlagEngine` |
| `kernel.metering.usage` | OK | `UsageReader` |
| `kernel.auth.*`, `kernel.tenant.*`, `kernel.org.*` | `not_implemented` | à exposer en tools |

**Architecture (hexagonale stricte, audit AST vert)** :

```
app/core/mcp/                 # PUR — registre de tools transport-agnostique (Zod)
  mcp.tool.types.ts           #   type McpTool / McpToolContext
  kernel.tools.ts             #   createKernelTools(deps) → délègue au core
app/infrastructure/mcp/       # ADAPTERS — n'importent du core que *.types
  mcp.server.factory.ts       #   wrap @modelcontextprotocol/sdk
  stdio.transport.ts          #   StdioServerTransport
  http.transport.ts           #   StreamableHTTPServerTransport (stateless)
start/mcp.ts                   # COMPOSITION — branche les services core réels
app/controllers/mcp_controller.ts  # entrée HTTP  → /mcp
bin/mcp.ts                     # entrée stdio
```

Le même registre alimente les **deux transports** → zéro divergence.

**Transports** :

```bash
# stdio (dev/local, mono-tenant via MCP_TENANT_ID)
pnpm --filter @saas-blueprint/api mcp:stdio
# → branche un client MCP (Inspector, Claude, …) sur stdin/stdout
# NB: stdout appartient au protocole MCP ; les logs vont sur stderr.

# HTTP streamable (prod multi-tenant) : route POST/GET /mcp
pnpm dev:api
# tenant via header x-tenant-id (en attendant le câblage auth/org)
```

> Le serveur MCP réutilise **les mêmes instances de services** que le REST
> (`start/quota.ts`, `start/feature_flags.ts`) : MCP et REST ne peuvent pas
> diverger. Les tools `quota`/`metering` nécessitent Redis/Postgres lancés ;
> `plan`/`feature` fonctionnent sans infra.

## Démo livrée : gestion de recettes

Une démo "recipe manager" (`apps/webapp/src/modules/demo-recipe-manager/` +
`apps/api/modules/demo-recipe-manager/`) exerce auth + multi-tenant + quotas en
réel : inscription → création d'organisation → recettes (quota 10/mois).

Pour démarrer un projet à partir du template **sans la démo** :

```bash
gh repo create my-saas --template slaoprp/saas-blueprint --private
cd my-saas
pnpm install
pnpm strip:demo            # retire les modules demo-* (cf. .blueprint-demo.yaml)
pnpm test                  # vérifie que le kernel passe encore
```

Voir `DEMO-CLEANUP-PROMPT.md` à la racine pour le cleanup approfondi (rebrand,
seeds, vault).

## Conventions monorepo

- **Single root `.env`** (pattern saas-factory) — backend charge via
  `process.loadEnvFile()` dans `bin/server.ts` + `--env-file=../../.env` pour
  les scripts ace.
- **Vars namespacées** : `MASTER_DB_*`, `BACKEND_PORT`, `BACKEND_HOST`,
  `VITE_*`. Jamais de nom générique au niveau racine (collisions de ports).
- **Code en EN**, strings UI en FR (cf. `feedback_code_en_anglais` dans la
  mémoire Claude).
- **Architecture hexagonale stricte** : `apps/api/app/core/` ne peut PAS
  importer Adonis/Lucid/Redis/Stripe/pg (audit AST automatisé).

## Architecture hexagonale

```
apps/api/
├─ app/
│  ├─ core/                 # logique métier pure (zero framework imports)
│  │  ├─ metering/
│  │  ├─ plan-engine/
│  │  ├─ quotas/
│  │  └─ ...
│  ├─ infrastructure/       # adapters (lucid, redis, stripe, pg)
│  └─ controllers/          # entrées HTTP
├─ start/                   # routes, env, observability boot
└─ tests/                   # unit + chaos (couverture cible 90% core)
```

`pnpm audit:architecture` vérifie en AST qu'aucun import interdit ne franchit
les frontières (audit cassant en CI).

## Créer depuis le template

```bash
gh repo create my-saas --template slaoprp/saas-blueprint --private
# ou
npx degit slaoprp/saas-blueprint my-saas
```

Après clone : `pnpm strip:demo` pour retirer les modules de démonstration,
puis suivre `DEMO-CLEANUP-PROMPT.md` pour le rebrand profond.
