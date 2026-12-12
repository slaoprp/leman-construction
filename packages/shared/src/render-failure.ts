/**
 * Ce qu'on dit quand un écran casse en plein rendu.
 *
 * Vue attrape les erreurs levées pendant un rendu, un `watch` ou un crochet de
 * cycle de vie et, sans `app.config.errorHandler`, se contente de les écrire
 * dans une console que personne n'ouvre en production. L'écran reste blanc,
 * ou à moitié peint, et se lit comme un écran lent : on attend.
 *
 * Porté de Diagflows, où `config.errorHandler` apparaissait 0 fois dans tout
 * le dépôt. Ici aussi, dans les cinq applications. `audit:mount` exige
 * désormais que chacune en déclare un.
 *
 * Il ne répare pas, il nomme : Vue a déjà interrompu le rendu quand on arrive
 * ici, et un rendu relancé sur le même état casserait en boucle.
 *
 * Ce qu'il ne voit pas : une promesse rejetée hors du cycle de vie de Vue
 * (`void quelquechose()` dans un clic) ne passe pas par là — c'est
 * `unhandledrejection`, un autre garde-fou.
 */

export type RenderFailureLog = (message: string, details: Record<string, unknown>) => void

/** Le message d'un échec de rendu, tel qu'il part dans le journal. */
export function renderFailureMessage(where: string): string {
  return `Un écran a cessé de se peindre (${where}) — ce que l'utilisateur voit est incomplet, pas vide.`
}

/**
 * Journalise un échec de rendu, et rend le message écrit.
 *
 * `where` est ce que Vue dit de l'origine (`render function`, `watcher
 * callback`, `setup function`…) : c'est lui qui distingue un gabarit qui lit
 * un `undefined` d'un `watch` immédiat parti trop tôt.
 */
export function reportRenderFailure(
  error: unknown,
  where: string,
  log: RenderFailureLog
): string {
  const message = renderFailureMessage(where)
  log(message, {
    where,
    /* On lève aussi des chaînes et des objets : `String(objet)` rendrait
       « [object Object] », soit exactement rien. */
    cause: error instanceof Error ? error.message : JSON.stringify(error),
    stack: error instanceof Error ? error.stack : undefined,
  })
  return message
}
