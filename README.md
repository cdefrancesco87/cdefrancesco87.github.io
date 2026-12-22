# Claudio De Francesco: portfolio

Personal portfolio built with Angular 21 micro frontends (Native Federation), PrimeNG and
Tailwind CSS, published on GitHub Pages at <https://cdefrancesco87.github.io>.

> Work in progress. Live: shell, the about, projects and blog remotes (blog from a
> snapshot), theme and language switch. Live Contentful with fallback, share pages and the
> open-to-work badge follow, one milestone at a time.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    Shell["shell (host)<br/>layout · navigation · home · 404"]
    About["mfe-about (remote)<br/>/about"]
    Projects["mfe-projects (remote)<br/>/projects, /projects/:slug"]
    Blog["mfe-blog (remote)<br/>/blog, /blog/:slug"]
  end
  Manifest[["federation.manifest.json"]]
  Shell -- reads --> Manifest
  Shell -- "loads ./routes at runtime" --> About
  Shell -- "loads ./routes at runtime" --> Projects
  Shell -- "loads ./routes at runtime" --> Blog
  Shell --> UI["@portfolio/ui<br/>atoms · molecules · templates · PrimeNG preset"]
  Shell --> Core["@portfolio/core<br/>theme · language · route contracts"]
  About --> UI
  About --> Core
  Projects --> UI
  Projects --> Core
  Blog --> UI
  Blog --> Core
  Blog -. snapshot .-> Snapshot[["snapshot/articles.json"]]
  UI --> Tokens["design-tokens<br/>CSS variables, light/dark"]
```

- Dependencies flow only from applications to `ui` and `core`. `ui` never depends on
  `core`, and applications never import each other (enforced by `eslint.boundaries.mjs`).
- Angular, RxJS, PrimeNG, `ui` and `core` are shared singletons (`federation.shared.js`).
- If a remote fails to load, its section shows a fallback with retry and the rest of the
  site keeps working.
- Decisions and their downsides are recorded in [docs/adr](docs/adr).

## Setup

Requires Node 22 (see `.nvmrc`) and pnpm (version pinned in `package.json`).

```sh
pnpm install   # also installs the git hooks
pnpm start     # dev: shell on :4200, mfe-about on :4201, mfe-projects :4202, mfe-blog :4203 (proxied)
pnpm build     # build every app and assemble dist/site (the Pages artifact)
pnpm preview   # serve dist/site like GitHub Pages on :4300
pnpm e2e       # Playwright + axe on dist/site
```

A remote also runs standalone: `pnpm ng serve mfe-about`.

## Deployment

`deploy-pages.yml` runs on every push to `main`. It builds, assembles `dist/site`, runs
the e2e suite on it, and deploys with the official Pages actions. The artifact contains:

- the shell at the root, and each remote in its own folder (`/mfe-about/`,
  `/mfe-projects/`);
- `404.html`, a copy of the shell, so unknown paths still start the app and show the
  404 page with status 404;
- `<route>/index.html` for each static route (about, projects and every project slug),
  so deep links and refresh answer 200, while an unknown project answers 404;
- `.nojekyll`.

## Blog content (Contentful)

The `article` model is code: `contentful/migrations/0001-create-article.cjs`, run locally with a
management token that never enters the repo (see `contentful/README.md`). The site and the
snapshot script use only the read-only Content Delivery API token, which is public by design.

| Name                        | Kind                | Used by                                  |
| --------------------------- | ------------------- | ---------------------------------------- |
| `CONTENTFUL_SPACE_ID`       | repository variable | snapshot refresh (and the live blog, M5) |
| `CONTENTFUL_DELIVERY_TOKEN` | repository secret   | snapshot refresh (and the live blog, M5) |

The snapshot (`projects/mfe-blog/snapshot/`) holds up to the 5 latest articles and is
replaced by `node tools/refresh-blog-snapshot.mjs`; it refuses to replace a non-empty
snapshot with zero articles unless run with `--allow-empty`.

## Adding a remote

1. `pnpm ng g application mfe-<name> --routing --style=css --ssr=false --prefix=<name>`
   and `pnpm ng add @angular-architects/native-federation --project mfe-<name> --type remote`.
2. Replace its `federation.config.js` with one that exposes only `./routes` and uses
   `federation.shared.js` (copy `projects/mfe-about/federation.config.js`).
3. Point its `esbuild` styles at `projects/ui/styles/site.css` and add the
   `apply-saved-preferences.js` asset (see `mfe-about` in `angular.json`).
4. Add `"mfe<Name>": "/mfe-<name>/remoteEntry.json"` to
   `projects/shell/public/federation.manifest.json`, a route
   `{ path: '<name>', loadChildren: () => loadRemoteRoutes('mfe<Name>') }` in the shell,
   a dev proxy entry in `projects/shell/proxy.dev.json`, and the folder and route to
   `tools/assemble-site.mjs`.
5. Make its `app.config.ts` provide `provideStandaloneRemote(routes)` (from
   `@portfolio/core`) and `providePortfolioTheme()` (from `@portfolio/ui`). Do not use
   `@angular/core/rxjs-interop` in a remote: the shell does not share it, so the remote
   would bind its own copy to a second Angular core (NG0203). Lint enforces this.
6. Add its build and tests to the `build` and `test` scripts, its tsconfigs to the root
   `tsconfig.json` references, and e2e tests for its pages.

## Workspace

| Path                    | Kind        | Purpose                                                  |
| ----------------------- | ----------- | -------------------------------------------------------- |
| `projects/shell`        | application | Host: layout, navigation, routing, home, 404             |
| `projects/mfe-about`    | remote      | About page on `/about`                                   |
| `projects/mfe-projects` | remote      | Project list on `/projects`, detail on `/projects/:slug` |
| `projects/ui`           | library     | Presentational components (atomic design) and theme      |
| `projects/core`         | library     | Theme and language state, models, route contracts        |
| `content/`              | library     | Typed site data: person, technologies, experience        |
| `design-tokens/`        | CSS         | The only source of colours, fonts, radii, motion         |
| `tools/`, `scripts/`    | tooling     | Artifact assembly, Pages-like server, repo checks        |
| `docs/adr/`             | docs        | Architecture decision records                            |

## Contributing

Commit rule, hooks and quality gates: see [CONTRIBUTING.md](CONTRIBUTING.md).
