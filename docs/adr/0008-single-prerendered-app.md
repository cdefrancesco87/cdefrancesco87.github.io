# 0008. One prerendered application

- Status: accepted
- Date: 2026-12-23
- Supersedes: 0002, 0003, 0007

## Context

After 0007 the home page still painted nothing for about 3.5 seconds on a slow connection
(RTT 150 ms, 1.6 Mbit/s), on every visit. Two causes, both structural:

- `index.html` held no content, so nothing could be painted before Angular had started.
- With micro frontends Angular can start only after the federation runtime has read the
  manifest, built the import map and loaded the shared packages, and a section only after
  its remote entry and modules: a chain of requests, each paying the round trip.

GitHub Pages serves static files only. It has no custom headers (so no preload or long
cache), caches files for 10 minutes, and answers unknown paths with `404.html` and status 404. Server rendering at request time is not possible.

Micro frontends (0002) were chosen to show the pattern. Their benefits, independent teams
and independent deploys, do not apply to a site with one author and one deploy; their
start-up cost does.

## Options

- **Keep micro frontends and prerender the shell.** Only the shell's markup would be
  static; every section would still wait for its remote.
- **One application, prerendered at build time** with `@angular/ssr` in static output mode.
- **One application plus one section as a Web Component** loaded at runtime, to keep a
  working example of runtime composition. Possible later, from the previous option.

## Decision

- One Angular application, `projects/site`. Each section is a library that exports only
  its routes (`@portfolio/feature-about`, `-projects`, `-blog`), lazy loaded by the site.
  Lint forbids a section to import the site or another section.
- `@angular/ssr` with `outputMode: "static"`: home, about, projects, the blog, every known
  project and every article in the snapshot are prerendered at build time
  (`app.routes.server.ts`). The browser hydrates them, with event replay.
- `404.html` is the client-only page (`index.csr.html`). It serves unknown paths and
  articles published after the last deploy.
- Data a page needs is loaded by a route resolver, so prerendering waits for it and the
  first render in the browser matches the HTML (the blog articles).
- The micro frontend version stays available at the tag `microfrontends-v1`.

## Measurements

Cold cache, local HTTP/2 server with gzip, RTT 150 ms, 1.6 Mbit/s; medians of 7 runs.

|                             | Micro frontends | One app, client-rendered | Prerendered |
| --------------------------- | --------------- | ------------------------ | ----------- |
| Home first contentful paint | 3.46 s          | 1.36 s                   | 0.39 s      |
| Home heading visible        | 3.55 s          | 1.52 s                   | 0.41 s      |
| About heading visible       | 4.04 s          | 2.02 s                   | 0.42 s      |
| Home requests               | 57              | 11                       | 11          |

On the live site, with the same throttling: home first paint 3.8 s before, 0.7 s after.

## Consequences

- Pages are readable as soon as the HTML arrives, and without JavaScript.
- The prerendered text is Italian. A visitor who chose English sees Italian until the app
  starts (about one second on a slow connection), then English. Language URLs (`/en/`)
  with `hreflang` would remove this; they belong with the share pages (M7).
- An article published after the last deploy has no static page. It renders in the
  browser from `404.html`, and so answers with status 404, until the next deploy.
- Hydration adds 35 kB raw (11 kB transferred) to the initial bundle. The initial budget
  warning is 600 kB.
- Code that reads browser state (storage, `matchMedia`, `window`) must run only in the
  browser. `ThemeService` and `LanguageService` guard it with `isPlatformBrowser` and
  `afterNextRender`. The first render uses the defaults, so it matches the HTML.
- A section whose code fails to load (an open tab after a redeploy) loads the page in full
  instead of showing a per-section fallback.
- `federation.shared.js`, the manifest and the `@primeuix/*` hoist are gone, and so is
  the rule that kept `@angular/core/rxjs-interop` out of the remotes.
- **Extracting a section as a Web Component:** the section library already depends only
  on `ui`, `core` and `content`. Add an application that wraps its routes in a custom
  element with `@angular/elements`, build it on its own, and load its script from the
  site under the section's path. Its pages would no longer be prerendered.
