import type { Translation } from '@portfolio/core';
import { ARCADE_URL, type SiteFeatures } from './site-features';

/** One entry of the home page index: a section of the site, or a site of its own. */
export type HomeIndexEntry = {
  readonly label: Translation;
  readonly description: Translation;
  /** Shown only while this feature is on. */
  readonly feature?: keyof SiteFeatures;
} & ({ readonly link: string } | { readonly href: string });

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
      label: { it: 'Chi sono', en: 'About' },
      description: {
        it: 'Esperienza, competenze e contatti',
        en: 'Experience, skills and contacts',
      },
      link: '/about',
    },
    {
      label: { it: 'Progetti', en: 'Projects' },
      description: {
        it: 'Progetti di lavoro e personali',
        en: 'Work and personal projects',
      },
      link: '/projects',
      feature: 'projects',
    },
    {
      label: { it: 'Blog', en: 'Blog' },
      description: {
        it: 'Note su frontend, architettura e gestione dei progetti',
        en: 'Notes on frontend, architecture and project management',
      },
      link: '/blog',
    },
    {
      label: { it: 'Natale Arcade', en: 'Xmas Arcade' },
      description: {
        it: 'Tre giochi natalizi in pixel art',
        en: 'Three Christmas pixel-art games',
      },
      href: ARCADE_URL,
    },
  ] satisfies HomeIndexEntry[],
} as const;
