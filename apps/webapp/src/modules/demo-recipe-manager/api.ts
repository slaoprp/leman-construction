/**
 * Tiny API client for the demo-recipe-manager webapp module.
 *
 * Stores the bearer token + active org id in localStorage. No router, no
 * store framework — this is a minimalist demo that exercises the full
 * kernel flow (auth → orga → recipe CRUD with quota), not a production
 * client.
 *
 * Removed by `pnpm strip:demo`.
 */
const BASE = (import.meta as { env?: { VITE_API_URL?: string } }).env
  ?.VITE_API_URL ?? 'http://localhost:3333'

const TOKEN_KEY = 'sb.demo.token'
const ORG_KEY = 'sb.demo.org'

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (v: string | null) =>
    v ? localStorage.setItem(TOKEN_KEY, v) : localStorage.removeItem(TOKEN_KEY),
  getOrgId: () => localStorage.getItem(ORG_KEY),
  setOrgId: (v: string | null) =>
    v ? localStorage.setItem(ORG_KEY, v) : localStorage.removeItem(ORG_KEY),
}

async function call(
  path: string,
  init: RequestInit & { withAuth?: boolean; withOrg?: boolean } = {}
): Promise<unknown> {
  const headers = new Headers(init.headers)
  headers.set('Content-Type', 'application/json')
  if (init.withAuth !== false) {
    const token = storage.getToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
  }
  if (init.withOrg) {
    const orgId = storage.getOrgId()
    if (orgId) headers.set('X-Org-Id', orgId)
  }
  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw Object.assign(new Error(`HTTP ${res.status}`), {
      status: res.status,
      body,
    })
  }
  return body
}

export const api = {
  register: (email: string, password: string, fullName?: string) =>
    call('/v1/auth/register', {
      method: 'POST',
      withAuth: false,
      body: JSON.stringify({ email, password, fullName }),
    }),
  login: (email: string, password: string) =>
    call('/v1/auth/login', {
      method: 'POST',
      withAuth: false,
      body: JSON.stringify({ email, password }),
    }),
  me: () => call('/v1/auth/me'),
  logout: () => call('/v1/auth/logout', { method: 'POST' }),

  createOrg: (name: string, slug: string) =>
    call('/v1/organizations', {
      method: 'POST',
      body: JSON.stringify({ name, slug }),
    }),
  listMyOrgs: () => call('/v1/organizations/me'),

  listRecipes: () => call('/v1/recipes', { withOrg: true }),
  createRecipe: (input: {
    title: string
    prepTimeMinutes?: number
    photoUrl?: string
    ingredients: string[]
    steps: string[]
  }) =>
    call('/v1/recipes', {
      method: 'POST',
      withOrg: true,
      body: JSON.stringify(input),
    }),
}
