#!/usr/bin/env node
import { relative } from 'node:path'
import ts from 'typescript'
import { walkFiles, sfcScript } from './audit/files.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'
import { layer } from './audit/project.mjs'

/**
 * Un échec qui devient un vide.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * `ClientsView.vue` porte les deux moitiés de l'histoire, à quarante lignes
 * d'écart. En bas, `loadContactTypes` a été réparé, et son commentaire dit
 * pourquoi : « Un `catch` muet laissait l'écran avec "Toutes" et "Favoris" et
 * rien d'autre, ce qui se lit comme un cabinet qui n'aurait aucun type. »
 * Juste au-dessus, `loadPrestations` fait exactement la même chose et se tait
 * toujours — `prestations.value = []`, et la grille tarifaire annonce qu'il
 * n'y a rien à tarifer.
 *
 * C'est le 2026-09-04 recommencé : `waitForTenant` réparé dans
 * `invitation.spec.ts` le matin, laissé mot pour mot dans `billing.spec.ts`
 * l'après-midi. La leçon était déjà écrite. Elle n'a pas été relue.
 *
 * L'en-tête de `ScreenState.vue` la dit une troisième fois : « l'erreur passe
 * AVANT le vide : une requête qui a échoué laisse une liste vide, et
 * l'annoncer comme "aucun bâtiment" serait un mensonge ». Trois écritures de
 * la même règle dans le dépôt, et sept endroits qui ne l'appliquent pas. Un
 * conseil rivalise pour l'attention et perd parfois. Une vérification, non.
 *
 * ── Pourquoi rien ne le voyait ───────────────────────────────────────────
 *
 * `typecheck` est vert : un `catch` vide est du TypeScript parfaitement légal.
 * `test:admin` monte l'écran et le trouve joli : il l'observe dans le cas
 * passant. `audit:ux` croit le code — un bouton branché sur `loadPrestations`
 * est vivant, même quand la fonction avale son refus. Et `audit:fixtures`
 * vérifie que l'écran DEMANDE au conteneur, jamais ce qu'il fait quand le
 * conteneur refuse.
 *
 * Le défaut vit entre le refus du serveur et ce que l'écran en montre, et
 * c'est un endroit qu'aucun test unitaire ne visite : chaque moitié est juste
 * de son côté.
 *
 * ── La règle étroite, et les trois qu'elle a remplacées ──────────────────
 *
 * La première version cherchait « un `catch` qui ne prévient personne » :
 * pas de message, pas de `refusal`, pas de `throw`. Elle a signalé treize
 * endroits dont **quatre étaient faux** — un écran qui pose `state.value =
 * "invalide"`, un `return { ok: false, reason: "refused" }`, un `return
 * fail(…)`, une synchronisation qui compte ses échecs et les consigne dans la
 * boîte d'envoi. Tous prévenaient quelqu'un, autrement que la mesure ne
 * savait le lire. Quatre faux sur treize, c'est le taux qui a fait rejeter la
 * première version d'`audit:ux` : un audit qui crie faux cesse d'être lu.
 *
 * Ce qui survit est structurel, et se lit sans jugement : **le `catch` dont le
 * seul effet est d'écrire une valeur VIDE.** `[]`, `new Map()`, `null`, `""`,
 * un bloc sans une instruction. C'est la phrase de `ScreenState.vue`, rendue
 * exécutable : l'échec prend la forme de l'absence, et les deux appellent des
 * gestes opposés — réessayer, ou créer.
 *
 * Chaque `catch` reçoit donc un verdict :
 *
 *   • **parlant**  — il fait autre chose que vider : un message, un refus
 *                    rendu à l'appelant, un compteur, une relance.
 *   • **assumé**   — il vide, et un commentaire dit pourquoi. Une valeur
 *                    illisible traitée comme absente, un stockage refusé en
 *                    navigation privée : vider est parfois la bonne réponse,
 *                    à condition d'être une décision et pas un oubli.
 *   • **muet**     — il vide, et rien ne l'explique. L'écran ment.
 *
 * Un score unique récompenserait le commentaire creux : deux lignes de bruit
 * au-dessus d'un `catch` vide, et la note remonte. Avec trois compteurs tenus
 * séparément et un cliquet sur chacun, passer de « parlant » à « assumé » fait
 * monter `assumé` et échoue tout autant que passer à « muet ». Rien ne se
 * dégrade en silence, et une amélioration non consignée est une amélioration
 * qu'on peut défaire demain — c'est le patron d'`audit:ux`, pour la même
 * raison.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Il croit le code, comme `audit:ux`. Un `catch` qui pose `error.value` est
 * parlant même si aucun gabarit ne rend jamais cette valeur — ça, c'est ce que
 * `test:admin` et [[conformite-maquette]] devraient attraper, et un jour un
 * parcours au clic. Ne jamais lire son vert comme « toute panne se voit ».
 *
 * Il ne voit pas non plus l'échec PARTIELLEMENT traité, et c'est le prix
 * assumé de la règle étroite : `LoginView` lit le refus, en traite un cas
 * (`MULTIPLE_ORGANIZATIONS`) et laisse tomber tous les autres — l'utilisateur
 * clique « Se connecter » et rien ne bouge. Le `catch` n'écrit pas de vide,
 * donc il compte comme parlant. Élargir la règle pour l'attraper ramènerait
 * les quatre faux positifs ; celui-là reste au jugement, et à `/bug`.
 *
 * Il ne lit pas non plus le serveur. Un refus d'API sans code lisible par la
 * machine est la même faute d'un étage plus bas ; elle a sa propre règle dans
 * `CLAUDE.md` et mérite sa propre mesure, pas d'être noyée ici.
 */

/* Le front, et lui seul : c'est là que l'échec se voit ou ne se voit pas. */
/* Les racines viennent du profil (`.claude/project.json`) : ce garde-fou ne
   connaît que des RÔLES, et change de dépôt sans être rouvert. */
const SCANNED = [...layer('display'), ...layer('domain'), ...layer('adapters')]
const BASELINE = 'scripts/silence-baseline.json'

/** Les constructeurs qui fabriquent un contenant vide — un `[]` qui s'ignore. */
const EMPTY_CONSTRUCTORS = new Set(['Map', 'Set', 'WeakMap', 'WeakSet', 'Array'])

/** Une valeur qui ne dit rien : le vide sous toutes ses écritures. */
function isEmptyValue(node) {
  if (!node) return true
  if (node.kind === ts.SyntaxKind.NullKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return true
  if (ts.isIdentifier(node) && node.text === 'undefined') return true
  if (ts.isArrayLiteralExpression(node)) return node.elements.length === 0
  if (ts.isObjectLiteralExpression(node)) return node.properties.length === 0
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text === ''
  if (ts.isNumericLiteral(node)) return node.text === '0'
  if (ts.isNewExpression(node)) {
    return (
      ts.isIdentifier(node.expression) &&
      EMPTY_CONSTRUCTORS.has(node.expression.text) &&
      (node.arguments?.length ?? 0) === 0
    )
  }
  return false
}

/**
 * Ce `catch` ne fait-il QUE vider ?
 *
 * Un bloc sans une instruction vide déjà : il laisse la valeur précédente ou
 * l'initiale, et personne n'apprend rien. Sinon, chaque instruction doit être
 * une écriture de vide. Une seule qui fait autre chose rend le bloc parlant.
 */
function onlyEmpties(block) {
  if (block.statements.length === 0) return true
  return block.statements.every((statement) => {
    if (ts.isReturnStatement(statement)) return isEmptyValue(statement.expression)
    if (
      ts.isExpressionStatement(statement) &&
      ts.isBinaryExpression(statement.expression) &&
      statement.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken
    ) {
      return isEmptyValue(statement.expression.right)
    }
    if (ts.isVariableStatement(statement)) {
      return statement.declarationList.declarations.every((d) => isEmptyValue(d.initializer))
    }
    return false
  })
}

/**
 * La trace d'une décision — un commentaire, et à portée de l'œil.
 *
 * Dans le `catch`, ou juste avant le `try` qui le porte. Pas plus loin : le
 * bloc de documentation d'une fonction parle du cas passant, et `BuildingsView`
 * a montré ce que ça donne — la raison du silence était écrite quinze lignes
 * plus haut, sur la déclaration des `ref`, et personne relisant le `catch` ne
 * la voyait.
 */
function hasComment(clause, text) {
  const inside = (position) => (ts.getLeadingCommentRanges(text, position) ?? []).length > 0
  const block = clause.block
  const explained =
    block.statements.length === 0
      ? inside(block.getStart() + 1)
      : block.statements.some((statement) => inside(statement.getFullStart())) ||
        inside(block.statements.at(-1).getEnd())
  return explained || inside(clause.parent.getFullStart())
}

const details = {}
const counts = {}
const totals = { speaking: 0, declared: 0, mute: 0 }
for (const file of walkFiles(SCANNED)) {
  const script = sfcScript(file)
  if (!script) continue
  const ast = ts.createSourceFile(file, script.code, ts.ScriptTarget.Latest, true)
  const found = []
  const visit = (node) => {
    if (ts.isCatchClause(node)) {
      const verdict = !onlyEmpties(node.block)
        ? 'speaking'
        : hasComment(node, script.code)
          ? 'declared'
          : 'mute'
      const line = ast.getLineAndCharacterOfPosition(node.getStart()).line + 1 + script.lineOffset
      found.push({ line, verdict, snippet: node.block.getText().replace(/\s+/g, ' ').slice(0, 72) })
    }
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(ast, visit)
  if (!found.length) continue
  const key = relative(process.cwd(), file)
  const record = {
    speaking: found.filter((f) => f.verdict === 'speaking').length,
    declared: found.filter((f) => f.verdict === 'declared').length,
    mute: found.filter((f) => f.verdict === 'mute').length,
  }
  for (const kind of ['speaking', 'declared', 'mute']) totals[kind] += record[kind]
  counts[key] = record
  details[key] = found
    .filter((f) => f.verdict !== 'speaking')
    .map((f) => `${String(f.line).padStart(4)}  ${f.verdict.padEnd(9)} ${f.snippet}`)
}

reportAndRatchet({
  title: '🔇 Silence — ce que l’application fait quand une lecture échoue',
  script: 'audit:silence',
  baseline: BASELINE,
  counts,
  detail: (file) => details[file],
  summary: `Total : ${totals.speaking} parlant(s) · ${totals.declared} assumé(s) · ${totals.mute} muet(s)`,
  onGrowth:
    "Un échec a cessé de se dire là où il se disait. S'il DOIT se taire, écrivez\n" +
    '  pourquoi dans le `catch` — un silence assumé est une décision.',
  /* Un `speaking` qui MONTE est une bonne nouvelle — un `catch` de plus qui
     prévient quelqu'un — et il doit quand même s'enregistrer. Un rouge dont le
     texte ne colle pas à ce qui s'est passé se relit de travers, puis cesse
     d'être lu. C'est arrivé à ce script même, le jour où il a été écrit. */
  reframe: (worse) =>
    worse.every((line) => line.includes('speaking'))
      ? 'Progrès à enregistrer — un `catch` de plus prévient quelqu’un :'
      : null,
})
