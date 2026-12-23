# @portfolio/feature-projects

The projects section, mounted by the site under `/projects` (list) and `/projects/:slug`
(detail). Its public API is `routes` (`src/public-api.ts`); it never imports the site or
another section.

- Data: `PROJECTS` in `@portfolio/content`. An unknown slug renders a "project not found"
  page; on GitHub Pages it is served with status 404, since only known slugs get a static page.
- Test: `pnpm ng test feature-projects --watch=false`.
