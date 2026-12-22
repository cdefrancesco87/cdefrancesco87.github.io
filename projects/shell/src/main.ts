import { initFederation } from '@angular-architects/native-federation';

const MANIFEST_URL = 'federation.manifest.json';

// The shell must start even when the manifest cannot be loaded. Without a
// manifest, initFederation throws before adding the import map, and Angular
// itself could not be resolved: a blank page. Falling back to no remotes still
// registers the shell's own shared packages, so only pages that need a remote
// degrade, and they show their own fallback.
async function initFederationSafely(): Promise<void> {
  try {
    await initFederation(MANIFEST_URL);
  } catch (error: unknown) {
    console.error('Federation manifest unavailable, starting without remotes', error);
    await initFederation({});
  }
}

await initFederationSafely();
await import('./bootstrap');
