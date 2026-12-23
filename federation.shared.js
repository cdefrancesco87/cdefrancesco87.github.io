// Sharing configuration used by the shell and every remote, so they always
// agree on which packages are singletons. See ADR 0003 and ADR 0007.
const { share } = require('@angular-architects/native-federation/config');

const singleton = { singleton: true, strictVersion: true, requiredVersion: 'auto' };

/**
 * Packages shared as singletons between shell and remotes: Angular and RxJS,
 * which must exist once on the page. Each shared package (and each of its
 * secondary entry points) becomes its own module in the import map, loaded with
 * its own request, so only what really needs to be a singleton is listed.
 *
 * PrimeNG and @primeuix/themes are deliberately not shared: only @portfolio/ui
 * imports them, and @portfolio/ui is itself shared, so they are bundled into
 * that single copy. Sharing them cost about 300 extra requests on the home page
 * (ADR 0007). Lint forbids importing them outside ui.
 */
const shared = share(
  Object.fromEntries(
    [
      '@angular/core',
      '@angular/common',
      '@angular/platform-browser',
      '@angular/router',
      '@angular/forms',
      'rxjs',
    ].map((name) => [name, singleton]),
  ),
);

/** Packages never needed at runtime. */
const skip = ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'];

module.exports = { shared, skip };
