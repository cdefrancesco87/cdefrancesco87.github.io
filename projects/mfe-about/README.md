# mfe-about

Remote application for `/about`. Exposes only its routes (`./routes`, see `federation.config.js`) and also runs standalone.

- Entry points: `src/main.ts` (federation init), `src/bootstrap.ts`, `src/app/app.routes.ts`.
- Build: `pnpm ng build mfe-about`. Test: `pnpm ng test mfe-about --watch=false`.
