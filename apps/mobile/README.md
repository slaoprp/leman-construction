# @saas-blueprint/mobile

Application mobile (Ionic 8 + Vue 3 + Capacitor 6).

## Setup initial (à exécuter une fois)

```bash
# Depuis la racine du repo
pnpm install

# Build initial obligatoire avant d'ajouter les plateformes
pnpm --filter @saas-blueprint/mobile build

# Ajouter les plateformes natives (génère apps/mobile/ios et apps/mobile/android)
pnpm --filter @saas-blueprint/mobile cap add ios       # macOS + Xcode requis
pnpm --filter @saas-blueprint/mobile cap add android   # Android Studio + JDK requis
```

## Dev (web preview)

```bash
pnpm --filter @saas-blueprint/mobile dev
# Ouvre http://localhost:8100 — UI Ionic complète dans le navigateur
```

## Build + sync vers natif

```bash
pnpm --filter @saas-blueprint/mobile build       # bundle dist/
pnpm --filter @saas-blueprint/mobile cap:sync    # copie dist/ vers ios/android
pnpm --filter @saas-blueprint/mobile cap:open:ios       # ouvre dans Xcode
pnpm --filter @saas-blueprint/mobile cap:open:android   # ouvre dans Android Studio
```

## Structure

- `src/` — UI Vue 3 / Ionic (router, pages, composants).
- `capacitor.config.ts` — config Capacitor (appId, appName, webDir).
- `ionic.config.json` — config Ionic CLI.
- `ios/`, `android/` — projets natifs (générés par `cap add`, ignorés par git).
- `vite.config.ts` — Vite (port 8100, strict).

## Notes

- Le dossier `dist/` est requis avant `cap add` (Capacitor lit `webDir`).
- Pour iOS : Xcode + `xcode-select --install` + `sudo gem install cocoapods`.
- Pour Android : Android Studio + SDK + JDK 17+.
