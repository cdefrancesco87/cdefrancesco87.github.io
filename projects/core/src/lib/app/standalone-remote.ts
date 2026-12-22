import {
  makeEnvironmentProviders,
  provideBrowserGlobalErrorListeners,
  type EnvironmentProviders,
} from '@angular/core';
import { provideRouter, type Routes } from '@angular/router';

/**
 * What a remote needs to start on its own, outside the site: error listeners
 * and its routes. Inside the site the shell provides all of this.
 */
export function provideStandaloneRemote(routes: Routes): EnvironmentProviders {
  return makeEnvironmentProviders([provideBrowserGlobalErrorListeners(), provideRouter(routes)]);
}
