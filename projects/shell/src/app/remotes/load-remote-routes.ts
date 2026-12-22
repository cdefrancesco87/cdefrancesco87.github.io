import { loadRemoteModule } from '@angular-architects/native-federation';
import type { Routes } from '@angular/router';
import { RemoteUnavailablePage } from '../pages/remote-unavailable/remote-unavailable-page';

/** Every remote exposes its routes under this name (see its federation.config.js). */
const EXPOSED_ROUTES = './routes';

type RemoteModuleLoader = (options: {
  remoteName: string;
  exposedModule: string;
}) => Promise<unknown>;

function hasRoutes(module: unknown): module is { routes: Routes } {
  return (
    typeof module === 'object' &&
    module !== null &&
    Array.isArray((module as { routes?: unknown }).routes)
  );
}

/**
 * Loads a remote's routes for lazy loading in the shell. If the remote cannot
 * be loaded, every path under it shows the "unavailable" page with a retry,
 * and the rest of the site keeps working.
 */
export async function loadRemoteRoutes(
  remoteName: string,
  load: RemoteModuleLoader = loadRemoteModule,
): Promise<Routes> {
  try {
    const module = await load({ remoteName, exposedModule: EXPOSED_ROUTES });
    if (hasRoutes(module)) return module.routes;
    console.error(`Remote "${remoteName}" does not expose routes`);
  } catch (error: unknown) {
    console.error(`Remote "${remoteName}" could not be loaded`, error);
  }
  return [{ path: '**', component: RemoteUnavailablePage }];
}
