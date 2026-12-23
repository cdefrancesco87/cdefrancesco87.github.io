# @portfolio/core

State and contracts shared by the site and its sections, as singletons. No dependency on
`@portfolio/ui` and no UI.

- `ThemeService`: light, dark or system (default), persisted, applied as `data-theme` on
  `<html>`; follows the operating system live while the choice is "system".
- `LanguageService`: Italian (default) or English, persisted, switches at runtime
  without a reload and keeps `<html lang>` in step. `translate()` gives a signal per text.
- `withPageTitle` / `readPageTitle`: route data contract for translated page titles,
  used by the site's and the sections' routes alike.

Entry point: `src/public-api.ts` (import as `@portfolio/core`).
Test: `pnpm ng test core --watch=false --configuration ci` (fails below 90% coverage).
