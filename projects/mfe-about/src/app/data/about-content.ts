import type { Translation } from '@portfolio/core';

/** About page content. Source: Claudio's CV (IT and EN); nothing here is invented. */
export const ABOUT_CONTENT = {
  title: { it: 'Chi sono', en: 'About' },
  profile: {
    it: 'Frontend engineer con 10 anni di esperienza nello sviluppo web, di cui 4 su Angular (dalla v14 alla v21) e TypeScript, con esperienza aggiuntiva in React. Contribuisco alle decisioni architetturali che rendono i progetti scalabili, come la migrazione di un frontend monolitico a un monorepo modulare, e ho introdotto i test E2E con Playwright, che hanno ridotto di circa il 20% regressioni e bug riscontrati dopo i rilasci. L’esperienza da project manager mi permette di stimare, pianificare e lavorare direttamente con clienti e team di prodotto.',
    en: 'Frontend engineer with 10 years of experience in web development, including 4 years on Angular (v14 to v21) and TypeScript, with additional experience in React. I contribute to architectural decisions that make projects scalable, such as migrating a monolithic frontend to a modular monorepo, and I introduced Playwright E2E tests that reduced regressions and bugs found after releases by about 20%. My project management background lets me estimate, plan and work directly with clients and product teams.',
  },
} as const satisfies Record<string, Translation>;
