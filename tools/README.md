# tools

Node scripts for development and CI, with their tests (`*.test.mjs`, Node test runner).

- `serve-pages.mjs`: serves a built site like GitHub Pages (`404.html` with status 404 for
  unknown paths). Used by Playwright. `node tools/serve-pages.mjs <folder> [port]`.
- `eslint-boundaries.test.mjs`, `commitlint.test.mjs`, `check-ai-files.test.mjs`: tests of
  the repository rules.

Run all tests with `pnpm test:tools`.
