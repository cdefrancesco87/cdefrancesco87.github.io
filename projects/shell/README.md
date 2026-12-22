# shell

Host application: layout, navigation, routing, home on `/` and the 404 page. Loads the remotes at runtime through Native Federation (`public/federation.manifest.json`).

- Entry points: `src/main.ts` (federation init), `src/bootstrap.ts`, `src/app/app.routes.ts`.
- Build: `pnpm ng build shell`. Test: `pnpm ng test shell --watch=false`.
