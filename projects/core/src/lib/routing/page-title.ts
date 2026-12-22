import type { Data } from '@angular/router';
import type { Translation } from '../i18n/language.service';

/** Route data key holding a page title in every language. */
export const PAGE_TITLE_KEY = 'pageTitle';

/**
 * Route data giving a page its title in every language. Used by the shell's
 * title strategy, for shell routes and remote routes alike.
 */
export function withPageTitle(title: Translation): Data {
  return { [PAGE_TITLE_KEY]: title };
}

/** The page title stored in route data by {@link withPageTitle}, if any. */
export function readPageTitle(data: Data): Translation | undefined {
  return data[PAGE_TITLE_KEY] as Translation | undefined;
}
