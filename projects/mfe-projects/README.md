# mfe-projects

Remote application for `/projects` (list) and `/projects/:slug` (detail). Exposes only its
routes (`./routes`, see `federation.config.js`) and also runs standalone on port 4202.

- Data: `PROJECTS` in `@portfolio/content`. An unknown slug renders a "project not found"
  page; on GitHub Pages it is served with status 404, since only known slugs get a static page.
- Entry points: `src/main.ts` (federation init), `src/bootstrap.ts`, `src/app/app.routes.ts`.
- Build: `pnpm ng build mfe-projects`. Test: `pnpm ng test mfe-projects --watch=false`.
