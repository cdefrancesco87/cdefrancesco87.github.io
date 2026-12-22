# Claudio De Francesco: portfolio

Personal portfolio built with Angular 21 micro frontends (Native Federation), PrimeNG and
Tailwind CSS, published on GitHub Pages at <https://cdefrancesco87.github.io>.

> Work in progress: the walking skeleton is being built. Architecture diagram, required
> secrets, the Contentful fallback table and the demo switches are documented here as each
> milestone lands.

## Setup

Requires Node 22 (see `.nvmrc`) and pnpm (version pinned in `package.json`).

```sh
pnpm install   # also installs the git hooks
pnpm build     # shell and remotes
pnpm e2e       # Playwright on the built site
```

## Workspace

| Path                 | Kind        | Purpose                                             |
| -------------------- | ----------- | --------------------------------------------------- |
| `projects/shell`     | application | Host: layout, navigation, routing, home, 404        |
| `projects/mfe-about` | remote      | Experience, skills, contacts on `/about`            |
| `projects/ui`        | library     | Presentational components (atomic design) and theme |
| `projects/core`      | library     | Models, content access, i18n, theme state           |
| `tools/`, `scripts/` | tooling     | Dev server for e2e, repository checks               |
| `docs/adr/`          | docs        | Architecture decision records                       |

Dependencies flow only from applications to `ui` and `core`; see `eslint.boundaries.mjs`.

## Contributing

Commit rule, hooks and quality gates: see [CONTRIBUTING.md](CONTRIBUTING.md).
