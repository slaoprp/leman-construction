import router from '@adonisjs/core/services/router'
import type { HttpContext } from '@adonisjs/core/http'
import { middleware } from './kernel.js'
import ResolveOrganizationMiddleware from '#middleware/resolve_organization_middleware.js'
import ResolvePlanMiddleware from '#middleware/resolve_plan_middleware.js'
import RateLimitMiddleware from '#middleware/rate_limit_middleware.js'

const HealthController = () => import('#controllers/health_controller.js')
const MeteringController = () => import('#controllers/metering_controller.js')
const StripeWebhookController = () => import('#controllers/stripe_webhook_controller.js')
const QuotaController = () => import('#controllers/quota_controller.js')
const MetricsController = () => import('#controllers/metrics_controller.js')
const McpController = () => import('#controllers/mcp_controller.js')
const AuthController = () => import('#controllers/auth_controller.js')
const OrganizationController = () =>
  import('#controllers/organization_controller.js')
const UploadsController = () => import('#controllers/uploads_controller.js')
// <demo-recipe-manager>
const RecipeController = () =>
  import('../modules/demo-recipe-manager/controller.js')
// </demo-recipe-manager>

// --- Middleware closures (déclarées AVANT toute route qui les utilise) ---
// Resout le pool TENANT (container.make('tenant_db')) en amont des routes
// authentifiees de l'organisation.
const resolveTenant = (ctx: HttpContext, next: () => Promise<void>) =>
  new ResolveOrganizationMiddleware().handle(ctx, next)

// Le plan de l'organisation (sa politique : limites, métrage), puis la limite
// de débit et le métrage de chaque requête. Branchés le 2026-10-18 : ils
// existaient, testés, et aucune route ne les appelait.
const resolvePlan = (ctx: HttpContext, next: () => Promise<void>) =>
  new ResolvePlanMiddleware().handle(ctx, next)
const rateLimit = (ctx: HttpContext, next: () => Promise<void>) =>
  new RateLimitMiddleware().handle(ctx, next)

router.get('/health', [HealthController, 'index'])
router.get('/metrics', [MetricsController, 'index'])
router.get('/economics/metrics', [MeteringController, 'metrics'])

// Stripe Webhook route
router.post('/billing/webhook', [StripeWebhookController, 'handle'])

// --- MCP runtime (kernel) ---
// Serveur MCP natif du kernel, transport Streamable HTTP (stateless).
// GET + POST sur /mcp (le SDK utilise POST pour les requêtes JSON-RPC et GET
// pour le flux SSE). Tenant résolu dans le contrôleur (container `organization`
// une fois l'auth câblée, sinon header `x-tenant-id` en dev). cf. README "MCP".
router.post('/mcp', [McpController, 'handle'])
router.get('/mcp', [McpController, 'handle'])

// --- Auth (C3.1) — access tokens guard (`api`) ---
router.post('/v1/auth/register', [AuthController, 'register'])
router.post('/v1/auth/login', [AuthController, 'login'])
router
  .group(() => {
    router.post('/v1/auth/logout', [AuthController, 'logout'])
    router.get('/v1/auth/me', [AuthController, 'me'])
  })
  .use(middleware.auth())

// --- Organizations (C3.2) — authenticated CRUD + audit log ---
router
  .group(() => {
    router.post('/v1/organizations', [OrganizationController, 'create'])
    router.get('/v1/organizations/me', [OrganizationController, 'listMine'])
  })
  .use(middleware.auth())

// --- Uploads R2 (presigned URLs) — auth + tenant required ---
router
  .group(() => {
    router.post('/v1/uploads/presign', [UploadsController, 'presign'])
    // Derrière l'authentification depuis le 2026-10-18 (lisible par tous avant).
    router.get('/tenants/:tenantId/quotas/:metric/remaining', [QuotaController, 'remaining'])
  })
  .use(middleware.auth())
  .use(resolveTenant)
  .use(resolvePlan)
  .use(rateLimit)

// <demo-recipe-manager>
// --- Demo Recipe Manager (C3.3) — exercises auth + tenant + quota ---
router
  .group(() => {
    router.get('/v1/recipes', [RecipeController, 'list'])
    router.post('/v1/recipes', [RecipeController, 'create'])
  })
  .use(middleware.auth())
  .use(resolveTenant)
  .use(resolvePlan)
  .use(rateLimit)
// </demo-recipe-manager>
