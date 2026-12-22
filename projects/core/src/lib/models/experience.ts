import type { Language, Translation } from '../i18n/language.service';

/** A date as "YYYY" or "YYYY-MM". */
export type YearMonth = `${number}` | `${number}-${number}`;

/** When something happened; no end means ongoing. */
export interface Period {
  readonly start: YearMonth;
  readonly end?: YearMonth;
}

/**
 * One role in the career timeline. `Citation` is the type used to cite
 * technologies (from the content catalogue), so only known ids compile.
 */
export interface Experience<Citation> {
  readonly role: string;
  readonly organisation: string;
  readonly period: Period;
  /** Optional context line, e.g. what the company does. */
  readonly summary?: Translation;
  readonly highlights: readonly Translation[];
  readonly technologies: readonly Citation[];
}

const ONGOING: Translation = { it: 'Presente', en: 'Present' };

/** "2023-05" → "Mag 2023" (it) / "May 2023" (en); "2018" stays "2018". */
export function formatYearMonth(date: YearMonth, language: Language): string {
  const [year, month] = date.split('-') as [string, string?];
  if (month === undefined) return year;
  const name = new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' })
    .format(new Date(Date.UTC(Number(year), Number(month) - 1)))
    .replace('.', '');
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}

/** "Nov 2022 – May 2023", or "Sep 2026 – Present" when ongoing. */
export function formatPeriod(period: Period, language: Language): string {
  const end = period.end ? formatYearMonth(period.end, language) : ONGOING[language];
  return `${formatYearMonth(period.start, language)} – ${end}`;
}

/** "2026-12-10" → "10 dicembre 2026" (it) / "10 December 2026" (en). */
export function formatDay(date: string, language: Language): string {
  return new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'it', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
}
