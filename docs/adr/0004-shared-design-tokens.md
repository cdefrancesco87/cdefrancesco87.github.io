# 0004. Share design tokens, not a styled component layer per app

- Status: accepted
- Date: 2026-12-22

## Context

The shell and the remotes must look like one site, in light and dark, and switch theme
together without a reload. PrimeNG and Tailwind both need colours.

## Options

1. Each app styles its own components, with copied values.
2. A shared component library is the only source of look and feel.
3. Shared design tokens (plain CSS variables) that PrimeNG and Tailwind both read.

## Decision

Option 3.

- `design-tokens/tokens.css` holds semantic variables with a light and a dark value,
  selected by `data-theme` on `<html>`. It has no framework code.
- The PrimeNG preset (`ui/src/lib/theme`) and the Tailwind theme
  (`ui/styles/site.css`, `@theme inline`) map to those variables. There is no second
  palette.
- `ui/styles/site.css` is the single style entry point. Only the shell loads it in the
  site; a standalone remote loads the same file.
- A blocking script (`apply-saved-preferences.js`) applies the saved theme and language
  before first paint.

## Consequences

- One attribute switches tokens, PrimeNG and Tailwind together, in every remote.
- Tokens work for any framework, which keeps a future non-Angular page possible without
  sharing Angular components.
- PrimeNG components that read Aura's raw palettes need explicit mapping (for example
  ToggleButton); axe runs in both themes to catch what is missed.
- The CSS cascade layer order must be declared twice, identically: in `site.css` and in
  PrimeNG's `cssLayer.order`. PrimeNG injects its own order statement first; with a
  different order Tailwind's reset strips PrimeNG's spacing.
