import type { Person } from '@portfolio/core';

/**
 * The person the site is about. The only place for name, role, public
 * contacts and profiles: every page, title and footer reads them from here.
 * Source: the CV. The phone number is deliberately not published.
 */
export const PERSON = {
  givenName: 'Claudio',
  familyName: 'De Francesco',
  role: { it: 'Frontend Engineer · Angular', en: 'Frontend Engineer · Angular' },
  availability: {
    it: 'Disponibile in full remote o al trasferimento',
    en: 'Available fully remote or willing to relocate',
  },
  email: 'c.defrancesco@live.it',
  profiles: [
    {
      network: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/claudio-de-francesco-63a56a2a',
    },
    { network: 'github', label: 'GitHub', url: 'https://github.com/cdefrancesco87' },
  ],
} as const satisfies Person;
