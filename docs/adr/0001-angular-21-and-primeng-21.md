# 0001. Angular 21 with PrimeNG 21

- Status: accepted
- Date: 2026-12-22

## Context

The brief asks for the latest Angular major supported by both PrimeNG and Native
Federation, with Angular 22 as the baseline. On 2026-12-22:

- PrimeNG 22 (22.1.6) requires a PrimeUI license key. Individuals get a free
  Community License, renewed every 12 months, and the key ends up in the client bundle.
- PrimeNG 21 (21.1.10, dist-tag `v21-stable`) is released under the MIT license. The
  `-lts` builds of 21 are commercial and are not used.
- Native Federation has a release for each major: 21.2.6 for Angular 21.

## Options

1. Angular 22 + PrimeNG 22 with a Community License key injected at build time.
2. Angular 21 + PrimeNG 21 (MIT).
3. Angular 22 without PrimeNG.

## Decision

Option 2: Angular 21.2, PrimeNG 21.1.10, `@primeuix/themes` 2.0.3 and Native Federation
21.2.6. `@primeuix/themes` 3.x needs `@primeuix/styled` ^1.2 while PrimeNG 21 uses ^0.7,
so themes stays on 2.x.

## Consequences

- No license key, secret or yearly renewal; the license is plain MIT.
- This departs from the Angular 22 baseline of the brief.
- Angular 21 is in long-term support until about May 2027. Moving to 22 then means
  PrimeNG 22 and its license key, or another component library.
- Features introduced in Angular 22 are not available.
