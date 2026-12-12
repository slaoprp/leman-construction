# Site Léman Construction, piste 2 (bloc jaune)

Astro + Vue en TypeScript. Les sections sont des composants Vue rendus en HTML statique ; le seul script envoyé au navigateur est le moteur d'animations de `@saas-blueprint/site-kit`.

## Choisir le logo et les sections : `site.config.json`

```json
{
  "$schema": "./site.config.schema.json",
  "logo": "current",
  "sections": [
    { "id": "hero", "variant": "A" },
    { "id": "services", "variant": "B" }
  ]
}
```

- `logo` : un identifiant de la page `/logos` (liste dans `src/brand/logos.ts`).
- `sections` : `hero`, `services`, `about`, `projects`, `process`, `reviews`, `faq`, `contact`, chacune en `A`, `B` ou `C`. L'ordre de la liste est l'ordre de la page ; une section retirée disparaît aussi du menu.
- Le schéma donne l'autocomplétion dans l'éditeur ; le build refuse une configuration invalide et dit quoi corriger.
- Configuration livrée : les choix faits sur le prototype (hero et à propos en A, le reste en B, à propos avant services).

## Modifier les textes : `src/content/` (et Stacki)

Le contenu (coordonnées, services, réalisations, étapes, avis, FAQ, fondateur, chiffres) est rangé en collections Astro, déclarées dans `src/content.config.ts` : un fichier JSON par élément, par exemple `src/content/services/01-renovation-complete.json`.

- On peut les modifier à la main, ou dans [Stacki](https://stacki.build) : ouvrez le dossier de cette piste (`apps/site-piste-2`), les collections apparaissent avec un formulaire tiré du schéma.
- `order` fixe la position dans la liste. Pour ajouter un service ou une question, copiez un fichier et changez son `order`.
- `company` et `founder` n'ont qu'un fichier chacun.
- Le build refuse un fichier qui ne respecte pas le schéma (catégorie de projet inconnue, champ manquant…) et dit lequel.
- Chaque piste a sa copie du contenu : une modification faite ici ne touche pas les deux autres.
- Les avis sont des extraits réels de la fiche Google : n'en ajoutez jamais d'inventés.

## Pages

| Adresse | Contenu |
| --- | --- |
| `/` | Le site, tel que la configuration le décrit. |
| `/variantes` | Toutes les versions de chaque section avec un sélecteur A/B/C ; s'ouvre sur la configuration actuelle. « Copier la configuration » donne le JSON à coller dans `site.config.json`. Non indexée. |
| `/logos` | Toutes les options de logo, en clair, en sombre et en icône, avec leur identifiant. Non indexée. |

## Où sont les choses

- `src/brand/logos.ts` : la version actuelle du logo et ses neuf variantes, avec la palette du site.
- `src/sections/<section>/<Section>A|B|C.vue` et `src/sections/index.ts` (titres affichés dans le sélecteur).
- `src/components/` : en-tête, pied de page, boutons et cartes propres à cette piste.
- `src/styles/site.css` : le style de la piste. Les textes sont dans `src/content/` (voir plus haut).
- Si vous ajoutez un logo, ajoutez aussi son identifiant à l'énumération `logo` de `site.config.schema.json`.

## Commandes

```sh
pnpm dev:website-two               # depuis la racine, http://localhost:4322
pnpm --filter @saas-blueprint/site-piste-2 build      # site statique dans dist/
pnpm --filter @saas-blueprint/site-piste-2 preview
pnpm --filter @saas-blueprint/site-piste-2 typecheck
```

Astro est épinglé en 7.4.1 : les versions suivantes exigent Node 22.23.4 ou plus récent.
