# 0006. Blog: one ArticleSource, a snapshot as a lazy chunk, no experimental resource API

- Status: accepted
- Date: 2026-12-22

## Context

The blog reads articles from Contentful, but a visitor must never see an empty page: a
snapshot of the latest articles ships with the site (PROMPT, "Fallback"). The snapshot is
written in CI by a script that must reuse the site's mapping and validation. The brief also
asks for `httpResource`/`resource`, but in Angular 21.2 both are still `@experimental`, and
the same brief forbids experimental APIs (a lint error here).

## Decision

- **One interface, `ArticleSource`** (`list()` → articles, `origin`, `savedAt`), provided per
  route through the `ARTICLE_SOURCE` token. M4 ships the snapshot implementation; M5 adds the
  live one and the policy that chooses. Pages only read `origin`/`savedAt` for the notice.
- **Mapping and validation live in `mfe-blog/src/app/articles`** and are pure TypeScript:
  `mapArticles` turns a Content Delivery API response (`locale=*`) into typed articles or
  throws `ArticleValidationError`; `mapRichText` keeps only allow-listed nodes (h2, h3, lists,
  quote, hr, http/https/mailto links, images) and produces `@portfolio/ui` rich text. The
  refresh script imports the same files through esbuild (`tools/import-typescript.mjs`).
- **Rich text never becomes HTML**: the ui renderer interpolates text into a closed set of
  elements. No `innerHTML`, no `bypassSecurityTrustHtml`.
- **The snapshot is `projects/mfe-blog/snapshot/articles.json`, imported dynamically**: the
  bundler emits it as a separate chunk, loaded only when the blog needs it, and it is always
  in step with the deployed code. Every image (covers and body images) is copied to `/mfe-blog/snapshot-images/` and
  resolved against the remote's own URL (`import.meta.url`), so they work in the site and
  when the remote runs standalone.
- **No `resource()`**: a small `asyncValue()` in core (signals + a promise, latest load wins,
  `reload()` for "try again") covers what the pages need with stable APIs. Switch to
  `resource`/`httpResource` once they are stable.

## Consequences

- Changing the snapshot needs a rebuild, which the refresh workflow (M6) does anyway.
- The snapshot holds up to 5 articles (`SNAPSHOT_SIZE`), from 1 upwards; zero replaces a
  non-empty snapshot only with `--allow-empty`.
- Contentful locale codes are a constant (`CONTENTFUL_LOCALES`) that must match the space.
