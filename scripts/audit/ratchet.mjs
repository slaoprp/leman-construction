import { readFileSync, writeFileSync } from 'node:fs'

/**
 * Le cliquet — une seule fois, pour tous les audits qui en portent un.
 *
 * ── Le contrat, et pourquoi il est symétrique ────────────────────────────
 *
 * Une référence versionnée dit l'état accepté. L'audit échoue quand un compte
 * MONTE — la dette croît — et il échoue aussi quand un compte BAISSE sans être
 * enregistré : une amélioration qu'on ne consigne pas est une amélioration
 * qu'on peut défaire demain sans que rien ne le dise. C'est le patron
 * d'`audit:ux`, et les quatre audits écrits ensuite l'avaient chacun recopié —
 * avec déjà des textes qui divergeaient.
 *
 * ── Ce que l'appelant garde ──────────────────────────────────────────────
 *
 * La MESURE et ses mots. Ce module ne sait pas ce qu'est un `catch` muet ni
 * une signature intervertible : il reçoit des comptes par fichier et les
 * messages à dire. Un cliquet générique qui essaierait aussi de formuler le
 * conseil rendrait des rouges interchangeables, et un rouge qu'on ne
 * distingue pas d'un autre est un rouge qu'on cesse de lire.
 */

/**
 * @param {object} options
 * @param {string} options.title       Ligne de titre du rapport.
 * @param {string} options.script      Le nom `pnpm` de l'audit, pour les conseils.
 * @param {string} options.baseline    Chemin du fichier de référence.
 * @param {Record<string, Record<string, number>>} options.counts  Comptes par fichier.
 * @param {(file: string) => string[]} [options.detail]  Lignes de détail d'un fichier.
 * @param {string} options.onGrowth    Ce qu'il faut comprendre quand un compte monte.
 * @param {string} [options.summary]   Ligne de total, déjà formatée.
 * @param {(worse: string[]) => string|null} [options.reframe]
 *        Rend un titre de remplacement quand une hausse est en réalité un
 *        progrès — `audit:silence` s'en sert : un `catch` de plus qui parle
 *        monte un compteur, et l'annoncer comme une régression ferait relire
 *        le rouge de travers, puis cesser de le lire.
 */
export function reportAndRatchet({
  title,
  script,
  baseline: baselinePath,
  counts,
  detail,
  onGrowth,
  summary,
  reframe,
}) {
  const writing = process.argv.includes('--write')
  const detailed = process.argv.includes('--detail')

  if (writing) {
    writeFileSync(baselinePath, `${JSON.stringify(counts, null, 2)}\n`)
    console.log(`✅ Référence écrite : ${baselinePath} (${Object.keys(counts).length} fichiers)`)
    process.exit(0)
  }

  console.log(`${title}\n`)
  for (const file of Object.keys(counts)) {
    console.log(`  ${file}`)
    if (detailed && detail) for (const line of detail(file)) console.log(`        ${line}`)
  }
  if (summary) console.log(`\n  ${summary}`)
  if (!detailed && detail) console.log('  Relancer avec --detail pour le détail.')

  let baseline
  try {
    baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
  } catch {
    console.error(
      `\n✗ Aucune référence. Écrivez-la une fois : pnpm ${script} --write\n` +
        `  Elle se versionne : c'est elle qui empêche l'état d'empirer.`
    )
    process.exit(1)
  }

  const worse = []
  const better = []
  const kinds = new Set()
  for (const record of [...Object.values(counts), ...Object.values(baseline)]) {
    for (const kind of Object.keys(record)) kinds.add(kind)
  }
  for (const file of new Set([...Object.keys(counts), ...Object.keys(baseline)])) {
    for (const kind of kinds) {
      const now = counts[file]?.[kind] ?? 0
      const then = baseline[file]?.[kind] ?? 0
      if (now > then) worse.push(`${file} — ${kind} : ${then} → ${now}`)
      if (now < then) better.push(`${file} — ${kind} : ${then} → ${now}`)
    }
  }

  if (worse.length) {
    const reframed = reframe?.(worse) ?? null
    console.error(`\n✗ ${reframed ?? 'Le cliquet recule :'}`)
    for (const line of worse) console.error(`    ${line}`)
    console.error(
      reframed
        ? `\n  Figez-le : pnpm ${script} --write`
        : `\n  ${onGrowth}\n  Si c'est délibéré et assumé : pnpm ${script} --write`
    )
    process.exit(1)
  }

  if (better.length) {
    console.error('\n✗ Le cliquet doit se resserrer :')
    for (const line of better) console.error(`    ${line}`)
    console.error(
      `\n  Dette soldée mais non enregistrée : figez le progrès avec\n` +
        `  pnpm ${script} --write, sinon rien n'empêchera d'y revenir demain.`
    )
    process.exit(1)
  }

  console.log('\n✅ Le cliquet tient.')
}
