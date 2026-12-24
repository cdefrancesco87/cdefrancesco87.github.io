# Claudio De Francesco: portfolio

Personal portfolio built with Angular 21, PrimeNG and Tailwind CSS, prerendered at build
time and published on GitHub Pages at <https://cdefrancesco87.github.io>.

> Work in progress. Live: home, about and blog (from a snapshot), with a language switch.
> For now the site is always dark and the projects section is hidden: both are one switch
> away (`FIXED_THEME` and `SITE_FEATURES` in `projects/site/src/app`). From 1 December to
> 6 January it wears christmas decorations. Live Contentful with fallback, share pages and
> the open-to-work badge follow, one milestone at a time.
>
> The site started as micro frontends with Native Federation; that version is kept at the
> tag `microfrontends-v1`. Why it changed, with measurements: ADR 0008.

## Architecture

```mermaid
flowchart LR
  subgraph Build["Build (ng build)"]
    Prerender["@angular/ssr, static output<br/>one HTML page per known route"]
  end
  subgraph Browser
    Site["site (application)<br/>layout · navigation · home · 404"]
    About["@portfolio/feature-about<br/>/about"]
    Projects["@portfolio/feature-projects<br/>/projects, /projects/:slug"]
    Blog["@portfolio/feature-blog<br/>/blog, /blog/:slug"]
  end
  Prerender -- "HTML, hydrated in the browser" --> Site
  Site -- "lazy routes" --> About
  Site -- "lazy routes" --> Projects
  Site -- "lazy routes" --> Blog
  Site --> UI["@portfolio/ui<br/>atoms · molecules · templates · PrimeNG preset"]
  Site --> Core["@portfolio/core<br/>theme · language · route contracts"]
  Site --> Content
  About --> UI
  About --> Core
  About --> Content["@portfolio/content<br/>typed site data"]
  Projects --> UI
  Projects --> Core
  Projects --> Content
  Blog --> UI
  Blog --> Core
  Blog --> Content
  Blog -. snapshot .-> Snapshot[["snapshot/articles.json"]]
  UI --> Tokens["design-tokens<br/>CSS variables, light/dark"]
```

- One application, `projects/site`. Each section is a library that exports only its
  routes, lazy loaded under its path. Dependencies flow from the site to the sections and
  from both to `ui`, `core` and `content`; `ui` never depends on `core`, and sections never import
  each other or the site (enforced by `eslint.boundaries.mjs`). So a section could still
  be extracted and deployed on its own (ADR 0008).
- Every known page is prerendered at build time (`projects/site/src/app/app.routes.server.ts`)
  and hydrated in the browser, so it is readable before any JavaScript runs.
- PrimeNG and `@primeuix/themes` are imported only by `ui`, which configures the theme.
- Decisions and their downsides are recorded in [docs/adr](docs/adr).

## Setup

Requires Node 22 (see `.nvmrc`) and pnpm (version pinned in `package.json`).

```sh
pnpm install   # also installs the git hooks
pnpm start     # dev server on :4200, rendering each page on the server as the build does
pnpm build     # build, prerender and assemble dist/site (the Pages artifact)
pnpm preview   # serve dist/site like GitHub Pages on :4300
pnpm e2e       # Playwright + axe on dist/site
```

## Deployment

`deploy-pages.yml` runs on every push to `main`. It builds, assembles `dist/site`, runs
the e2e suite on it, and deploys with the official Pages actions. The artifact contains:

- the app at the root, with one prerendered `index.html` per known route (home, about,
  projects, every project, the blog and every article in the snapshot), so deep links
  and refresh answer 200 with the page's content;
- `404.html`, the page that only starts the app, so an unknown path shows the 404 page
  with status 404, and an article published after the last deploy still renders;
- `.nojekyll`.

## Blog content (Contentful)

The `article` model is code: `contentful/migrations/0001-create-article.cjs`, run locally with a
management token that never enters the repo (see `contentful/README.md`). The site and the
snapshot script use only the read-only Content Delivery API token, which is public by design.

| Name                        | Kind                | Used by                                  |
| --------------------------- | ------------------- | ---------------------------------------- |
| `CONTENTFUL_SPACE_ID`       | repository variable | snapshot refresh (and the live blog, M5) |
| `CONTENTFUL_DELIVERY_TOKEN` | repository secret   | snapshot refresh (and the live blog, M5) |

The snapshot (`projects/feature-blog/snapshot/`) holds up to the 5 latest articles and is
replaced by `node tools/refresh-blog-snapshot.mjs`; it refuses to replace a non-empty
snapshot with zero articles unless run with `--allow-empty`.

## Adding a section

1. Create `projects/feature-<name>/` with `src/public-api.ts` exporting only `routes`,
   `src/lib/<name>.routes.ts`, a `tsconfig.lib.json` and a `tsconfig.spec.json` (copy
   `projects/feature-about`).
2. Add the path alias `@portfolio/feature-<name>` and the tsconfig references to the root
   `tsconfig.json`, and a `test` target to `angular.json` (copy `feature-about`).
3. Mount it in `projects/site/src/app/app.routes.ts` with
   `{ path: '<name>', loadChildren: () => import('@portfolio/feature-<name>').then((m) => m.routes) }`.
4. Add its routes to `projects/site/src/app/app.routes.server.ts`: `RenderMode.Prerender`,
   with `getPrerenderParams` for a parameterised route.
5. Load the data a page needs in a route resolver, so prerendering waits for it.
6. Add its tests to the `test` script and e2e tests for its pages (including
   `e2e/prerender.spec.ts`).

## Workspace

| Path                        | Kind        | Purpose                                                  |
| --------------------------- | ----------- | -------------------------------------------------------- |
| `projects/site`             | application | Layout, navigation, routing, home, 404, prerendering     |
| `projects/feature-about`    | library     | About page on `/about`                                   |
| `projects/feature-projects` | library     | Project list on `/projects`, detail on `/projects/:slug` |
| `projects/feature-blog`     | library     | Blog on `/blog` and `/blog/:slug`, with its snapshot     |
| `projects/ui`               | library     | Presentational components (atomic design) and theme      |
| `projects/core`             | library     | Theme and language state, models, route contracts        |
| `content/`                  | library     | Typed site data: person, technologies, experience        |
| `design-tokens/`            | CSS         | The only source of colours, fonts, radii, motion         |
| `tools/`, `scripts/`        | tooling     | Artifact assembly, Pages-like server, repo checks        |
| `docs/adr/`                 | docs        | Architecture decision records                            |

## Contributing

Commit rule, hooks and quality gates: see [CONTRIBUTING.md](CONTRIBUTING.md).
