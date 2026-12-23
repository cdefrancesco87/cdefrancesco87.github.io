import type { Technology, TechnologyRef, Translation } from '@portfolio/core';

/** Skill categories, in display order, with their headings. Source: the CV. */
export const TECHNOLOGY_CATEGORIES = {
  frontend: { it: 'Frontend', en: 'Frontend' },
  ui: { it: 'UI e design system', en: 'UI and design systems' },
  testing: { it: 'Testing e qualità', en: 'Testing and quality' },
  architecture: { it: 'Architettura e strumenti', en: 'Architecture and tooling' },
  ai: { it: 'Strumenti AI', en: 'AI tools' },
  backend: { it: 'Backend e altro', en: 'Backend and other' },
  methodology: { it: 'Metodologia', en: 'Methodology' },
} as const satisfies Record<string, Translation>;

export type TechnologyCategory = keyof typeof TECHNOLOGY_CATEGORIES;

/** Category ids in display order. */
export const TECHNOLOGY_CATEGORY_ORDER = Object.keys(TECHNOLOGY_CATEGORIES) as TechnologyCategory[];

/**
 * Every technology, tool and practice, defined once (source: the CV).
 * Experience, skills and projects refer to entries by id, so a name is spelled
 * in one place and a typo does not compile. Order within a category is the
 * display order. `inSkills: false` marks stacks cited only in experience.
 */
export const TECHNOLOGIES = {
  // Frontend
  angular: { name: 'Angular', category: 'frontend' },
  typescript: { name: 'TypeScript', category: 'frontend' },
  javascript: { name: 'JavaScript (ES6+)', category: 'frontend' },
  rxjs: { name: 'RxJS', category: 'frontend' },
  ngrx: { name: 'NgRx', category: 'frontend' },
  signals: { name: 'Angular Signals', category: 'frontend' },
  react: { name: 'React', category: 'frontend' },
  zustand: { name: 'Zustand', category: 'frontend' },
  tanstackQuery: { name: 'TanStack Query', category: 'frontend' },
  html: { name: 'HTML', category: 'frontend' },
  scss: { name: 'SCSS', category: 'frontend' },
  // UI and design systems
  atomicDesign: { name: 'Atomic Design', category: 'ui' },
  componentLibraries: {
    name: { it: 'Librerie di componenti in-repo', en: 'Custom in-repo component libraries' },
    category: 'ui',
  },
  angularMaterial: { name: 'Angular Material', category: 'ui' },
  primeng: { name: 'PrimeNG', category: 'ui' },
  tailwind: { name: 'Tailwind', category: 'ui' },
  bootstrap: { name: 'Bootstrap', category: 'ui' },
  // Testing and quality
  jasmine: {
    name: { it: 'Unit test (Jasmine)', en: 'Unit testing (Jasmine)' },
    category: 'testing',
  },
  playwright: {
    name: { it: 'Test E2E (Playwright)', en: 'E2E testing (Playwright)' },
    category: 'testing',
  },
  codeReview: { name: 'Code review', category: 'testing' },
  sentry: { name: 'Sentry', category: 'testing' },
  amplitude: { name: 'Amplitude', category: 'testing' },
  // Architecture and tooling
  modularArchitecture: {
    name: { it: 'Architettura modulare', en: 'Modular architecture' },
    category: 'architecture',
  },
  monorepo: { name: 'Monorepo', category: 'architecture' },
  restApi: { name: { it: 'API REST', en: 'REST APIs' }, category: 'architecture' },
  git: { name: 'Git', category: 'architecture' },
  githubActions: { name: 'CI/CD (GitHub Actions)', category: 'architecture' },
  docker: { name: 'Docker', category: 'architecture' },
  // AI tools
  claudeCode: { name: 'Claude Code', category: 'ai' },
  cursor: { name: 'Cursor', category: 'ai' },
  copilot: { name: 'GitHub Copilot', category: 'ai' },
  // Backend and other
  django: { name: 'Python/Django', category: 'backend' },
  sqlite: { name: 'SQLite', category: 'backend' },
  // Methodology
  scrum: { name: 'Agile/Scrum', category: 'methodology' },
  jira: { name: 'Jira', category: 'methodology' },
  estimation: {
    name: { it: 'Stime e pianificazione', en: 'Estimation and planning' },
    category: 'methodology',
  },
  requirements: {
    name: { it: 'Raccolta requisiti', en: 'Requirements gathering' },
    category: 'methodology',
  },
  stakeholders: {
    name: {
      it: 'Gestione di budget, clienti e stakeholder',
      en: 'Budget, client and stakeholder management',
    },
    category: 'methodology',
  },
  // Cited in experience or projects only
  css: { name: 'CSS', category: 'frontend', inSkills: false },
  vue: { name: 'Vue.js', category: 'frontend', inSkills: false },
  gwt: { name: 'Java GWT', category: 'frontend', inSkills: false },
  php: { name: 'PHP', category: 'backend', inSkills: false },
  wordpress: { name: 'WordPress', category: 'backend', inSkills: false },
  joomla: { name: 'Joomla', category: 'backend', inSkills: false },
  reactNative: { name: 'React Native', category: 'frontend', inSkills: false },
  expo: { name: 'Expo', category: 'frontend', inSkills: false },
  nativeFederation: { name: 'Native Federation', category: 'architecture', inSkills: false },
  vitest: { name: 'Vitest', category: 'testing', inSkills: false },
  astro: { name: 'Astro', category: 'frontend', inSkills: false },
  sanity: { name: 'Sanity (headless CMS)', category: 'backend', inSkills: false },
  cloudflareWorkers: { name: 'Cloudflare Workers', category: 'architecture', inSkills: false },
  turnstile: { name: 'Cloudflare Turnstile', category: 'architecture', inSkills: false },
} as const satisfies Record<string, Technology<TechnologyCategory>>;

/** Id of a catalogue entry: use it to cite a technology anywhere on the site. */
export type TechnologyId = keyof typeof TECHNOLOGIES;

/** A cited technology, optionally with versions: `'react'` or `{ id: 'angular', versions: '17–21' }`. */
export type TechnologyCitation = TechnologyRef<TechnologyId>;
