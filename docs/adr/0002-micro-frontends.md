# 0002. Micro frontends for a personal site

- Status: superseded by 0008
- Date: 2026-12-22

## Context

The site is small: home, about, projects and blog. One person builds it. It is
also a showcase of architecture and planning skills for recruiters and tech leads.

## Options

1. A single Angular application with lazy-loaded routes.
2. Micro frontends: a shell that loads independently built remotes at runtime.

## Decision

Option 2. The shell owns layout, navigation, the home page and the 404 page. Each
section (`mfe-about`, then `mfe-projects` and `mfe-blog`) is a remote that exposes only
its routes and also runs standalone.

## Consequences

- The site shows runtime composition, independent builds and failure isolation: a
  remote that fails to load shows a fallback with retry, and the rest of the site works.
- Honest downside: for one developer this costs more than it saves. There are more
  builds, an assembly step, shared-dependency configuration (see 0003) and failure modes
  that a single app does not have, such as manifest and import-map errors. Option 1
  would be the right call for a product of this size; this choice is deliberate because
  the architecture is part of what the site demonstrates.
- Boundaries are enforced by lint (`eslint.boundaries.mjs`): remotes never import each
  other or the shell; shared code lives in `ui` and `core`.
