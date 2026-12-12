# @saas-blueprint/site-kit

Le socle commun des trois sites vitrines Léman Construction (`apps/site-piste-1`, `-2`, `-3`).

## Ce qu'il contient

| Module | Rôle |
| --- | --- |
| `content` | Lit le contenu du site dans le dossier `src/content/` du site qui l'importe (un fichier JSON par élément) et le rend sous la forme `company`, utilisée par toutes les sections. Les listes suivent le champ `order`. **Les avis sont des extraits réels : n'en ajoutez jamais d'inventés**, et gardez les initiales en avatar. |
| `site-config` | Lit et valide `site.config.json` : quel logo, quelles sections, dans quel ordre, et quelle version (A, B ou C) de chacune. Une erreur arrête le build avec la liste de ce qu'il faut corriger. L'ordre de `sections` est l'ordre de la page ; une section absente n'est pas affichée. |
| `sections` | Le contrat que chaque site remplit : pour chaque section, le composant Vue de chaque version et son titre court (affiché dans le sélecteur de `/variantes`). `SECTION_PLACES` donne l'ancre et le nom communs. |
| `logo` | Un logo est une paire de fonctions qui rendent du SVG : `lockup` (symbole et nom) et `icon` (le symbole seul). Les couleurs viennent de la palette du site (`light` pour l'en-tête, `dark` pour le pied de page). |
| `components/*` | Les petits composants partagés : note Google, étoiles, accordéon (`FaqItem`, dont le slot accueille un numéro), compteur (`CountUp` : le HTML porte la valeur finale, le moteur repart de zéro), bande défilante (`MarqueeRow` : contenu rendu deux fois, la copie cachée aux lecteurs d'écran), `SiteLogo`. |
| `engine` | Le seul script envoyé au navigateur (voir plus bas). |
| `styles/engine.css`, `styles/preview.css` | Les animations du moteur, et la barre de la page d'aperçu. |

## Le moteur

Astro rend les composants Vue en HTML statique, sans hydratation. Toute l'animation passe par des attributs posés dans le gabarit :

- `[data-r]` apparition au défilement (`left`, `right`, `zoom`, `fade`, `clip`, `wipe`) ; `--d` règle le décalage. Un élément masqué par `clip-path` est observé à travers son parent.
- `.imr` image qui se dézoome en entrant ; `[data-count]` compteur (`data-raw` : sans séparateur de milliers, pour une année).
- Titres `h1`/`h2` découpés lettre par lettre, paragraphes `p[data-r]` mot par mot (`[data-nosplit]` pour s'en abstenir).
- `[data-slider=durée en ms, 0 = manuel]` avec `[data-slide=i]`, `[data-dot=i]`, `[data-prev]`, `[data-next]` ; `[data-hover]` change de vue au survol. Un diaporama repart du début quand sa section redevient visible.
- `.mq` / `.vmq` bandes défilantes horizontales et verticales.
- `.acc-q` accordéons (`[data-single]` : une seule réponse ouverte).
- `[data-scroll=±1]` flèches de carrousel, `[data-flt]` filtres de réalisations (`.pc[data-c]`), `[data-slot]` créneaux de visite.
- `form[data-thanks]` : les formulaires sont des maquettes, ils remercient sans rien envoyer (le texte remplace `[data-label]` ou celui du bouton).
- `[data-par=force]` parallaxe ; `[data-dg]` cascade diagonale (chaque carte arrive d'en bas à gauche pendant que la section reste épinglée ; statique sous 980 px ou si l'utilisateur réduit les animations).
- `.hdr` reçoit `.scrolled` dès qu'on défile.
- `svg[data-fit]` : trois logos placent un élément d'après la largeur réelle des lettres, une fois la police chargée (`data-fit-font`) — `accent` (l'écrou remplace l'accent du É), `point` (l'écrou ferme le mot), `roof` (le A de LÉMAN devient un toit).
- Une vidéo que le navigateur refuse de lancer seule garde ses contrôles.

Sur `/variantes`, `<body data-preview-label>` active les sélecteurs A/B/C. L'état se lit et s'écrit dans l'adresse, clé = identifiant de section (`#hero=B&faq=C`). « Copier la configuration » rend le JSON des choix au format de `site.config.json`.

## Commandes

```sh
pnpm --filter @saas-blueprint/site-kit test       # validation de la configuration
pnpm --filter @saas-blueprint/site-kit typecheck
```
