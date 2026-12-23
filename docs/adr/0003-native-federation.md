# 0003. Native Federation on the esbuild builder

- Status: superseded by 0008
- Date: 2026-12-22

## Context

Micro frontends (0002) need a way to load remotes at runtime and share Angular,
PrimeNG and the workspace libraries as singletons. The Angular CLI builds with esbuild;
webpack is not to be used.

## Options

1. Module Federation (webpack).
2. Native Federation (`@angular-architects/native-federation`): import maps and ES
   modules, on top of the esbuild application builder.
3. Hand-written dynamic imports between separately deployed bundles.

## Decision

Option 2, version 21.2.6 (matches Angular 21, see 0001).

- The shell reads `federation.manifest.json`; remotes are listed with their path on the
  site (`/mfe-about/remoteEntry.json`), so there are no localhost URLs in production.
- `federation.shared.js` is the one sharing configuration used by the shell and every
  remote, with strict singletons. It originally used `shareAll`, plus `@primeuix/themes`
  with `resolveGlob`; 0007 replaced both with an explicit list (Angular and RxJS).
- pnpm does not hoist transitive packages, which the federation build looks for in the
  top-level `node_modules`: `@primeuix/*` is publicly hoisted (`pnpm-workspace.yaml`)
  and `@softarc/native-federation-runtime` is a direct dependency.
- If the manifest cannot be loaded the shell starts without remotes, instead of a blank
  page (e2e `federation-resilience.spec.ts`).

## Consequences

- Standard browser mechanisms (import maps, ES modules), and no webpack.
- The 21.x package depends on `@angular-devkit/build-angular`, which brings webpack in as
  a transitive dependency. It is installed but not used to build.
- Sharing problems only show up at runtime: a missing import-map entry builds without
  error. The production build fails on any federation warning, and the e2e suite runs on
  the assembled artifact before every deploy.
- A failed dynamic import stays cached for the life of the page, so "retry" reloads it.
- A remote gets the shell's copy of each shared package, and the shell shares only what it
  imports (`ignoreUnusedDeps`). A secondary entry point used only by a remote, such as
  `@angular/core/rxjs-interop`, would load the remote's own copy, bound to a second Angular
  core (error NG0203). Lint forbids rxjs-interop in remotes; before adding another Angular
  secondary entry point to a remote, import it in the shell too or check it at runtime.
