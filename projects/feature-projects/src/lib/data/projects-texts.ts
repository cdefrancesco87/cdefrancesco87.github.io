import type { Translation } from '@portfolio/core';

/** Interface texts of the projects section. Project data lives in @portfolio/content. */
export const PROJECTS_TEXTS = {
  title: { it: 'Progetti', en: 'Projects' },
  intro: {
    it: 'Una selezione di progetti di lavoro e personali. Clienti e aziende non sono nominati.',
    en: 'A selection of work and personal projects. Clients and companies are not named.',
  },
  kinds: {
    work: { it: 'Lavoro', en: 'Work' },
    personal: { it: 'Progetti personali', en: 'Personal projects' },
  },
  kind: {
    work: { it: 'Progetto di lavoro', en: 'Work project' },
    personal: { it: 'Progetto personale', en: 'Personal project' },
  },
  technologies: { it: 'Tecnologie', en: 'Technologies' },
  whatIDid: { it: 'Cosa ho fatto', en: 'What I did' },
  links: { it: 'Link', en: 'Links' },
  opensInNewTab: { it: 'si apre in una nuova scheda', en: 'opens in a new tab' },
  backToList: { it: 'Tutti i progetti', en: 'All projects' },
  notFound: { it: 'Progetto non trovato', en: 'Project not found' },
  notFoundMessage: {
    it: 'Questo progetto non esiste o ha cambiato indirizzo.',
    en: 'This project does not exist or has moved.',
  },
} as const satisfies Record<string, Translation | Record<string, Translation>>;
