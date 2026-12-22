import { ChangeDetectionStrategy, Component } from '@angular/core';
import type { Routes } from '@angular/router';
import { RemoteUnavailablePage } from '../pages/remote-unavailable/remote-unavailable-page';
import { loadRemoteRoutes } from './load-remote-routes';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class AboutPage {}

describe('loadRemoteRoutes', () => {
  it('returns the routes exposed by the remote', async () => {
    const remoteRoutes: Routes = [{ path: '', component: AboutPage }];
    const load = vi.fn().mockResolvedValue({ routes: remoteRoutes });

    const routes = await loadRemoteRoutes('mfeAbout', load);

    expect(load).toHaveBeenCalledWith({ remoteName: 'mfeAbout', exposedModule: './routes' });
    expect(routes).toBe(remoteRoutes);
  });

  it('falls back to the unavailable page for every path when the remote fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const load = vi.fn().mockRejectedValue(new Error('network down'));

    const routes = await loadRemoteRoutes('mfeAbout', load);

    expect(routes).toEqual([{ path: '**', component: RemoteUnavailablePage }]);
  });

  it('falls back when the remote exposes no routes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const load = vi.fn().mockResolvedValue({ somethingElse: true });

    const routes = await loadRemoteRoutes('mfeAbout', load);

    expect(routes).toEqual([{ path: '**', component: RemoteUnavailablePage }]);
  });
});
