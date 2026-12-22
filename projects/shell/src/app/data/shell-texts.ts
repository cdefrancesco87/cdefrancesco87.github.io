import type { Translation } from '@portfolio/core';

/** Interface texts of the shell, in every language. */
export const SHELL_TEXTS = {
  skipLink: { it: 'Vai al contenuto', en: 'Skip to content' },
  mainNavigation: { it: 'Navigazione principale', en: 'Main navigation' },
  home: { it: 'Home', en: 'Home' },
  about: { it: 'Chi sono', en: 'About' },
  projects: { it: 'Progetti', en: 'Projects' },
  blog: { it: 'Blog', en: 'Blog' },
  language: { it: 'Lingua', en: 'Language' },
  theme: { it: 'Tema', en: 'Theme' },
  themeSystem: { it: 'Auto', en: 'Auto' },
  themeLight: { it: 'Chiaro', en: 'Light' },
  themeDark: { it: 'Scuro', en: 'Dark' },
  notFoundTitle: { it: 'Pagina non trovata', en: 'Page not found' },
  notFoundMessage: {
    it: 'Questa pagina non esiste o è stata spostata.',
    en: 'This page does not exist or has moved.',
  },
  backHome: { it: 'Torna alla home', en: 'Back to the home page' },
  remoteUnavailableTitle: { it: 'Sezione non disponibile', en: 'Section unavailable' },
  remoteUnavailableMessage: {
    it: 'Questa sezione non si è caricata. Il resto del sito funziona: riprova tra poco.',
    en: 'This section did not load. The rest of the site works: please try again shortly.',
  },
  retry: { it: 'Riprova', en: 'Try again' },
  contacts: { it: 'Contatti', en: 'Contacts' },
  opensInNewTab: { it: 'si apre in una nuova scheda', en: 'opens in a new tab' },
} as const satisfies Record<string, Translation>;
