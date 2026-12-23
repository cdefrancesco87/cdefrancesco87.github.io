# 0007. Share only real singletons through federation

- Status: superseded by 0008
- Date: 2026-12-23
- Amends: 0003 (sharing configuration)

## Context

The home page stayed blank for about 5 seconds on a slow connection (RTT 150 ms,
1.6 Mbit/s), on every visit and not only the first. Most of that time was spent before
Angular started: the browser loaded about 400 modules, in a chain discovered import by
import.

The cause was `shareAll` combined with `@primeuix/themes` shared through `resolveGlob`.
Every shared package and every secondary entry point is its own entry in the import map,
so it is its own request. The Aura preset alone became about 90 modules, and PrimeNG
about 75 more. But only `@portfolio/ui` imports PrimeNG and its themes, and
`@portfolio/ui` is already a shared singleton, so sharing them added requests without
avoiding any duplicate.

## Decision

- `federation.shared.js` lists the shared packages explicitly: `@angular/core`, `common`,
  `platform-browser`, `router`, `forms` (with their secondary entry points) and `rxjs`. The
  workspace libraries stay shared as before.
- PrimeNG and `@primeuix/themes` are no longer shared. They are bundled into the single
  `@portfolio/ui` copy.
- Lint forbids importing `primeng` or `@primeuix/themes` outside `projects/ui`. A direct
  import from the shell or a remote would load a second PrimeNG, without the theme the
  shell configures.
- An e2e budget (`e2e/performance.spec.ts`) fails if the home page loads more than 60
  scripts. A second test checks that the PrimeNG theme is still applied.

## Measurements

Home page, cold cache. Five runs on a local HTTP/2 server with gzip and the throttling
above, as GitHub Pages serves the site; medians.

|                        | Before | After  |
| ---------------------- | ------ | ------ |
| Requests               | 406    | 62     |
| Transferred (gzip)     | 473 KB | 348 KB |
| First contentful paint | 5.0 s  | 3.5 s  |
| Heading visible        | 5.5 s  | 4.1 s  |

About, projects and blog improve by the same amount.

## Consequences

- About 1.5 s less before the first paint, and 85% fewer requests. That matters more on a
  repeat visit: GitHub Pages caches files for only 10 minutes, so after that every file
  must be revalidated.
- A new package shared by a remote must be added to the list on purpose. This is the same
  rule as in 0003: a package the shell does not share is loaded by the remote as its own
  copy.
- The `@primeuix/*` public hoist in `pnpm-workspace.yaml` is still needed. The federation
  build reads the metadata of packages imported by the shared libraries.
- The page is still blank until Angular has started, because `index.html` contains no
  content. Removing that wait needs static markup in the HTML; it is a separate decision.
