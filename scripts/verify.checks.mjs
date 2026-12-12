/**
 * La liste du plancher de CE dépôt — le seul morceau de `verify.mjs` qui ne se
 * porte pas.
 *
 * Le mécanisme (`scripts/verify.mjs`, le hook de fin de tour) est le même
 * partout ; la liste, non : elle nomme les audits que ce `package.json`
 * branche. Quand les deux vivaient dans un seul fichier, `blueprint:export` a
 * copié celui de Diagflows tel quel, avec ses dix-huit audits dont aucun
 * n'existait ici : le plancher était rouge à chaque tour sans qu'une ligne du
 * code soit en cause, et un rouge permanent finit contourné.
 *
 * Ce fichier n'est donc PAS dans le manifeste d'export. Un audit porté depuis
 * la Fabrique ajoute sa ligne ici, dans le même commit que son script.
 */
export const CHECKS = [
  ['audit:instructions', "un fichier d'instructions rédigé en français"],
  ['audit:portable', 'une doctrine qui nomme un chemin de ce projet et ne se colle plus ailleurs'],
  ['audit:booleans', 'un booléen dont le nom ne se lit pas comme une question'],
  ['audit:clock', 'une fonction du domaine qui lit l’heure au lieu qu’on la lui donne'],
  ['audit:comments', 'un écran qui se lit dans sa prose plutôt que dans son code'],
  ['audit:mount', 'une liaison lue avant d’exister, ou un écran qui meurt sans le dire'],
  ['audit:sfc-blocks', 'un composant qui porte du texte hors de tout bloc'],
  ['audit:components', 'un composant qui ne se lit plus d’un coup d’œil'],
  ['audit:orphans', 'un composant que plus personne ne monte'],
  ['audit:signature', 'deux arguments du même type qu’on peut intervertir'],
  ['audit:silence', 'un échec qui se laisse lire comme un vide'],
  ['audit:states', 'une machine à états réinventée à côté des quatre du domaine'],
  ['audit:fixtures', 'un écran qui redéclare les données du domaine'],
  ['audit:language', 'un identifiant français'],
  ['audit:env', 'une variable que l’API lit et que le modèle .env.example ne nomme pas'],
  ['audit:csp', 'une ressource étrangère que la politique de contenu refuse'],
  /* Ne lit que sur la machine qui porte le second cerveau ; ailleurs il s'abstient et le dit. */
  ['audit:fabrique', 'un garde-fou sans sa raison dans la Fabrique, ou une raison sans son garde'],
]
