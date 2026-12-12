FROM node:20-slim
WORKDIR /app
RUN npm install -g pnpm
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/webapp/package.json ./apps/webapp/
RUN pnpm install --no-frozen-lockfile
COPY . .
EXPOSE 3000
CMD ["pnpm", "--filter", "@saas-blueprint/webapp", "dev", "--host", "0.0.0.0", "--port", "3000"]
