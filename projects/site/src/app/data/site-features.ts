/** Sections and extras the site can turn on and off. */
export interface SiteFeatures {
  /** The projects section (/projects): links, home index entry and pages. */
  readonly projects: boolean;
}

/** What the site shows now. Projects are hidden for the time being. */
export const SITE_FEATURES: SiteFeatures = { projects: false };

/** Natale Arcade, the christmas pixel-art games, published on its own. */
export const ARCADE_URL = 'https://cdefrancesco87.github.io/xmas-games-2026/';
