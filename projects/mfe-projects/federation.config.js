const { withNativeFederation } = require('@angular-architects/native-federation/config');
const { shared, skip } = require('../../federation.shared');

module.exports = withNativeFederation({
  name: 'mfe-projects',
  // Only the routes are exposed: the shell mounts them under /projects.
  exposes: {
    './routes': './projects/mfe-projects/src/app/app.routes.ts',
  },
  shared,
  skip,
  features: { ignoreUnusedDeps: true },
});
