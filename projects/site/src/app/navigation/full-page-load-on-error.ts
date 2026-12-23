import { DOCUMENT, InjectionToken, inject } from '@angular/core';
import { Router, withNavigationErrorHandler } from '@angular/router';

/** Opens a url with a full page load. A token, so tests can observe it. */
export const FULL_PAGE_LOAD = new InjectionToken<(url: string) => void>('FULL_PAGE_LOAD', {
  providedIn: 'root',
  factory: () => {
    const location = inject(DOCUMENT).location;
    return (url) => {
      location.assign(url);
    };
  },
});

/**
 * When a navigation fails, loads the target page in full instead of leaving
 * the visitor on a page where the click did nothing. The usual cause is a
 * redeploy: an open tab asks for section chunks that no longer exist, and a
 * full load brings the new HTML and chunks. A failing first navigation is
 * left alone, so a page that cannot load never reloads in a loop.
 */
export function withFullPageLoadOnNavigationError() {
  return withNavigationErrorHandler((error) => {
    if (!inject(Router).navigated) return;
    inject(FULL_PAGE_LOAD)(error.url);
  });
}
