#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative } from 'node:path'
import ts from 'typescript'
import { walkFiles, sfcScript, sfcTemplateAst } from './audit/files.mjs'
import { entryPoints, layer } from './audit/project.mjs'

/**
 * Ce qui casse au MONTAGE, et ce que l'utilisateur voit alors.
 *
 * Trois vérifications, une seule panne : l'écran qui ment pendant qu'il se
 * peint. Les deux premières visent celui qui meurt sans le dire ; la troisième
 * celui qui survit en affichant ce que personne n'a écrit.
 *
 * ── 1. Un `watch` immédiat qui lit une liaison déclarée plus bas ─────────
 *
 * `CLAUDE.md` porte l'incident depuis le 2026-09-04, dans la liste de ce que
 * les tests unitaires ne voient pas : « un `const` lu dans un `watch`
 * `{ immediate: true }` déclaré au-dessus de lui — l'écran plantait au montage
 * pendant que `typecheck` et `build` restaient verts ».
 *
 * C'est la zone morte temporelle de `const` et `let`. Dans un `<script setup>`,
 * l'ordre d'écriture EST l'ordre d'exécution, et `{ immediate: true }` fait
 * courir la source et le gestionnaire tout de suite, à la ligne où ils sont
 * écrits. Une liaison déclarée vingt lignes plus bas n'existe pas encore :
 * `ReferenceError`, au montage, en production.
 *
 * Rien ne l'attrape. TypeScript ne suit pas l'ordre d'exécution à travers un
 * appel de fonction : `watch(source, handler)` reçoit deux closures, et pour
 * lui elles pourraient courir n'importe quand. `build` compile. Le composant
 * ne casse qu'une fois monté — donc seulement dans un test qui le monte
 * (`pnpm test:admin`) ou dans un navigateur.
 *
 * C'est aussi, exactement, l'astuce 39 de *Vue Tips Collection* (« Structuring
 * composables » : refs, puis calculs, puis watchers IMMÉDIATS, puis watchers,
 * puis cycle de vie, puis méthodes — « parce que ça suit l'ordre d'exécution
 * du code »). Le livre donne un ordre complet ; on n'en vérifie que le NOYAU
 * CHECKABLE, celui dont la violation plante. Le reste est une convention de
 * lecture, et une convention de lecture ne s'audite pas sans crier faux.
 *
 * Mesuré avant d'être écrit : 14 `watch`/`watchEffect` immédiats dans le
 * front, **0 en faute aujourd'hui**. Un garde-fou à zéro violation n'est pas
 * un garde-fou inutile — c'est celui d'une panne déjà payée, dont le prix
 * était un écran mort et une demi-journée à comprendre pourquoi le vert
 * mentait.
 *
 * La PREMIÈRE version de ce détecteur criait faux 5 fois sur 5 : elle
 * recensait toutes les déclarations du fichier, closures comprises, et
 * signalait le `const res = await …` local au corps du gestionnaire. Seul le
 * NIVEAU SUPÉRIEUR du bloc `<script>` compte — c'est le seul endroit où
 * l'ordre d'écriture est l'ordre d'exécution.
 *
 * ── 2. L'application déclare `app.config.errorHandler` ───────────────────
 *
 * Vue attrape ce qui lève pendant un rendu, un `watch` ou un crochet, et sans
 * gestionnaire il l'écrit dans une console que personne n'ouvre. Mesuré :
 * `config.errorHandler` apparaissait **0 fois** dans tout le dépôt. Un écran
 * à moitié peint se lit comme un écran lent, et on attend.
 *
 * Une PRÉSENCE et non une forme : l'audit vérifie que l'application en déclare
 * un, pas ce qu'il en fait. Ce qu'il en fait est `reportRenderFailure`, et
 * c'est son test qui le tient.
 *
 * Il cherche dans TOUTE l'application, pas seulement dans le point d'entrée.
 * La première version exigeait la ligne dans `main.ts`, et elle a eu tort le
 * jour où une règle d'architecture — « un écran demande au conteneur, pas à un
 * adaptateur » — a rendu cet endroit interdit : le gestionnaire a besoin du
 * journal, qui vient d'un adaptateur. Il vit donc dans la racine de
 * composition, seule exemptée, et c'est le bon endroit. Un garde qui impose un
 * FICHIER plutôt qu'un FAIT finit par contredire un autre garde.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Une liaison lue par un `computed` évalué immédiatement, une fonction appelée
 * au niveau supérieur avant sa déclaration — même zone morte, autre porte. Le
 * détecteur ne connaît que `watch` et `watchEffect` parce que ce sont les deux
 * qui ont coûté, et qu'un détecteur qui tenterait tout l'ordre d'exécution
 * d'un `<script setup>` crierait faux avant d'avoir servi.
 *
 * Il ne voit pas non plus une liaison importée ou déclarée dans un composable :
 * `import` est hissé, un composable court à l'appel. Ni l'une ni l'autre n'a
 * de zone morte, et les signaler serait le premier faux positif.
 *
 * ── 3. Des accolades dans un attribut STATIQUE ───────────────────────────
 *
 * `label="Entrées · {{ windowLabel }}"` n'interpole rien. Vue ne lit les
 * moustaches que dans le TEXTE ; dans un attribut, il faut `v-bind`. Le
 * compilateur ne s'en plaint pas — il passe la chaîne telle quelle — et
 * l'écran affiche les accolades à la personne.
 *
 * Trouvé le 2026-09-11 sur le cockpit du livre de caisse : deux cartes sur
 * quatre annonçaient « Entrées · {{ windowLabel }} » et « Sorties ·
 * {{ windowLabel }} », en production. `typecheck`, `build`, les 149 montages
 * d'écran et `audit:ux` étaient verts : un attribut statique est valide, la
 * carte reçoit bien une chaîne, et aucun de ces gardes ne lit ce que la chaîne
 * DIT. C'est la moitié du dépôt que `CLAUDE.md` décrit déjà — « un tooltip
 * peint derrière un en-tête collant », la panne qu'aucune vérification
 * statique ne voyait.
 *
 * Le détecteur passe par l'ARBRE du gabarit, pas par une expression
 * régulière : la distinction entre attribut statique (type 6) et directive
 * (type 7) est précisément ce que le compilateur a déjà tranché, et la refaire
 * à la main sur du texte est la façon de crier faux sur `class="x">{{ y }}`.
 *
 * Mesuré avant d'être écrit : 2 sites dans tout le dépôt, 2 vrais, 0 faux.
 */

/* Les racines et les points d'entrée viennent du profil : ce garde-fou ne
   connaît que des RÔLES, et change donc de dépôt sans être rouvert. */
const SCANNED = [...layer('display'), ...layer('domain')]
const ENTRY_POINTS = entryPoints()

/**
 * Les liaisons `const`/`let` du NIVEAU SUPÉRIEUR, avec leur position.
 *
 * Le niveau supérieur seulement : dans une closure, la déclaration court quand
 * la closure court, et l'ordre du fichier ne dit plus rien.
 */
function topLevelBindings(source) {
  const bindings = new Map()
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name)) bindings.set(declaration.name.text, declaration.getStart())
    }
  }
  return bindings
}

/** L'appel court-il DÈS sa ligne ? `watchEffect` toujours, `watch` sur `immediate`. */
function runsImmediately(call) {
  if (!ts.isIdentifier(call.expression)) return false
  if (call.expression.text === 'watchEffect') return true
  if (call.expression.text !== 'watch') return false
  const options = call.arguments[2]
  if (!options || !ts.isObjectLiteralExpression(options)) return false
  return options.properties.some(
    (property) =>
      ts.isPropertyAssignment(property) &&
      property.name.getText() === 'immediate' &&
      property.initializer.kind === ts.SyntaxKind.TrueKeyword
  )
}

/** Les arguments qui courent tout de suite : la source, et le gestionnaire. */
function immediateArguments(call) {
  return call.expression.text === 'watchEffect' ? call.arguments.slice(0, 1) : call.arguments.slice(0, 2)
}

const failures = []
let files = 0
let immediateWatches = 0

for (const file of walkFiles(SCANNED, { extensions: ['.ts', '.vue'] })) {
  const script = file.endsWith('.vue')
    ? sfcScript(file)
    : { code: readFileSync(file, 'utf8'), lineOffset: 0 }
  if (!script) continue
  files++

  const source = ts.createSourceFile(file, script.code, ts.ScriptTarget.Latest, true)
  const bindings = topLevelBindings(source)

  const visit = (node) => {
    if (ts.isCallExpression(node) && runsImmediately(node)) {
      immediateWatches++
      const callStart = node.getStart()
      const late = new Set()
      const scan = (child) => {
        /* `objet.propriete` : seul `objet` est une liaison, `propriete` n'en
           est pas une — sans ça, un `.value` suffirait à faire crier. */
        if (ts.isPropertyAccessExpression(child)) return scan(child.expression)
        if (ts.isIdentifier(child)) {
          const declaredAt = bindings.get(child.text)
          if (declaredAt !== undefined && declaredAt > callStart) late.add(child.text)
        }
        ts.forEachChild(child, scan)
      }
      immediateArguments(node).forEach(scan)
      if (late.size > 0) {
        const line = source.getLineAndCharacterOfPosition(callStart).line + 1 + script.lineOffset
        failures.push(
          `${relative(process.cwd(), file)}:${line} — lit ${[...late]
            .map((name) => `\`${name}\``)
            .join(', ')}, déclaré(s) plus bas : ReferenceError au montage`
        )
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}

/* `NodeTypes.ATTRIBUTE`, tel que le compilateur le numérote. Le paquet qui
   l'exporte, `@vue/compiler-dom`, n'est pas une dépendance de la racine ;
   `@vue/compiler-sfc` en est une et ne le réexporte pas. */
const STATIC_ATTRIBUTE = 6

let attributes = 0

for (const file of walkFiles(SCANNED, { extensions: ['.vue'] })) {
  const ast = sfcTemplateAst(file)
  if (!ast) continue

  const visitNode = (node) => {
    for (const prop of node.props ?? []) {
      if (prop.type !== STATIC_ATTRIBUTE) continue
      attributes++
      if (!prop.value?.content.includes('{{')) continue
      failures.push(
        `${relative(process.cwd(), file)}:${prop.loc.start.line} — \`${prop.name}\` porte ` +
          `des accolades dans un attribut statique : elles s'afficheront telles quelles`
      )
    }
    for (const child of node.children ?? []) {
      if (child && typeof child === 'object') visitNode(child)
    }
  }
  visitNode(ast)
}

/* Un audit vert sur zéro fichier est le faux vert le plus courant qui soit. */
if (files === 0 || attributes === 0) {
  console.error(`✗ Aucun fichier lu dans ${SCANNED.join(', ')} — le chemin est-il le bon ?`)
  process.exit(1)
}

for (const entry of ENTRY_POINTS) {
  if (!existsSync(entry)) {
    failures.push(`${entry} est introuvable — le point d'entrée a-t-il changé de nom ?`)
    continue
  }
  /* La racine de l'application qui porte ce point d'entrée : le gestionnaire
     peut vivre n'importe où sous elle, et c'est la composition qui est le bon
     endroit depuis que le point d'entrée n'a plus le droit d'importer un
     adaptateur. */
  const root = dirname(entry)
  const declared = walkFiles([root], { extensions: ['.ts', '.vue'] }).some((file) =>
    /config\.errorHandler\s*=/.test(readFileSync(file, 'utf8'))
  )
  if (!declared) {
    failures.push(
      `aucun fichier de ${root} ne déclare \`app.config.errorHandler\` : un écran ` +
        `qui casse en plein rendu ne le dira à personne`
    )
  }
}

console.log(
  `🚀 Montage — ${files} fichiers lus, ${immediateWatches} watch/watchEffect immédiats, ` +
    `${attributes} attributs statiques, ${ENTRY_POINTS.length} points d'entrée`
)

if (failures.length === 0) {
  console.log(
    "\n✅ Rien ne se lit avant d'exister, rien n'affiche ses accolades, et ce qui\n" +
      '   casse le dit.'
  )
  process.exit(0)
}

for (const failure of failures) console.error(`  ✗ ${failure}`)
/* Le conseil suit l'écart : deux moitiés, deux gestes, et un conseil qui ne
   correspond pas à ce qu'on vient de lire fait douter du rouge entier. */
const advice = []
if (failures.some((failure) => failure.includes('ReferenceError'))) {
  advice.push(
    "Une liaison lue par un watch immédiat se DÉCLARE au-dessus de lui : dans un\n" +
      "  <script setup>, l'ordre d'écriture est l'ordre d'exécution.\n" +
      '  Voir .claude/reading/vue-tips-collection.md, astuce 39.'
  )
}
if (failures.some((failure) => failure.includes('accolades'))) {
  advice.push(
    'Un attribut n\'interpole pas : `label="A · {{ x }}"` devient\n' +
      '  `:label="`A · ${x}`"`. Les moustaches ne valent que dans le texte.'
  )
}
if (failures.some((failure) => failure.includes('errorHandler'))) {
  advice.push(
    "Le point d'entrée branche `app.config.errorHandler` sur `reportRenderFailure`\n" +
      '  (@saas-blueprint/shared) — une ligne, et un écran mort cesse de mourir\n' +
      '  en silence.'
  )
}
console.error(`\n${failures.length} écart(s).\n  ${advice.join('\n\n  ')}`)
process.exit(1)
