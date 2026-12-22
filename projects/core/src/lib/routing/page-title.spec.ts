import { readPageTitle, withPageTitle } from './page-title';

describe('page title route data', () => {
  it('stores a title that can be read back', () => {
    const title = { it: 'Chi sono', en: 'About' };

    expect(readPageTitle(withPageTitle(title))).toEqual(title);
  });

  it('reads nothing from routes without a title', () => {
    expect(readPageTitle({})).toBeUndefined();
  });
});
