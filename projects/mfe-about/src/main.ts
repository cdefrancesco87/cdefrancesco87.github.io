import { initFederation } from '@angular-architects/native-federation';

// Standalone start of the remote: no manifest, only its own shared packages.
await initFederation();
await import('./bootstrap');
