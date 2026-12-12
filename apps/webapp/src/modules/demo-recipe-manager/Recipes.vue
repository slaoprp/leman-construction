<script setup lang="ts">
/**
 * Recipes — minimalist webapp page exercising the full kernel flow:
 *
 *   1. Auth (register or login) → bearer token in localStorage
 *   2. Org creation or selection → org id in localStorage (sent as X-Org-Id)
 *   3. List + create recipes → exercises tenant pool + quota engine
 *      (10/month max — backend returns 429 once exhausted)
 *
 * No router, no store, no UI framework. The point is to make the kernel
 * mechanics observable end-to-end, not to win a design contest.
 *
 * Removed by `pnpm strip:demo`.
 */
import { computed, onMounted, ref } from 'vue'
import { api, storage } from './api'

type Step = 'auth' | 'pickOrg' | 'recipes'

const step = ref<Step>('auth')
const status = ref<string>('')

// --- Auth state ---
const email = ref('')
const password = ref('')
const fullName = ref('')
const isRegister = ref(false)

async function doAuth() {
  status.value = ''
  try {
    const res = (isRegister.value
      ? await api.register(email.value, password.value, fullName.value || undefined)
      : await api.login(email.value, password.value)) as {
      token: { value: string }
    }
    storage.setToken(res.token.value)
    await goAfterAuth()
  } catch (err) {
    status.value = `Auth failed: ${describe(err)}`
  }
}

async function goAfterAuth() {
  const orgs = ((await api.listMyOrgs()) as { organizations: Array<{ id: string; name: string; slug: string }> }).organizations
  if (orgs.length === 0) {
    step.value = 'pickOrg'
  } else {
    // Pick the first org for the demo.
    storage.setOrgId(orgs[0].id)
    step.value = 'recipes'
    await refreshRecipes()
  }
}

// --- Org creation ---
const orgName = ref('')
const orgSlug = ref('')

async function createOrg() {
  status.value = ''
  try {
    const res = (await api.createOrg(orgName.value, orgSlug.value)) as {
      organization: { id: string }
    }
    storage.setOrgId(res.organization.id)
    step.value = 'recipes'
    await refreshRecipes()
  } catch (err) {
    status.value = `Org creation failed: ${describe(err)}`
  }
}

// --- Recipes ---
const recipes = ref<
  Array<{ id: string; title: string; ingredients: string[]; steps: string[] }>
>([])

const newRecipe = ref({
  title: '',
  ingredients: '',
  steps: '',
})

/*
 * What the quota counted, as the server counted it. `recipes.length` is every
 * recipe ever created; the quota counts this month only. Printed as
 * "N/10 this month", the first read "10/10" all of the next month while the
 * quota had reset — the label described the window, not what was loaded.
 */
const quota = ref<{ used: number; limit: number; periodStart: string } | null>(null)

const quotaLabel = computed(() => {
  if (!quota.value) return ''
  const since = new Date(quota.value.periodStart).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
  })
  return `${quota.value.used}/${quota.value.limit} created since ${since}`
})

async function refreshRecipes() {
  status.value = ''
  try {
    const res = (await api.listRecipes()) as {
      recipes: Array<{
        id: string
        title: string
        ingredients: string[]
        steps: string[]
      }>
      quota: { used: number; limit: number; periodStart: string }
    }
    recipes.value = res.recipes
    quota.value = res.quota
  } catch (err) {
    status.value = `Load failed: ${describe(err)}`
  }
}

async function submitRecipe() {
  status.value = ''
  try {
    await api.createRecipe({
      title: newRecipe.value.title,
      ingredients: newRecipe.value.ingredients
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      steps: newRecipe.value.steps
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    })
    newRecipe.value = { title: '', ingredients: '', steps: '' }
    await refreshRecipes()
  } catch (err) {
    const e = err as { status?: number; body?: { error?: string; limit?: number } }
    if (e.status === 429) {
      status.value = `Quota exhausted (limit ${e.body?.limit ?? '?'} recipes/month)`
    } else {
      status.value = `Create failed: ${describe(err)}`
    }
  }
}

function logout() {
  api.logout().catch(() => {})
  storage.setToken(null)
  storage.setOrgId(null)
  step.value = 'auth'
}

function describe(err: unknown): string {
  const e = err as { status?: number; body?: unknown; message?: string }
  if (e.body) return JSON.stringify(e.body)
  return e.message ?? String(err)
}

onMounted(async () => {
  if (storage.getToken()) {
    try {
      await api.me()
      await goAfterAuth()
    } catch {
      storage.setToken(null)
      storage.setOrgId(null)
    }
  }
})
</script>

<template>
  <div class="page">
    <header>
      <h1>Recipes — demo kernel flow</h1>
      <p class="hint">
        Exercises auth → org → tenant DB → quota engine (10 recipes/month).
      </p>
      <button v-if="step === 'recipes'" class="logout" @click="logout">
        Log out
      </button>
    </header>

    <!-- Step 1 — Auth -->
    <section v-if="step === 'auth'" class="card">
      <h2>{{ isRegister ? 'Register' : 'Log in' }}</h2>
      <form @submit.prevent="doAuth">
        <label>
          Email
          <input v-model="email" type="email" required />
        </label>
        <label>
          Password
          <input v-model="password" type="password" required minlength="8" />
        </label>
        <label v-if="isRegister">
          Full name
          <input v-model="fullName" type="text" />
        </label>
        <button type="submit">
          {{ isRegister ? 'Create account' : 'Log in' }}
        </button>
        <button type="button" class="link" @click="isRegister = !isRegister">
          {{ isRegister ? 'I have an account' : 'Create an account' }}
        </button>
      </form>
    </section>

    <!-- Step 2 — Org creation -->
    <section v-else-if="step === 'pickOrg'" class="card">
      <h2>Create your organization</h2>
      <p class="hint">You need an org to host recipes. One per tenant DB.</p>
      <form @submit.prevent="createOrg">
        <label>
          Name
          <input v-model="orgName" type="text" required />
        </label>
        <label>
          Slug
          <input
            v-model="orgSlug"
            type="text"
            required
            pattern="[a-z0-9-]+"
            title="lowercase, hyphens only"
          />
        </label>
        <button type="submit">Create org</button>
      </form>
    </section>

    <!-- Step 3 — Recipes CRUD -->
    <section v-else class="card">
      <h2>Your recipes ({{ recipes.length }})</h2>
      <p v-if="quota" class="quota">Monthly quota: {{ quotaLabel }}</p>

      <form @submit.prevent="submitRecipe" class="form-recipe">
        <label>
          Title
          <input v-model="newRecipe.title" type="text" required />
        </label>
        <label>
          Ingredients (one per line)
          <textarea v-model="newRecipe.ingredients" rows="3" required></textarea>
        </label>
        <label>
          Steps (one per line)
          <textarea v-model="newRecipe.steps" rows="3" required></textarea>
        </label>
        <button type="submit">Add recipe</button>
      </form>

      <ul v-if="recipes.length > 0" class="list">
        <li v-for="r in recipes" :key="r.id" class="recipe">
          <h3>{{ r.title }}</h3>
          <p class="meta">{{ r.ingredients.length }} ingredients · {{ r.steps.length }} steps</p>
        </li>
      </ul>
      <p v-else class="hint">No recipes yet. Create your first one above.</p>
    </section>

    <p v-if="status" class="status">{{ status }}</p>
  </div>
</template>

<style scoped>
.page {
  max-width: 640px;
  margin: 2rem auto;
  font-family: system-ui, sans-serif;
  color: #0f172a;
  padding: 0 1rem;
}
header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}
header h1 {
  margin: 0;
  font-size: 1.5rem;
}
.hint {
  margin: 0.25rem 0 0;
  color: #64748b;
  font-size: 0.875rem;
}
.card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1rem;
}
.card h2 {
  margin: 0 0 1rem;
  font-size: 1.125rem;
}
label {
  display: block;
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
  color: #475569;
}
input,
textarea {
  display: block;
  width: 100%;
  margin-top: 0.25rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font: inherit;
}
button {
  padding: 0.5rem 1rem;
  background: #0f172a;
  color: white;
  border: 0;
  border-radius: 6px;
  font: inherit;
  cursor: pointer;
}
button.link {
  background: transparent;
  color: #2563eb;
  padding: 0.5rem 0;
  margin-left: 0.5rem;
}
.logout {
  background: transparent;
  color: #475569;
  border: 1px solid #cbd5e1;
}
.form-recipe {
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
}
.list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.recipe {
  padding: 0.75rem 0;
  border-bottom: 1px solid #f1f5f9;
}
.recipe:last-child {
  border-bottom: 0;
}
.recipe h3 {
  margin: 0;
  font-size: 1rem;
}
.recipe .meta {
  margin: 0.25rem 0 0;
  font-size: 0.8125rem;
  color: #64748b;
}
.status {
  margin: 1rem 0;
  padding: 0.75rem;
  background: #fef3c7;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #92400e;
}
</style>
