/**
 * Les quatre états d'une lecture, et le seul vocabulaire qui les nomme.
 *
 * ── Pourquoi quatre, et pas deux booléens ────────────────────────────────
 *
 * L'écriture spontanée est `loading` plus `error`. Elle coûte deux valeurs
 * réactives par action — `loadingMissions`, `loadingMissionsError`,
 * `sendingInvitation`, `sendingInvitationError` — et elle ne sait pas dire le
 * quatrième cas : rien n'a encore été demandé. Le dépôt en porte 22 fichiers,
 * chacun avec sa nuance : `loading`, `sending`, `saving`, `busy`, `pending`.
 *
 * Surtout, deux booléens laissent exister des états qui n'ont pas de sens —
 * `loading` ET `error` vrais ensemble, ou `error` vrai avec des données
 * fraîches à l'écran. Un seul statut les rend impossibles par construction.
 *
 *   IDLE     rien n'a été demandé — l'écran attend un geste
 *   PENDING  la demande est partie
 *   SUCCESS  la réponse est là (vide ou non : le vide est une réponse)
 *   ERROR    la demande a échoué
 *
 * SUCCESS et ERROR sont distincts, et c'est la même règle qu'`audit:silence`
 * tient dans les `catch` : une liste vide après un refus n'est pas une liste
 * vide. « Vous n'avez rien créé » et « nous n'avons pas pu lire » appellent
 * des gestes opposés — créer, ou réessayer.
 *
 * ── Pourquoi des chaînes et pas des `Symbol` ─────────────────────────────
 *
 * La source de cette norme (*Vue - The Road to Enterprise*, ch. 6.2) emploie
 * `Symbol('IDLE')`, et pour une bonne raison : en JavaScript nu, rien
 * n'empêche un développeur d'écrire `'RESOLVED'` là où un autre a écrit
 * `'SUCCESS'`. Le `Symbol` rend la valeur infalsifiable à l'exécution.
 *
 * En TypeScript, `ApiStatus` fait ce travail à la COMPILATION, et gratuitement
 * — `status = "resolved"` ne compile pas, et un `switch` non exhaustif se
 * signale. Le `Symbol`, lui, coûterait quelque chose ici : il ne survit pas à
 * `JSON.stringify`. La boîte d'envoi hors ligne du terrain et
 * `key-value.adapters.ts` sérialisent leur état dans le stockage local ; un
 * statut en `Symbol` y deviendrait `undefined` sans un mot, et se relirait
 * comme IDLE — donc « rien n'a été demandé » à la place de « ça a échoué ».
 * Exactement le mensonge que ces quatre états existent pour empêcher.
 *
 * ── Une seule liste ──────────────────────────────────────────────────────
 *
 * Le type est DÉRIVÉ de la table, comme `MissionStatus` l'est de
 * `MISSION_STATUSES`. Écrire l'union à la main à côté de l'objet ferait deux
 * listes, et deux listes finissent par différer — c'est la classe de défaut
 * que la moitié des audits de ce dépôt attrapent.
 *
 * ── Ce que ce n'est pas ──────────────────────────────────────────────────
 *
 * Ce n'est pas `Result` (`domain/shared/result.ts`). `Result` dit le verdict
 * d'une règle métier qu'on a pu appliquer — un refus attendu, avec son code et
 * son message. `ApiStatus` dit où en est la DEMANDE. Les deux se croisent :
 * une demande en SUCCESS peut rendre un `Result` en échec.
 */
export const API_STATUS = {
  IDLE: "idle",
  PENDING: "pending",
  SUCCESS: "success",
  ERROR: "error",
} as const

/** Les quatre valeurs, dérivées de la table — jamais réécrites à la main. */
export type ApiStatus = (typeof API_STATUS)[keyof typeof API_STATUS]
