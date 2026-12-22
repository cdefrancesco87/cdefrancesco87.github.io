# @portfolio/content

The site's data, typed and kept apart from components. Change content here, not in
templates.

- `person.ts`: name, role, availability, public email and profiles. Every page, page
  title and footer reads them from `PERSON`.
- `technologies.ts`: the catalogue of technologies, tools and practices, with skill
  categories. Each entry is defined once and cited elsewhere by its typed id
  (`TechnologyId`), optionally with versions: `{ id: 'angular', versions: '17–21' }`. The
  skills list is derived from the catalogue; `inSkills: false` keeps an entry out of it.
- `experience.ts`: career timeline (`EXPERIENCE`, most recent first) and education. Dates are
  `YYYY` or `YYYY-MM` and are formatted per language (`formatPeriod` in core); no end date
  means ongoing. Employers are named, clients never are.

To add a technology: add one entry to `TECHNOLOGIES`; it appears in the skills at once and
can be cited by id. To add a role: add one object at the top of `EXPERIENCE`.

Rules: data only (no components, no logic); types and helpers come from `@portfolio/core`;
nothing is invented, everything comes from the CV or from text Claudio provides.
Import as `@portfolio/content` (path alias in `tsconfig.json`).
