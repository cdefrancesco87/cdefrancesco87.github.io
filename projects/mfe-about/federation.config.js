const { withNativeFederation } = require('@angular-architects/native-federation/config');
const { shared, skip } = require('../../federation.shared');

module.exports = withNativeFederation({
  name: 'mfe-about',
  // Only the routes are exposed: the shell mounts them under /about.
  exposes: {
    './routes': './projects/mfe-about/src/app/app.routes.ts',
  },
  shared,
  skip,
  features: { ignoreUnusedDeps: true },
});
