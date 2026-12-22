import type { Translation } from '@portfolio/core';

/** One entry of the home page index. */
export interface HomeIndexEntry {
  readonly number: string;
  readonly label: Translation;
  readonly description: Translation;
  readonly link: string;
}

/** Home page content. Source: Claudio's CV; nothing here is invented. */
export const HOME_CONTENT = {
  name: 'Claudio De Francesco',
  role: { it: 'Frontend Engineer · Angular', en: 'Frontend Engineer · Angular' },
  intro: {
    it: 'Frontend engineer con 10 anni di esperienza nello sviluppo web, di cui 4 su Angular e TypeScript. L’esperienza da project manager mi permette di stimare, pianificare e lavorare direttamente con clienti e team di prodotto.',
    en: 'Frontend engineer with 10 years of experience in web development, including 4 years on Angular and TypeScript. My project management background lets me estimate, plan and work directly with clients and product teams.',
  },
  indexLabel: { it: 'Indice', en: 'Contents' },
  index: [
    {
      number: '01',
      label: { it: 'Chi sono', en: 'About' },
      description: {
        it: 'Esperienza, competenze e contatti',
        en: 'Experience, skills and contacts',
      },
      link: '/about',
    },
  ] satisfies HomeIndexEntry[],
} as const;
