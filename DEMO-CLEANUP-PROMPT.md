# Démo cleanup — prompt LLM

Prompt à coller dans Claude Code (ou autre LLM agent) après avoir cloné
saas-blueprint comme template, pour finir le nettoyage que `pnpm strip:demo`
ne couvre pas seul.

> Le script automatique (`pnpm strip:demo`) ne gère que les dossiers `modules/<demo-*>/`
> et les blocs sentinellés (`<demo-recipe-manager>` etc.). Tout le reste (branding,
> seeds génériques, traces dans le second cerveau, README, etc.) reste à faire.

---

## Prompt à coller

```text
Je viens de cloner saas-blueprint comme template pour mon projet. J'ai
besoin de nettoyer tous les vestiges des démos avant d'avancer.

État actuel (à vérifier en premier) :
1. Lis `.blueprint-demo.yaml` pour identifier les démos déclarées.
2. Lance `pnpm strip:demo --dry-run` et confirme ce qui sera retiré.

Exécution (deux étapes) :

ÉTAPE 1 — Strip automatique
- Lance `pnpm strip:demo`.
- Lance ensuite `pnpm typecheck` puis `pnpm test:unit` puis
  `pnpm test:apps:front`. Si quelque chose casse, lis le code et corrige
  (les sentinelles peuvent avoir laissé des imports orphelins).

ÉTAPE 2 — Cleanup profond (manuel, à raisonner cas par cas)

a) Branding / nommage du repo
- Renomme `saas-blueprint` → <le nom de ton projet> dans :
  - `package.json` (champ `name`)
  - tous les `apps/*/package.json` et `packages/*/package.json`
    (champs `name`, dependances workspace: `@saas-blueprint/*`)
  - `pnpm-workspace.yaml`
  - imports TypeScript : `@saas-blueprint/api`, `@saas-blueprint/webapp`,
    `@saas-blueprint/backoffice`, `@saas-blueprint/shared`, etc.
  - scripts shell dans le root `package.json` (`pnpm --filter`).
  - `README.md`, `CHANGELOG.md`, runbooks (`live-v1-bootstrap.md`).
- Mets à jour `apps/api/config/logger.ts` (`name`) et `apps/api/Dockerfile`
  (références aux noms d'apps).

b) Vault Obsidian (Second Brain) — optionnel selon ton workflow
- Si tu utilises le pattern second cerveau (cf. `xexaflow.config.yaml`) :
  - Crée un nouveau dossier projet dans ton vault `20_PROJECTS/<TonProjet>/`.
  - Renseigne `xexaflow.config.yaml` (gitignoré) avec les chemins.
  - Recopie les conventions depuis `example.xexaflow.config.yaml`.

c) Git / historique
- `git log --oneline` te montrera l'historique du template. Tu peux soit :
  - Garder pour traçabilité (recommandé).
  - Faire un `git checkout --orphan main` puis recommit pour démarrer
    sur un historique propre.

d) Documentation
- Mets à jour `README.md` pour décrire TON projet, pas le template.
- Supprime/adapte `implementation-status.md` si présent (souvent obsolète
  après strip).
- Adapte les ADR (`decisions/` dans le vault) à ton contexte.

e) Tests
- Relance toute la suite : `pnpm test`, `pnpm test:apps:front`,
  `pnpm test:packages`.
- Confirme `pnpm audit:architecture` est vert (hexagonal clean).
- Confirme `pnpm tdd:enforce` passe (pas de "fake tests" dans core/).

Si tu casses des choses pendant le rebrand : préfère commiter avant chaque
sweep mécanique pour pouvoir revert facilement.
```

---

## Notes pour le mainteneur du template

Quand tu ajoutes une nouvelle démo (`demo-something`) :

1. Place le code de démo isolé dans `apps/*/modules/demo-something/`.
2. Enveloppe les intégrations avec des sentinelles `// <demo-something>`
   et `// </demo-something>` (dans les imports + le code).
3. Si tu remplaces du comportement kernel par la démo, place le kernel par
   défaut entre `// <after-strip-demo>` et `// </after-strip-demo>` en
   forme commentée — le script `strip-demo.mjs` les uncomment automatiquement.
4. Déclare la démo dans `.blueprint-demo.yaml` (paths + patches).
5. Ajoute un test minimal dans le dossier de la démo pour qu'un futur
   `pnpm test:apps:front` casse si la démo est cassée mais que le strip a
   été oublié.

Le script `pnpm strip:demo --dry-run` aide à valider que les sentinelles
sont correctement posées avant de publier le template.
