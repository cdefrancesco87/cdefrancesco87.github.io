// Sharing configuration used by the shell and every remote, so they always
// agree on which packages are singletons. See ADR 0002.
const { share, shareAll } = require('@angular-architects/native-federation/config');

const singleton = { singleton: true, strictVersion: true, requiredVersion: 'auto' };

/** Packages shared as singletons between shell and remotes. */
const shared = {
  ...shareAll(singleton),
  // @primeuix/themes exports its presets through a wildcard ("./*"), which is
  // only expanded with resolveGlob; without it '@primeuix/themes/aura' is
  // missing from the import map and the app fails to start.
  ...share({ '@primeuix/themes': { ...singleton, includeSecondaries: { resolveGlob: true } } }),
};

/** Packages never needed at runtime. */
const skip = ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'];

module.exports = { shared, skip };
