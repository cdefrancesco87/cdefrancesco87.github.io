# site

The application: layout, navigation, routing, the home page on `/` and the 404 page. Each
section (`@portfolio/feature-about`, `-projects`, `-blog`) is a library loaded lazily under
its path.

- Entry points: `src/main.ts`, `src/app/app.config.ts`, `src/app/app.routes.ts`.
- Run: `pnpm start` (http://localhost:4200). Build: `pnpm build` (site in `dist/site`).
- Test: `pnpm ng test site --watch=false`.
