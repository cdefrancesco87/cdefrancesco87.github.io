import { routes } from './app.routes';
import { SITE_FEATURES } from './data/site-features';
import { HomePage } from './pages/home/home-page';

describe('site routes', () => {
  // The home page is the landing page: lazy loading it would add one more
  // request after Angular starts, before anything can be drawn.
  it('ships the home page in the main bundle, not as a lazy chunk', () => {
    const home = routes.find((route) => route.path === '');

    expect(home?.component).toBe(HomePage);
    expect(home?.loadComponent).toBeUndefined();
  });

  it.runIf(!SITE_FEATURES.projects)('has no projects section while it is hidden', () => {
    expect(routes.find((route) => route.path === 'projects')).toBeUndefined();
  });
});
