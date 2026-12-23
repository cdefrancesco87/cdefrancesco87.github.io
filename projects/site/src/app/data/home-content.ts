import type { Translation } from '@portfolio/core';

/** One entry of the home page index. */
export interface HomeIndexEntry {
  readonly number: string;
  readonly label: Translation;
  readonly description: Translation;
  readonly link: string;
}

/**
 * Home page content. Name and role come from PERSON (@portfolio/content).
 * Source: the CV; nothing here is invented.
 */
export const HOME_CONTENT = {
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
    {
      number: '02',
      label: { it: 'Progetti', en: 'Projects' },
      description: {
        it: 'Progetti di lavoro e personali',
        en: 'Work and personal projects',
      },
      link: '/projects',
    },
    {
      number: '03',
      label: { it: 'Blog', en: 'Blog' },
      description: {
        it: 'Note su frontend, architettura e gestione dei progetti',
        en: 'Notes on frontend, architecture and project management',
      },
      link: '/blog',
    },
  ] satisfies HomeIndexEntry[],
} as const;
