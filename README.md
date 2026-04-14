# Yamamah NextGen — Frontend

> Angular 21 enterprise boilerplate — standalone components, zoneless change detection, signals-first architecture, TailwindCSS, i18n (en-US / ar-EG), and Docker-ready deployment.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Available Scripts](#available-scripts)
- [Project Layout](#project-layout)
- [Design Tokens & Theming](#design-tokens--theming)
- [Internationalization](#internationalization)
- [Running with Docker](#running-with-docker)
- [Adding Features](#adding-features)
- [Troubleshooting](#troubleshooting)
- [Further Reading](#further-reading)

---

## Prerequisites

| Tool | Version |
| --- | --- |
| Node.js | 20 LTS |
| npm | 10.9.4 (enforced via `packageManager`) |
| Angular CLI | 21+ (`npm i -g @angular/cli`) — optional, only needed for generators |
| Docker | 24+ — optional, for containerised development and production |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm start

# 3. Open the app
# http://localhost:4200
```

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm start` | Dev server with live-reload on `http://localhost:4200` |
| `npm run build` | Production bundle → `dist/2P.Angular.BoilerPlate/browser/` |
| `npm run watch` | Build in watch mode (development config) |
| `npm test` | Unit tests via Vitest |
| `npm run extract-i18n` | Extract `$localize` strings → `src/locale/*.xlf` |

---

## Project Layout

```
src/
├── main.ts                    # Bootstrap — registers locales, mounts AppComponent
├── styles.css                 # Tailwind entry + CSS custom-property tokens
├── index.html
├── app/
│   ├── app.component.ts       # Root shell (sets lang/dir on <html>)
│   ├── app.config.ts          # ApplicationConfig — router, HTTP, core providers
│   ├── app.routes.ts          # Top-level route table (guarded)
│   ├── core/                  # Singleton services, guards, interceptors, config
│   │   ├── config/            # AppConfig model, environment tokens, select styles
│   │   ├── guards/            # authGuard / authChildGuard / authCanMatchGuard
│   │   ├── http/              # HTTP error-handler helper
│   │   ├── interceptors/      # auth (bearer token) + error-handler interceptors
│   │   ├── models/            # Core domain types (sidebar, navbar, pagination…)
│   │   ├── services/          # AuthService, BreadcrumbService, SidebarDataService…
│   │   └── storage/           # IndexedDB abstraction (IdbRx, CacheRepo, AppDb)
│   ├── features/              # Lazy-loaded feature modules — add yours here
│   ├── layout/
│   │   ├── login-layout/      # Unauthenticated shell
│   │   └── main-layout/       # Authenticated shell (header, sidebar, breadcrumb)
│   └── shared/
│       ├── components/        # Reusable UI: table, forms, sidebar, header, icon…
│       ├── directives/        # Tooltip, responsive-table…
│       ├── enums/             # Shared enumerations
│       ├── models/            # Shared domain models (User, Tenant, Entity…)
│       ├── pipes/             # Transform, date, currency…
│       └── utils/             # Pure helpers (validators, status, formatters)
└── locale/
    ├── messages.en-US.xlf
    └── messages.ar-EG.xlf
```

For a deeper look at design decisions and module boundaries see [ARCHITECTURE.md](ARCHITECTURE.md).

---

## Design Tokens & Theming

All components consume CSS custom properties declared in `src/styles.css` under `@layer base`. Tokens are namespaced by component group — `--app-btn-*`, `--app-table-*`, `--app-sidebar-*`, etc.

**To adjust the theme:**

1. Change the relevant `--app-*` value in `:root` (or inside `.dark` / `[data-theme="custom"]`).
2. For new component knobs, declare the token in `styles.css` first, then reference it via `var(--token)` inside the component SCSS.
3. Prefer BEM class names (`.app-sidebar__link`) over raw Tailwind utilities in component HTML — this lets downstream projects restyle via tokens without forking the component.

---

## Internationalization

The project uses a dual-strategy i18n setup:

- **Build-time locale switching** via Angular's `$localize` + `.xlf` catalogs (`en-US` default, `ar-EG` RTL second locale).
- **Runtime dynamic translations** via `@ngx-translate/core` for strings that must switch without a full page reload.

```bash
# After adding new $localize tags in templates/ts files:
npm run extract-i18n
# Edit src/locale/messages.ar-EG.xlf with translated <target> values
# Rebuild: npm run build
```

The root `AppComponent` automatically sets `<html lang="…" dir="ltr|rtl">` based on the active Angular `LOCALE_ID`.

---

## Running with Docker

### Production (Nginx, port 8080)

```bash
# Build image and start container
docker compose up frontend

# Open http://localhost:8080
```

The production image is a two-stage build:
1. **Build stage** (`node:20-alpine`) — runs `npm ci` + `ng build --configuration production`.
2. **Runtime stage** (`nginx:1.27-alpine`) — serves compiled assets with an SPA-friendly Nginx config (immutable cache for hashed bundles, `try_files` fallback for client-side routing).

### Development with hot-reload (port 4200)

```bash
docker compose --profile dev up frontend-dev

# Open http://localhost:4200
```

Source files are bind-mounted into the container; `node_modules` lives in a named volume (`frontend_node_modules`) to avoid host ↔ container conflicts. File-watching polling is enabled automatically via `CHOKIDAR_USEPOLLING=true`.

### Reverse-proxy configuration

Place your Nginx/Traefik/Caddy proxy config in `nginx.proxy.conf/`. The directory is intentionally empty in the boilerplate so each deployment can supply its own TLS termination and upstream rules without touching the app image.

---

## Adding Features

1. Create `src/app/features/<name>/` with a `<name>.routes.ts` file.
2. Lazy-load it in `app.routes.ts`:
   ```ts
   {
     path: 'my-feature',
     loadChildren: () => import('./features/my-feature/my-feature.routes').then(m => m.MY_FEATURE_ROUTES),
   }
   ```
3. Gate the route with `data: { roles: ['admin'] }` if role-based access is needed — `authGuard` reads that data automatically.
4. Add sidebar entries in `SidebarDataService`.
5. Add breadcrumb labels via `data: { breadcrumb: 'My Feature' }` on the route.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Stale compilation artifacts | Delete `.angular/cache` and rerun `npm start` |
| Outdated production bundle | Delete `dist/` before `npm run build` |
| Docker dev server not picking up file changes | Ensure `CHOKIDAR_USEPOLLING=true` is set (already in `docker-compose.yml`) |
| `node_modules` version mismatch in dev container | Run `docker compose down -v` to wipe the `frontend_node_modules` volume, then `up` again |
| Auth guard redirecting in development | The mock auth service auto-hydrates from IndexedDB; call `AuthService.login()` from a dev fixture or disable the guard temporarily via `environment.ts` |

---

## Further Reading

- [Angular standalone components](https://angular.dev/guide/standalone-components)
- [Angular signals](https://angular.dev/guide/signals)
- [Angular localization guide](https://angular.dev/guide/i18n)
- [TailwindCSS with Angular](https://tailwindcss.com/docs/guides/angular)
- [Zoneless change detection](https://angular.dev/guide/experimental/zoneless)
