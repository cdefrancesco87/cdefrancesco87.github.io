const { withNativeFederation } = require('@angular-architects/native-federation/config');
const { shared, skip } = require('../../federation.shared');

module.exports = withNativeFederation({
  name: 'mfe-blog',
  // Only the routes are exposed: the shell mounts them under /blog.
  exposes: {
    './routes': './projects/mfe-blog/src/app/app.routes.ts',
  },
  shared,
  skip,
  features: { ignoreUnusedDeps: true },
});
