import { routes } from './app.routes';
import { HomePage } from './pages/home/home-page';

describe('shell routes', () => {
  // The home page is the landing page: lazy loading it would add one more
  // request after Angular starts, before anything can be drawn.
  it('ships the home page in the main bundle, not as a lazy chunk', () => {
    const home = routes.find((route) => route.path === '');

    expect(home?.component).toBe(HomePage);
    expect(home?.loadComponent).toBeUndefined();
  });
});
