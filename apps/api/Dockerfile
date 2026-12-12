# L'image de l'API — construite depuis la RACINE du dépôt :
#   docker build -f apps/api/Dockerfile -t saas-api .
#
# Commande de release (avant de basculer le trafic) :
#   docker run --env-file … saas-api node ace.js migration:run --force
#
# Trois choses que cette image tient, chacune une panne de première mise en
# ligne (docs/DEPLOIEMENT.md) :
#   - pnpm est ÉPINGLÉ (celui de `packageManager`) : `pnpm@latest` rend la
#     construction dépendante du jour ;
#   - le paquet du workspace que l'API lit à l'exécution (`shared`) est
#     compilé, et servi par la condition `saas-runtime` : publié en `.ts`, Node
#     refusait de le charger ;
#   - le build d'Adonis emporte `database/` et les `metaFiles` (`.lua`).

FROM node:22-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable && corepack prepare pnpm@10.9.0 --activate
WORKDIR /repo

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --ignore-scripts --filter @saas-blueprint/api...
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN pnpm build:runtime-packages
RUN cd apps/api && node ace.js build

FROM base AS runtime
ENV NODE_ENV=production
ENV NODE_OPTIONS=--conditions=saas-runtime
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter @saas-blueprint/api...
COPY --from=build /repo/packages/shared/dist packages/shared/dist
COPY --from=build /repo/apps/api/build apps/api/build
WORKDIR /repo/apps/api/build
EXPOSE 3333
CMD ["node", "bin/server.js"]
