import type { Project } from '@portfolio/core';
import type { TechnologyCitation } from './technologies';

/**
 * Projects, work first, then personal. Source: the CV, plus this site's own
 * repository. Clients and employers are never named; facts the CV does not
 * give (dates of a single project, its framework) are left out.
 */
export const PROJECTS = [
  {
    slug: 'ai-product-information-management',
    kind: 'work',
    title: {
      it: 'PIM con funzionalità AI',
      en: 'AI-enabled product information management',
    },
    summary: {
      it: 'Interfacce di schede prodotto, gestione traduzioni e sincronizzazione di un PIM con funzionalità AI per una grande azienda di casalinghi.',
      en: 'Product sheet, translation management and synchronization interfaces for an AI-enabled PIM for a major housewares company.',
    },
    highlights: [
      {
        it: 'Sviluppato le interfacce di schede prodotto, gestione traduzioni e sincronizzazione.',
        en: 'Developed the product sheet, translation management and synchronization interfaces.',
      },
      {
        it: 'Sostituito il polling ogni 10 secondi con una sola chiamata al backend per ogni modifica di un elemento, tramite invalidazione delle query di TanStack Query.',
        en: 'Replaced polling every 10 seconds with one backend call per item change, using TanStack Query invalidation.',
      },
    ],
    technologies: ['tanstackQuery'],
  },
  {
    slug: 'technical-drawing-platform',
    kind: 'work',
    title: {
      it: 'Piattaforma di disegno tecnico per il settore dei pallet',
      en: 'Technical drawing platform for the pallet industry',
    },
    summary: {
      it: 'Interfacce di comandi, impostazioni, pannello di amministrazione e reportistica, realizzate in React con Zustand.',
      en: 'Command, settings, admin panel and reporting interfaces, built in React with Zustand.',
    },
    highlights: [
      {
        it: 'Realizzato in React con Zustand le interfacce di comandi, impostazioni, pannello di amministrazione e reportistica.',
        en: 'Built in React with Zustand the command, settings, admin panel and reporting interfaces.',
      },
    ],
    technologies: ['react', 'zustand'],
  },
  {
    slug: 'sim-and-pbx-management',
    kind: 'work',
    title: {
      it: 'Gestionale di SIM, numeri mobili e centralini',
      en: 'SIM, mobile number and PBX management system',
    },
    summary: {
      it: 'Filtri, dashboard e flussi di attivazione SIM per il gestionale di un operatore di telecomunicazioni.',
      en: "Filters, dashboards and SIM activation flows for a telecommunications operator's management system.",
    },
    highlights: [
      {
        it: 'Realizzato filtri, dashboard e flussi di attivazione SIM.',
        en: 'Delivered filters, dashboards and SIM activation flows.',
      },
    ],
    technologies: [],
  },
  {
    slug: 'modular-monorepo-migration',
    kind: 'work',
    title: {
      it: 'Migrazione a un monorepo Angular modulare',
      en: 'Migration to a modular Angular monorepo',
    },
    summary: {
      it: 'Il frontend monolitico di una piattaforma SaaS di consumer intelligence, migrato verso un monorepo con librerie e progetti separati.',
      en: 'The monolithic frontend of a consumer intelligence SaaS platform, migrated to a monorepo with separate libraries and projects.',
    },
    period: { start: '2022-11', end: '2023-05' },
    highlights: [
      {
        it: 'Pianificato con il team frontend la migrazione del frontend monolitico a un monorepo Angular modulare, con librerie e progetti separati.',
        en: 'Planned with the frontend team the migration of the monolithic frontend to a modular Angular monorepo with separate libraries and projects.',
      },
      {
        it: 'Migrato 2 moduli su 4 alla nuova architettura, con rilasci indipendenti tra 3 team.',
        en: 'Migrated 2 of 4 modules to the new architecture, enabling independent releases across 3 teams.',
      },
      {
        it: 'Evoluto una libreria di componenti condivisa, interna al repository, insieme a designer, sviluppatori backend e team R&D AI.',
        en: 'Evolved a shared component library, kept inside the repository, with designers, backend developers and the AI R&D team.',
      },
    ],
    technologies: [
      { id: 'angular', versions: '14–15' },
      'typescript',
      'ngrx',
      'rxjs',
      'monorepo',
      'componentLibraries',
    ],
  },
  {
    slug: 'portfolio',
    kind: 'personal',
    title: { it: 'Questo portfolio', en: 'This portfolio' },
    summary: {
      it: 'Il sito che stai guardando: micro frontend Angular con Native Federation, contenuti tipizzati e quality gate, pubblicato su GitHub Pages.',
      en: 'The site you are looking at: Angular micro frontends with Native Federation, typed content and quality gates, published on GitHub Pages.',
    },
    period: { start: '2026-12' },
    highlights: [
      {
        it: 'Uno shell e remote caricati a runtime con Native Federation; se un remote non si carica, il resto del sito continua a funzionare e offre un nuovo tentativo.',
        en: 'A shell and remotes loaded at runtime with Native Federation; if a remote fails to load, the rest of the site keeps working and offers a retry.',
      },
      {
        it: 'Confini tra librerie verificati dal lint, contenuti tipizzati con le tecnologie citate per id, decisioni architetturali documentate negli ADR.',
        en: 'Library boundaries enforced by lint, typed content citing technologies by id, architecture decisions recorded as ADRs.',
      },
      {
        it: 'Ogni pull request passa lint, unit test, test E2E su desktop e mobile e controlli di accessibilità WCAG 2.2 AA prima del deploy.',
        en: 'Every pull request passes lint, unit tests, desktop and mobile E2E tests and WCAG 2.2 AA accessibility checks before deploying.',
      },
    ],
    technologies: [
      { id: 'angular', versions: '21' },
      'typescript',
      'signals',
      'nativeFederation',
      'primeng',
      'tailwind',
      'vitest',
      'playwright',
      'githubActions',
    ],
    links: [
      {
        label: { it: 'Codice su GitHub', en: 'Code on GitHub' },
        url: 'https://github.com/cdefrancesco87/cdefrancesco87.github.io',
      },
    ],
  },
  {
    slug: 'photographer-showcase',
    kind: 'personal',
    title: {
      it: 'Sito vetrina per un fotografo con CMS headless',
      en: 'Photographer showcase site with a headless CMS',
    },
    summary: {
      it: 'Sito statico in Astro su Cloudflare: i progetti fotografici si pubblicano da Sanity senza toccare il codice e le richieste arrivano da una form di contatto.',
      en: 'A static Astro site on Cloudflare: photo projects are published from Sanity without touching the code, and requests come in through a contact form.',
    },
    period: { start: '2026-12' },
    highlights: [
      {
        it: 'Pagine statiche generate al build dai contenuti pubblicati in Sanity; ogni pubblicazione nello Studio avvia un nuovo deploy tramite webhook, e un contenuto non valido ferma il build lasciando online la versione precedente.',
        en: 'Static pages built from content published in Sanity; every publication in the Studio triggers a new deploy through a webhook, and invalid content stops the build while the previous version stays online.',
      },
      {
        it: 'Form di contatto servita da un solo endpoint Cloudflare Worker: validazione condivisa, rate limit, Turnstile e honeypot, email al proprietario e nessun dato salvato.',
        en: 'Contact form served by a single Cloudflare Worker endpoint: shared validation, rate limiting, Turnstile and a honeypot, an email to the owner and no data stored.',
      },
      {
        it: 'Foto elaborate al build in AVIF, WebP e JPEG in più dimensioni, convertite in sRGB e senza metadati.',
        en: 'Photos processed at build time into AVIF, WebP and JPEG in several sizes, converted to sRGB and stripped of metadata.',
      },
      {
        it: 'Test Playwright e axe su dati di prova in GitHub Actions; Lighthouse mobile a 100 su prestazioni, accessibilità e best practice.',
        en: 'Playwright and axe tests on fixtures in GitHub Actions; Lighthouse mobile at 100 for performance, accessibility and best practices.',
      },
    ],
    technologies: [
      'astro',
      'typescript',
      'sanity',
      'cloudflareWorkers',
      'turnstile',
      'tailwind',
      'playwright',
      'githubActions',
    ],
    links: [
      {
        label: { it: 'Sito online', en: 'Live site' },
        url: 'https://cdframes.it',
      },
    ],
  },
  {
    slug: 'gamified-habit-tracker',
    kind: 'personal',
    title: {
      it: 'App mobile di habit tracking gamificata',
      en: 'Gamified habit tracking mobile app',
    },
    summary: {
      it: "Un'app in React Native ed Expo gestita per fasi come un progetto cliente: analisi dei competitor, specifiche, design delle schermate e sviluppo.",
      en: 'A React Native and Expo app run in phases like a client project: competitor analysis, specifications, screen design and development.',
    },
    period: { start: '2026-09' },
    highlights: [
      {
        it: "Sviluppo di un'app in React Native ed Expo gestita per fasi come un progetto cliente: analisi dei competitor, specifiche, design delle schermate e sviluppo.",
        en: 'Building a React Native and Expo app run in phases like a client project: competitor analysis, specifications, screen design and development.',
      },
      {
        it: "L'app unisce meccaniche da gioco di ruolo, notifiche con azioni rapide e integrazione con Health Connect, Apple Health e smartwatch.",
        en: 'Combining role-playing game mechanics, notifications with quick actions and integration with Health Connect, Apple Health and smartwatches.',
      },
      {
        it: 'Uso di Claude Code (AI) a supporto di analisi, specifiche e design.',
        en: 'Using Claude Code (AI) to support analysis, specifications and design.',
      },
    ],
    technologies: ['reactNative', 'expo', 'typescript', 'sqlite', 'claudeCode'],
  },
] as const satisfies readonly Project<TechnologyCitation>[];

/** Slugs of every project, for routing and static pages. */
export const PROJECT_SLUGS: readonly string[] = PROJECTS.map((project) => project.slug);
