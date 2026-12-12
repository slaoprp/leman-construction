# Première mise en ligne — la liste, dans l'ordre

Un projet n'est pas déployable parce qu'on a écrit une configuration. Il l'est
le jour où son build se construit, démarre, et migre son schéma. Le pourquoi de
chaque ligne vit dans la Fabrique (`1. Garde-fous/mise-en-ligne-premiere-fois`) ;
ici, la liste à cocher, avec les valeurs du projet.

Trois choses ne se scriptent pas, et cette liste ne prétend pas le contraire :
créer un compte ou une clé (un secret qui s'affiche une fois), engager une
dépense (un forfait est une décision), s'authentifier dans un navigateur.

## 0. Avant tout — le dépôt tient-il debout ?

Chaque ligne se vérifie en une commande. Elles ont toutes échoué au moins une
fois sur ce blueprint avant le 2026-10-18.

- [ ] `pnpm check:surfaces` — l'API **entière** et les cinq applications compilent
      (`pnpm typecheck` ne lisait que `app/core` : 44 erreurs dormaient ailleurs).
- [ ] `cd apps/api && node --env-file=../../.env ace.js list:routes` — l'API
      démarre et rend la main (elle pendait sur un Redis absent).
- [ ] `cd apps/api && node ace build` — le build contient `bin/`, `database/`,
      `modules/`, `plans/` et les fichiers non compilés déclarés dans
      `adonisrc.ts › metaFiles` (`reserve_quota.lua` manquait : mort au démarrage).
- [ ] Le build démarre : `cd build && node bin/server.js`, puis `GET /health`
      répond en moins de 3 s et nomme chaque dépendance.
- [ ] **La commande de release migre vraiment.** Sur une base **VIDE** :
      `node ace migration:run --force`, puis compter les tables (9 pour la base
      maître). Sur une base déjà migrée, « rien à jouer » et « rien trouvé »
      impriment la même phrase et rendent le même code : ce contrôle-là est
      aveugle par construction.
- [ ] `pnpm audit:dependencies` — aucune faille grave non documentée.
- [ ] L'image se construit et fait tout ce qui précède, comme en production
      (le job CI `api-image` le refait à chaque PR) :
      `docker build -f apps/api/Dockerfile -t saas-api .`, puis
      `docker run --env-file … saas-api node ace.js migration:run --force`.
      Le paquet du workspace lu à l'exécution (`shared`) y est compilé :
      publié en `.ts`, Node refusait de le charger.

## 1. Provisionner — avant d'écrire le moindre secret

Chaque ressource produit une valeur (un hôte, une URL, un jeton). Poser les
secrets d'abord, c'est les reposer ensuite. L'ordre est celui dans lequel le
démarrage les réclame.

### Base maître (Postgres géré — Neon par défaut)

- [ ] Créer le projet et la base `saas_master`.
- [ ] `MASTER_DB_SSL=true` : la base gérée exige TLS, le Postgres local le
      refuse. Le réglage dépend du fournisseur, jamais d'une valeur unique.
- [ ] Noter `MASTER_DB_HOST`, `MASTER_DB_USER`, `MASTER_DB_PASSWORD`.
- [ ] Pour les bases des organisations : `NEON_API_KEY`, `NEON_PROJECT_ID`,
      `NEON_PARENT_BRANCH_ID`.

### Redis (file BullMQ, quotas, limites de débit)

- [ ] **Forfait fixe, pas à la commande.** Un worker BullMQ interroge Redis une
      à deux fois par seconde même à vide : ~3 M commandes par mois sans une
      seule tâche. À la commande, l'inactivité se paie, sans plafond.
- [ ] **Éviction désactivée.** Pour une file, les clés SONT les tâches : sous
      pression mémoire, Redis effacerait des travaux sans erreur ni trace.
- [ ] Le forfait se choisit AVANT : en changer impose souvent de recréer, donc
      une nouvelle URL, donc les secrets à reposer.
- [ ] Noter `REDIS_URL`.

### Stockage (Cloudflare R2)

- [ ] Créer le bucket, puis un jeton **restreint à ce bucket** — pas au compte.
- [ ] Le secret ne s'affiche qu'une fois.
- [ ] L'endpoint est l'adresse du **service**, pas du bucket (en path-style, le
      client ajoute le bucket lui-même : `…/bucket/bucket` → `404 NotFound`).
- [ ] En juridiction UE, l'hôte est `<compte>.eu.r2.cloudflarestorage.com` — ça
      ne se déduit pas de la région affichée.
- [ ] Noter `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`,
      `R2_BUCKET`, `R2_PUBLIC_BASE_URL`.

### Paiement (Stripe)

- [ ] `STRIPE_SECRET_KEY`, puis le point de terminaison de webhook
      `POST /billing/webhook` → `STRIPE_WEBHOOK_SECRET`.

## 2. Les secrets, puis le déploiement — jamais l'inverse

- [ ] Toutes les variables de `.env.example` posées sur l'hôte de l'API
      (`pnpm audit:env` garantit que le modèle nomme tout ce que l'API lit).
- [ ] `APP_KEY` générée, jamais copiée d'un autre environnement.
- [ ] `NODE_ENV=production`.
- [ ] `CORS_ORIGINS` = les origines du back-office et du site, séparées par des
      virgules. Vide en production = aucune origine tierce acceptée.
- [ ] La commande de release est `node ace.js migration:run --force` (dans l'image), et elle
      **conditionne** la bascule du trafic : schéma migré ou version non livrée.

## 2 bis. Chaque organisation — sa base, migrée

La base maître ne porte que le catalogue. Chaque organisation a SA base
(`recipes`, `usage_events`…), provisionnée hors de l'application
(branche Neon, base dédiée). Avant qu'une organisation serve sa première
requête :

- [ ] Créer sa base, puis renseigner ses colonnes `db_*` dans `organizations`
      (`db_provider`, `db_host`, `db_port`, `db_name`, `db_username`, `db_ssl`).
      Le mot de passe n'y est pas : le pool le lit dans `PGPASSWORD` (à poser
      sur l'hôte de l'API) — un secret par fournisseur, pas par organisation.
- [ ] La migrer : `TENANT_DB_NAME=<base> node ace.js migration:run --connection=tenant --force`
      (cette commande n'existait pas avant le 2026-10-18 : aucune base
      d'organisation ne pouvait recevoir ses tables).
- [ ] Le job CI `api-image` refait tout ce parcours à chaque PR : base créée
      et migrée, recettes, quotas, métrage, journal immuable.

## 3. Les interfaces web (back-office, webapp)

- [ ] `pnpm build:backoffice` et `pnpm build:webapp` : des fichiers statiques
      (`dist/`), à servir depuis n'importe quel hébergement statique.
- [ ] `VITE_API_URL` pointe sur l'API de production AU BUILD (Vite l'inscrit
      dans les fichiers).
- [ ] Leur `connect-src` (CSP) resserré sur cette origine.

## 4. Le domaine — en dernier, quand le reste répond

- [ ] DNS, puis certificats.
- [ ] Les origines définitives ajoutées à `CORS_ORIGINS`.

## Ce qu'il faut lire après le premier déploiement

Le tableau de bord répond à la question qu'il s'est posée, pas à la vôtre :
« Deployed » en vert peut côtoyer « release failed » en rouge. Les seules
questions qui comptent :

- [ ] La base maître porte-t-elle ses tables ? (les compter)
- [ ] `GET /health` répond-il `200` avec `master_db`, `redis` et `s3` à `true` ?
