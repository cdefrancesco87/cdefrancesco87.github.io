import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { FULL_PAGE_LOAD, withFullPageLoadOnNavigationError } from './full-page-load-on-error';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class EmptyPage {}

// A redeploy replaces every hashed chunk: an open tab then asks for files that
// no longer exist, and the lazy section cannot load.
const missingChunk = () =>
  Promise.reject(new TypeError('Failed to fetch dynamically imported module'));

function setUp() {
  const fullPageLoad = vi.fn();
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          { path: '', component: EmptyPage },
          { path: 'about', loadChildren: missingChunk },
        ],
        withFullPageLoadOnNavigationError(),
      ),
      { provide: FULL_PAGE_LOAD, useValue: fullPageLoad },
    ],
  });
  return { router: TestBed.inject(Router), fullPageLoad };
}

describe('withFullPageLoadOnNavigationError', () => {
  it('loads the target page in full when a later navigation fails', async () => {
    const { router, fullPageLoad } = setUp();
    await router.navigateByUrl('/');

    await router.navigateByUrl('/about').catch(() => undefined);

    expect(fullPageLoad).toHaveBeenCalledWith('/about');
  });

  it('leaves a failing first navigation alone, so a page never reloads in a loop', async () => {
    const { router, fullPageLoad } = setUp();

    await router.navigateByUrl('/about').catch(() => undefined);

    expect(fullPageLoad).not.toHaveBeenCalled();
  });
});
