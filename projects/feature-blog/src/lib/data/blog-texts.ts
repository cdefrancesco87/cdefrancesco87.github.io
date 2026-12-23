import type { Translation } from '@portfolio/core';

/** Interface texts of the blog section. Articles come from Contentful. */
export const BLOG_TEXTS = {
  title: { it: 'Blog', en: 'Blog' },
  intro: {
    it: 'Note su frontend, architettura e gestione dei progetti.',
    en: 'Notes on frontend, architecture and project management.',
  },
  loading: { it: 'Caricamento degli articoli', en: 'Loading articles' },
  empty: { it: 'Nessun articolo ancora.', en: 'No articles yet.' },
  savedOn: {
    it: 'Stai vedendo gli ultimi articoli salvati il',
    en: 'Showing the latest articles saved on',
  },
  onlyIn: { it: 'Disponibile solo in', en: 'Only available in' },
  languageName: {
    it: { it: 'italiano', en: 'Italian' },
    en: { it: 'inglese', en: 'English' },
  },
  tags: { it: 'Argomenti', en: 'Topics' },
  backToList: { it: 'Tutti gli articoli', en: 'All articles' },
  notFound: { it: 'Articolo non trovato', en: 'Article not found' },
  notFoundMessage: {
    it: 'Questo articolo non esiste o ha cambiato indirizzo.',
    en: 'This article does not exist or has moved.',
  },
  unavailable: { it: 'Articoli non disponibili', en: 'Articles unavailable' },
  unavailableMessage: {
    it: 'Al momento non riesco a caricare gli articoli. Intanto puoi guardare i progetti o scrivermi.',
    en: 'Articles cannot be loaded right now. Meanwhile, see the projects or get in touch.',
  },
  projectsLink: { it: 'Progetti', en: 'Projects' },
  aboutLink: { it: 'Contatti', en: 'Contacts' },
  opensInNewTab: { it: 'si apre in una nuova scheda', en: 'opens in a new tab' },
} as const satisfies Record<string, Translation | Record<string, Translation>>;
