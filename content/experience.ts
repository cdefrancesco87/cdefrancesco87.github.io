import type { Experience, Translation } from '@portfolio/core';
import type { TechnologyCitation } from './technologies';

/**
 * Career timeline, most recent first. Source: the CV (IT and EN). Employers
 * are named; clients never are, projects are described generically.
 * Technologies are cited by catalogue id.
 */
export const EXPERIENCE = [
  {
    role: 'Project Manager & Frontend Developer',
    organisation: 'Geckosoft',
    period: { start: '2024-11', end: '2026-08' },
    summary: {
      it: 'Software house con progetti per clienti B2B e pubblica amministrazione. Ruolo diviso circa a metà tra sviluppo frontend e project management.',
      en: 'Software house with projects for B2B clients and public administration. Role split about evenly between frontend development and project management.',
    },
    highlights: [
      {
        it: 'Sviluppato applicazioni per i clienti in Angular 17-21 con standalone components, Signals, nuovo control flow e OnPush change detection, con componenti organizzati secondo Atomic Design.',
        en: 'Built client applications in Angular 17-21 with standalone components, Signals, the new control flow and OnPush change detection, organizing components by Atomic Design.',
      },
      {
        it: 'Introdotto i test E2E con Playwright, riducendo di circa il 20% regressioni e bug riscontrati dopo ogni rilascio, insieme a unit test con Jasmine e pipeline CI/CD con GitHub Actions.',
        en: 'Introduced Playwright E2E tests, reducing regressions and bugs found after each release by about 20%, alongside Jasmine unit tests and GitHub Actions CI/CD pipelines.',
      },
      {
        it: 'Sostituito il polling ogni 10 secondi con una sola chiamata al backend per ogni modifica di un elemento nel PIM, tramite invalidazione delle query di TanStack Query.',
        en: 'Replaced polling every 10 seconds with one backend call per item change in the PIM, using TanStack Query invalidation.',
      },
      {
        it: 'Creato un helper riutilizzabile per il virtual scrolling, applicato a tabelle e liste con grandi volumi di dati.',
        en: 'Created a reusable virtual scrolling helper and applied it to tables and item lists with large data volumes.',
      },
      {
        it: 'Sviluppato le interfacce di schede prodotto, gestione traduzioni e sincronizzazione di un PIM con funzionalità AI per una grande azienda di casalinghi.',
        en: 'Developed product sheet, translation management and synchronization interfaces for an AI-enabled PIM for a major housewares company.',
      },
      {
        it: 'Realizzato in React con Zustand le interfacce di comandi, impostazioni, pannello di amministrazione e reportistica di una piattaforma di disegno tecnico per il settore dei pallet.',
        en: 'Built in React with Zustand the command, settings, admin panel and reporting interfaces of a technical drawing platform for the pallet industry.',
      },
      {
        it: 'Realizzato filtri, dashboard e flussi di attivazione SIM per il gestionale di SIM, numeri mobili e centralini di un operatore di telecomunicazioni.',
        en: "Delivered filters, dashboards and SIM activation flows for a telecommunications operator's management system for SIMs, mobile numbers and PBX.",
      },
      {
        it: 'Integrato Sentry e Amplitude per il monitoraggio, dando al team log degli errori leggibili per diagnosticare i bug segnalati.',
        en: 'Integrated Sentry and Amplitude for monitoring, giving the team readable error logs to diagnose reported bugs.',
      },
      {
        it: 'Svolto code review come pratica standard in team da 2 a 5 sviluppatori.',
        en: 'Performed code reviews as standard practice in teams of 2 to 5 developers.',
      },
      {
        it: 'Gestito 3 progetti come referente del cliente: 2 su 3 consegnati nei tempi e nel budget; 2 clienti su 3 ci hanno affidato nuovi lavori.',
        en: "Managed 3 projects as the client's point of contact: 2 of 3 delivered on time and on budget; 2 of 3 clients commissioned new work.",
      },
    ],
    technologies: [
      { id: 'angular', versions: '17–21' },
      'typescript',
      'signals',
      'react',
      'zustand',
      'tanstackQuery',
      'jasmine',
      'playwright',
      'githubActions',
      'sentry',
      'amplitude',
    ],
  },
  {
    role: 'Project Manager',
    organisation: 'KPI6',
    period: { start: '2023-05', end: '2024-11' },
    summary: {
      it: 'Piattaforma SaaS basata su AI per consumer intelligence e ricerche di mercato. Full remote.',
      en: 'AI-based SaaS platform for consumer intelligence and market research. Fully remote.',
    },
    highlights: [
      {
        it: "Coordinato un team di 10-12 persone in Agile/Scrum, dopo aver coordinato progetti fin dall'ingresso come sviluppatore.",
        en: 'Coordinated a 10-12 person team in Agile/Scrum, after coordinating projects since joining as a developer.',
      },
    ],
    technologies: ['scrum', 'jira', 'estimation', 'stakeholders'],
  },
  {
    role: 'Frontend Developer',
    organisation: 'KPI6',
    period: { start: '2022-11', end: '2023-05' },
    summary: { it: 'Full remote.', en: 'Fully remote.' },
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
        it: 'Sviluppato funzionalità in Angular 14-15, TypeScript, NgRx e RxJS, coperte da unit test con Jasmine e rilasciate tramite GitHub Actions.',
        en: 'Developed features in Angular 14-15, TypeScript, NgRx and RxJS, covered by Jasmine unit tests and released through GitHub Actions.',
      },
      {
        it: 'Evoluto una libreria di componenti condivisa, interna al repository, insieme a designer, sviluppatori backend e team R&D AI, con code review come pratica standard.',
        en: 'Evolved a shared component library, kept inside the repository, with designers, backend developers and the AI R&D team, with code review as standard practice.',
      },
      {
        it: 'Integrato Amplitude per individuare i moduli più usati e Sentry per il monitoraggio degli errori.',
        en: 'Integrated Amplitude to identify the most-used modules and Sentry for error monitoring.',
      },
    ],
    technologies: [
      { id: 'angular', versions: '14–15' },
      'typescript',
      'ngrx',
      'rxjs',
      'monorepo',
      'jasmine',
      'playwright',
      'githubActions',
      'amplitude',
      'sentry',
    ],
  },
  {
    role: 'Web Application Developer',
    organisation: 'Netfarm',
    period: { start: '2018', end: '2022' },
    highlights: [
      {
        it: 'Sviluppato il frontend di applicazioni web per clienti B2B nei settori del trasporto pubblico e marittimo con Java GWT, Vue.js e Python/Django.',
        en: 'Developed frontends of web applications for B2B clients in public transport and maritime shipping with Java GWT, Vue.js and Python/Django.',
      },
      {
        it: 'Realizzato siti WordPress e Joomla, lavorando con metodologia Agile.',
        en: 'Built WordPress and Joomla sites, working with Agile methodology.',
      },
    ],
    technologies: ['gwt', 'vue', 'django', 'php', 'wordpress', 'joomla'],
  },
  {
    role: 'Junior Web Developer',
    organisation: 'Thetis',
    period: { start: '2016', end: '2018' },
    highlights: [
      {
        it: 'Realizzato siti vetrina in WordPress, HTML, CSS e PHP, con attenzione alla SEO.',
        en: 'Built showcase websites in WordPress, HTML, CSS and PHP, with attention to SEO.',
      },
    ],
    technologies: ['wordpress', 'html', 'css', 'php'],
  },
] as const satisfies readonly Experience<TechnologyCitation>[];

/** Education. Source: the CV. */
export const EDUCATION = [
  {
    title: {
      it: 'Laurea triennale in Informatica Umanistica',
      en: "Bachelor's degree in Digital Humanities (Informatica Umanistica)",
    },
    institution: { it: 'Università di Pisa', en: 'University of Pisa' },
    year: '2016',
  },
] as const satisfies readonly {
  title: Translation;
  institution: Translation;
  year: string;
}[];
