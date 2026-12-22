import { initFederation } from '@angular-architects/native-federation';

// The app must start even when federation cannot initialise (for example an
// unreachable manifest): pages that need a remote show their own fallback,
// and the rest of the site keeps working.
async function initFederationSafely(): Promise<void> {
  try {
    await initFederation('federation.manifest.json');
  } catch (error: unknown) {
    console.error('Federation initialisation failed', error);
  }
}

await initFederationSafely();
await import('./bootstrap');
