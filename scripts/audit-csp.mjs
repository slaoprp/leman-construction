#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Ce que l'application charge, la politique de contenu l'autorise.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * En production, le back-office écrivait ceci dans la console de chaque
 * utilisateur, à chaque chargement :
 *
 *     Loading the stylesheet 'https://fonts.googleapis.com/css2?family=…'
 *     violates the following Content Security Policy directive:
 *     "style-src 'self' 'unsafe-inline'". The action has been blocked.
 *
 * Toute l'application s'affichait dans la police de secours. Les largeurs de
 * la maquette sont calées sur Inter Tight — la version mobile a embarqué ses
 * polices précisément parce que `proto:diff` mesurait jusqu'à quatre pixels
 * d'écart par étiquette sans elles.
 *
 * ── Pourquoi rien ne l'a vu ──────────────────────────────────────────────
 *
 * Les deux moitiés étaient justes, chacune de son côté. `fonts.css` importe
 * trois familles depuis Google Fonts, et c'est un choix assumé, écrit dans le
 * paquet du design system. Les en-têtes du back-office ferment tout ce qui
 * n'est pas `'self'`, et c'est la ligne qui transforme une injection réussie
 * en script qui ne se charge pas. Le défaut vit ENTRE les deux, et il vit
 * dans deux dépôts de la même arborescence : la référence est dans
 * `packages/design-system`, la politique dans `apps/admin/public/_headers`.
 *
 * Aucune vérification ne pouvait le dire. `typecheck` ne lit pas un fichier
 * d'en-têtes ; `build` produit un paquet parfaitement valide ; les tests
 * d'écran montent dans `jsdom`, qui n'applique aucune CSP ; et `proto:diff`
 * mesure un navigateur local, où le développeur n'a pas ces en-têtes devant
 * lui — ils viennent de Cloudflare Pages, en production seulement.
 *
 * La vitrine, elle, nommait les deux hôtes depuis le début, avec la raison
 * écrite à côté. Le back-office a été écrit sur le même patron, sans elle.
 *
 * ── Ce qu'il vérifie ─────────────────────────────────────────────────────
 *
 * Une seule chose : toute origine étrangère que le code charge est nommée par
 * la directive qui la gouverne. Une origine chargée sans être autorisée est un
 * refus en production, et la console de l'utilisateur est le seul endroit où
 * ce refus se voit.
 *
 * ── La réciproque a été écrite, mesurée, et RETIRÉE ──────────────────────
 *
 * « Une origine autorisée que plus personne ne charge est une porte ouverte
 * pour rien » — la phrase est juste, la vérification ne l'était pas. Elle a
 * rendu trois trouvailles sur les trois applications, et les trois étaient
 * fausses : `fonts.gstatic.com` n'apparaît dans AUCUN fichier du dépôt. Il est
 * chargé par la feuille de `fonts.googleapis.com`, qui contient les
 * `@font-face` — un fichier distant que ce script ne peut pas ouvrir.
 *
 * Une ressource étrangère en charge d'autres, et une lecture statique ne voit
 * que le premier maillon. Trois sur trois faux : la règle est inexploitable
 * ici, exactement comme les replis `x || "Nom"` l'étaient pour
 * `audit:fixtures`. Ce qui reste ne se prononce que sur ce qu'il VOIT.
 *
 * ── Trois familles de références, et seulement trois ─────────────────────
 *
 * Mesuré sur les quatre applications avant d'écrire ce fichier : une feuille
 * de style externe (`@import url(…)`, `<link rel="stylesheet">`), un fichier
 * de police (`src: url(…)` dans un `@font-face`) et un script externe
 * (`<script src=…>`) se lisent sans ambiguïté — l'élément dit la directive.
 *
 * Ce qui a été mesuré et ÉCARTÉ : `connect-src`. Une adresse d'API vit dans
 * une variable d'environnement, dans un repli, dans un commentaire et dans un
 * exemple ; les extraire rend des dizaines de candidats dont la plupart ne
 * sont jamais appelés. Un audit qui crie faux cesse d'être lu, et
 * `audit:routes` couvre déjà le contrat client ↔ serveur.
 *
 *   pnpm audit:csp            compare les deux listes
 *   pnpm audit:csp --detail   dit qui charge quoi, fichier par fichier
 */

const ROOT = new URL('..', import.meta.url).pathname

/**
 * Les politiques du dépôt, chacune lue là où elle vit.
 *
 * `security_headers_middleware.ts` n'y est pas : l'API répond du JSON sous
 * `default-src 'none'` et ne charge aucune ressource. Une politique sans
 * document à protéger n'a rien à comparer.
 */
const POLICIES = [
  {
    label: 'Back-office',
    policy: 'apps/backoffice/index.html',
    read: (source) =>
      /<meta[^>]+http-equiv="Content-Security-Policy"[^>]+content="([^"]+)"/.exec(source)?.[1] ?? '',
    scan: ['apps/backoffice/index.html', 'apps/backoffice/src'],
  },
  {
    label: 'Coque desktop',
    policy: 'apps/desktop/src-tauri/tauri.conf.json',
    read: (source) => JSON.parse(source).app?.security?.csp ?? '',
    scan: ['apps/desktop/index.html', 'apps/desktop/src'],
  },
  {
    label: 'Mobile',
    policy: 'apps/mobile/index.html',
    read: (source) =>
      /<meta[^>]+http-equiv="Content-Security-Policy"[^>]+content="([^"]+)"/.exec(source)?.[1] ?? '',
    scan: ['apps/mobile/index.html', 'apps/mobile/src'],
  },
]

/** Une feuille de style externe : l'élément dit la directive. */
const STYLESHEET = [
  /@import\s+url\(\s*["']?(https?:\/\/[^"')\s]+)/g,
  /<link[^>]+rel=["']stylesheet["'][^>]*href=["'](https?:\/\/[^"']+)/g,
  /<link[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*rel=["']stylesheet["']/g,
]
/** Un fichier de police, à l'intérieur d'un `@font-face`. */
const FONT_FILE = /src:\s*url\(\s*["']?(https?:\/\/[^"')\s]+)/g
/** Un script étranger. */
const SCRIPT = /<script[^>]+src=["'](https?:\/\/[^"']+)/g

const KIND = {
  style: { directive: 'style-src', label: 'feuille de style' },
  font: { directive: 'font-src', label: 'fichier de police' },
  script: { directive: 'script-src', label: 'script' },
}

function filesIn(path) {
  const full = join(ROOT, path)
  let stat
  try {
    stat = statSync(full)
  } catch {
    return []
  }
  if (!stat.isDirectory()) return [path]
  return readdirSync(full).flatMap((name) => filesIn(join(path, name)))
}

const READABLE = /\.(css|html|vue|ts|js|mjs)$/

/**
 * Les origines qu'un fichier charge vraiment.
 *
 * `preconnect` et `dns-prefetch` ne chargent RIEN — ils ouvrent une connexion
 * d'avance. Les compter ferait exiger une autorisation pour une ressource que
 * personne ne demande.
 */
function referencesIn(path) {
  if (!READABLE.test(path)) return []
  const source = readFileSync(join(ROOT, path), 'utf8')
  const found = []
  const push = (kind, url) => {
    try {
      found.push({ kind, origin: new URL(url).origin, path })
    } catch {
      /* Une URL construite par morceaux — elle ne se juge pas ici. */
    }
  }
  for (const pattern of STYLESHEET) {
    pattern.lastIndex = 0
    for (const match of source.matchAll(pattern)) push('style', match[1])
  }
  FONT_FILE.lastIndex = 0
  for (const match of source.matchAll(FONT_FILE)) push('font', match[1])
  SCRIPT.lastIndex = 0
  for (const match of source.matchAll(SCRIPT)) push('script', match[1])
  return found
}

/** Les sources d'une directive, `default-src` en dernier recours. */
function sourcesFor(csp, directive) {
  const parts = csp.split(';').map((p) => p.trim()).filter(Boolean)
  const named = parts.find((p) => p.startsWith(`${directive} `) || p === directive)
  const fallback = parts.find((p) => p.startsWith('default-src '))
  const chosen = named ?? fallback ?? ''
  return chosen.split(/\s+/).slice(1)
}

function allows(sources, origin) {
  return sources.some((source) => {
    if (source === '*' || source === origin) return true
    if (source === `${origin}/`) return true
    if (!source.startsWith('http')) return false
    /* `https://*.exemple.com` couvre `https://api.exemple.com`. */
    if (source.includes('*')) {
      const pattern = new RegExp(`^${source.replace(/[.]/g, '\\.').replace(/\*/g, '[^.]+')}$`)
      return pattern.test(origin)
    }
    return false
  })
}

const detail = process.argv.includes('--detail')
const gaps = []
let scanned = 0

for (const policy of POLICIES) {
  let csp = ''
  try {
    csp = policy.read(readFileSync(join(ROOT, policy.policy), 'utf8'))
  } catch {
    /* Une politique absente n'est pas une politique vide : on le dit. */
  }
  if (!csp) {
    console.log(`  ${policy.label.padEnd(14)} — aucune politique lue dans ${policy.policy}`)
    continue
  }

  const references = policy.scan.flatMap(filesIn).flatMap(referencesIn)
  scanned += references.length

  const loaded = new Map()
  for (const reference of references) {
    const key = `${reference.kind} ${reference.origin}`
    if (!loaded.has(key)) loaded.set(key, { ...reference, files: [] })
    loaded.get(key).files.push(reference.path)
  }

  for (const [, reference] of loaded) {
    const { directive, label } = KIND[reference.kind]
    if (!allows(sourcesFor(csp, directive), reference.origin)) {
      gaps.push({
        policy: policy.label,
        line: `${reference.origin} — ${label} chargé(e) par ${reference.files[0]}`,
        directive,
      })
    }
  }

  if (detail) {
    console.log(`\n  ${policy.label} · ${policy.policy}`)
    if (!loaded.size) console.log('      (aucune ressource étrangère)')
    for (const [, reference] of loaded) {
      console.log(`      ${KIND[reference.kind].directive.padEnd(10)} ${reference.origin}`)
      for (const file of [...new Set(reference.files)]) console.log(`          ${file}`)
    }
  }
}

console.log(
  `\n  ${scanned} référence(s) étrangère(s) · ${POLICIES.length} politique(s)`
)

if (!gaps.length) {
  console.log('✅ Chaque ressource étrangère est nommée par la politique qui la gouverne.')
  process.exit(0)
}

console.error('\n✗ Une ressource sera REFUSÉE en production :')
for (const gap of gaps) console.error(`    ${gap.policy} — ${gap.directive} — ${gap.line}`)
console.error(
  '\n  Nommez l’hôte dans la directive, ou cessez de charger la ressource.\n' +
    '  La console de l’utilisateur est le seul endroit où ce refus se voit.'
)
process.exit(1)
