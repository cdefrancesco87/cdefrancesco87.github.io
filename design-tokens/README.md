# design-tokens

Plain CSS custom properties: the only place where colours, fonts, radii, shadows and
motion are defined. No Angular or other framework code.

- `tokens.css`: semantic variables (`--color-surface`, `--color-text`, `--color-accent`, …),
  each with a light and a dark value selected by `data-theme` on `<html>`.
- Read by the Tailwind theme (`projects/ui/styles/site.css`) and by the PrimeNG preset
  (`projects/ui/src/lib/theme/`).
- Motion durations drop to 0 under `prefers-reduced-motion`.
- `apply-saved-preferences.js`: runs in `<head>` before first paint. It applies the theme
  (fixed to dark for now by its `FIXED_THEME`, kept in step with the site's), the saved
  language, and marks the christmas season (1 December to 6 January) as
  `data-season="christmas"`, which the `christmas:` Tailwind variant reads.

Check contrast (WCAG 2.2 AA) when changing a colour: e2e runs axe in both themes.
