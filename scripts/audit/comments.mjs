/**
 * Compter la prose d'un script — une fois, pour les deux audits qui en ont besoin.
 *
 * `audit:comments` mesure le coût de lecture d'un écran ; `audit:components`
 * mesure combien de raisons de changer un fichier il porte. Le second doit
 * DÉFALQUER la prose : sans ça, retirer cent lignes de commentaire fait passer
 * un fichier sous son seuil de taille alors que sa structure n'a pas bougé
 * d'une ligne. C'est arrivé le 2026-09-09 sur `CashbookView`, et le cliquet a
 * annoncé une dette soldée qui ne l'était pas.
 *
 * Extrait ici plutôt que recopié : deux compteurs de commentaires finiraient
 * par compter différemment, et c'est la classe de défaut que la moitié de ces
 * audits existent pour attraper.
 *
 * Lecture ligne à ligne et non par expression régulière : une expression
 * régulière ne distingue pas un début de bloc écrit dans une CHAÎNE d'un vrai
 * commentaire, et ce dépôt s'est déjà brûlé sur un remplacement textuel.
 */

/** Les blocs de commentaire d'un script, avec leur étendue en lignes. */
export function commentBlocks(code) {
  const blocks = []
  let current = null
  code.split('\n').forEach((line, index) => {
    const text = line.trim()
    if (current !== null) {
      if (text.includes('*/')) {
        blocks.push({ start: current, end: index })
        current = null
      }
      return
    }
    if (!text.startsWith('/*')) return
    if (text.includes('*/')) blocks.push({ start: index, end: index })
    else current = index
  })
  return blocks
}

/**
 * Le total des lignes commentées, et la plus longue d'un seul tenant.
 *
 * `total` compte les blocs ET les `//` isolés ; `longest` ne regarde que les
 * blocs, parce que c'est le chapitre qu'on saute qui coûte, pas la note d'une
 * ligne au fil du code.
 */
export function commentLines(code) {
  const blocks = commentBlocks(code)
  const inBlock = new Set()
  for (const block of blocks) {
    for (let line = block.start; line <= block.end; line++) inBlock.add(line)
  }
  const singles = code
    .split('\n')
    .filter((line, index) => !inBlock.has(index) && line.trim().startsWith('//')).length
  return {
    total: inBlock.size + singles,
    longest: blocks.reduce((max, block) => Math.max(max, block.end - block.start + 1), 0),
  }
}

/** Les lignes qui portent du CODE : ni prose, ni lignes vides. */
export function codeLines(code) {
  const blank = code.split('\n').filter((line) => line.trim() === '').length
  return code.split('\n').length - commentLines(code).total - blank
}
