# @saas-blueprint/desktop

Application desktop (Tauri 2 + Vue 3 + Vite).

## Setup initial (à exécuter une fois)

Prérequis : **Rust toolchain** (`rustup`) + dépendances natives par OS (cf.
https://tauri.app/start/prerequisites/).

```bash
# Depuis la racine du repo
pnpm install

# Icônes par défaut (Tauri en a besoin pour bundler)
pnpm --filter @saas-blueprint/desktop exec tauri icon path/to/icon.png
```

## Dev / build

```bash
# Dev (Vite + Tauri webview)
pnpm --filter @saas-blueprint/desktop tauri:dev

# Build (binaire natif pour l'OS courant)
pnpm --filter @saas-blueprint/desktop tauri:build
```

## Structure

- `src/` — UI Vue 3 (Vite, port 1420 strict, attendu par Tauri).
- `src-tauri/` — shell natif Rust (binaire + lib + config Tauri).
  - `Cargo.toml`, `build.rs`, `src/main.rs`, `src/lib.rs`
  - `tauri.conf.json` — config principale (devUrl, fenêtre, bundle)
  - `capabilities/default.json` — permissions runtime (Tauri 2 ACL)

Le module `lib.rs` est extensible : ajouter des `tauri::command` dessus pour
exposer du code Rust au front (Vue appelle via `@tauri-apps/api/core` →
`invoke()`).
