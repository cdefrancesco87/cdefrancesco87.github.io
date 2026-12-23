# @portfolio/feature-about

The about section, mounted by the site under `/about`. Its public API is `routes`
(`src/public-api.ts`). It never imports the site or another section, so it could be
deployed on its own (for example as a Web Component) without a rewrite.

- Data: `PERSON`, `EXPERIENCE`, `EDUCATION` and `TECHNOLOGIES` from `@portfolio/content`.
- Test: `pnpm ng test feature-about --watch=false`.
