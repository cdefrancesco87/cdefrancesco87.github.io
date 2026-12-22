# @portfolio/ui

Presentational building blocks (atoms, molecules, organisms, templates) and the theme. No routing, data access or app state, and no dependency on `@portfolio/core`.

- Entry point: `src/public-api.ts` (import as `@portfolio/ui`).
- Styles: `styles/site.css`, the single style entry point (tokens, fonts, Tailwind, PrimeNG layer order).
- Test: `pnpm ng test ui --watch=false --configuration ci` (fails below 90% coverage).
