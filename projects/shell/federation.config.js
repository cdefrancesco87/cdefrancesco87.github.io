const { withNativeFederation } = require('@angular-architects/native-federation/config');
const { shared, skip } = require('../../federation.shared');

module.exports = withNativeFederation({
  name: 'shell',
  shared,
  skip,
  features: { ignoreUnusedDeps: true },
});
