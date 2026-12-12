# Stage 1: Build
FROM node:20-slim AS builder
WORKDIR /app
RUN npm install -g pnpm
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm --filter @saas-blueprint/api build

# Stage 2: Runner
FROM node:20-slim
WORKDIR /app
RUN npm install -g pnpm
COPY --from=builder /app/apps/api/build ./build
COPY --from=builder /app/apps/api/package.json ./
COPY --from=builder /app/node_modules ./node_modules
ENV NODE_ENV=production
EXPOSE 3333
CMD ["node", "build/bin/server.js"]
