import { formatDay, formatPeriod, formatYearMonth } from './experience';

describe('experience periods', () => {
  it('formats a year and month as a short capitalised month, per language', () => {
    expect(formatYearMonth('2023-05', 'it')).toBe('Mag 2023');
    expect(formatYearMonth('2023-05', 'en')).toBe('May 2023');
  });

  it('keeps a year-only date as the year', () => {
    expect(formatYearMonth('2018', 'en')).toBe('2018');
  });

  it('joins start and end with an en dash', () => {
    expect(formatPeriod({ start: '2022-11', end: '2023-05' }, 'en')).toBe('Nov 2022 – May 2023');
  });

  it('says the role is ongoing when there is no end', () => {
    expect(formatPeriod({ start: '2026-09' }, 'it')).toBe('Set 2026 – Presente');
    expect(formatPeriod({ start: '2026-09' }, 'en')).toBe('Sep 2026 – Present');
  });

  it('formats a day in full, per language', () => {
    expect(formatDay('2026-12-10', 'it')).toBe('10 dicembre 2026');
    expect(formatDay('2026-12-10', 'en')).toBe('10 December 2026');
  });
});
