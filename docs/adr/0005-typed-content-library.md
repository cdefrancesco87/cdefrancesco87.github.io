# 0005. Keep personal data and technologies in one typed content library

- Status: accepted
- Date: 2026-12-22

## Context

Name, contacts, profiles and technologies appear in several places: page titles, the
footer, the home, the About page, and soon projects and the blog. Written inline, a change
of email or a renamed technology means hunting through templates, and the same technology
ends up spelled three ways ("CI/CD", "GitHub Actions", "Github actions").

## Options

1. Inline strings in each component: simplest, but duplicated and easy to get out of sync.
2. JSON files loaded at runtime: editable without TypeScript, but untyped and one more request.
3. A typed TypeScript library, `@portfolio/content`, compiled into each app.

## Decision

Option 3.

- `PERSON` holds name, role, availability, public email and profiles. Shell, remotes,
  page titles and the static HTML head (written at assembly) all read it.
- `TECHNOLOGIES` is a catalogue keyed by id, declared `as const satisfies Record<string,
Technology>`: the keys become the `TechnologyId` union. Experience and projects cite
  entries by id, optionally with versions (`{ id: 'angular', versions: '17–21' }`), so a
  typo fails to compile (TypeScript even suggests the right id). The skills list is derived
  from the catalogue, grouped by category; `inSkills: false` keeps old stacks out of it.
- Types and pure helpers (`fullName`, `contactLinks`, `formatPeriod`, `groupTechnologies`)
  live in `@portfolio/core`; content holds data only. Lint boundaries enforce it: `ui` and
  `core` cannot import content, content imports only types from core.

## Consequences

- One edit changes the data everywhere, and the compiler checks every citation.
- Changing content needs a rebuild and deploy, which is how the site ships anyway. The blog,
  which changes more often, will come from Contentful instead (M4).
- Each remote bundles the content it uses; the data is small, so this costs little.
