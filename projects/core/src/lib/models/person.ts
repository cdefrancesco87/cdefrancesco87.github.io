import type { Translation } from '../i18n/language.service';

/** Public profile on another site. */
export interface Profile {
  /** Stable key, e.g. for an icon. */
  readonly network: 'linkedin' | 'github';
  /** Display name of the site. */
  readonly label: string;
  /** Absolute URL of the profile. */
  readonly url: string;
}

/** The person the site is about: name, role, public contacts and profiles. */
export interface Person {
  readonly givenName: string;
  readonly familyName: string;
  /** Job title shown under the name. */
  readonly role: Translation;
  /** Where and how they can work. */
  readonly availability: Translation;
  /** Public contact address. */
  readonly email: string;
  /** Public profiles, in display order. */
  readonly profiles: readonly Profile[];
}

/** "Given Family", as shown in titles and headings. */
export function fullName(person: Pick<Person, 'givenName' | 'familyName'>): string {
  return `${person.givenName} ${person.familyName}`;
}

/** A mailto: link for an email address. */
export function emailHref(email: string): string {
  return `mailto:${email}`;
}

/** A contact link: label, target and whether it leaves the site. */
export interface ContactLink {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

/** Public email first, then profiles, ready for a list of links. */
export function contactLinks(person: Pick<Person, 'email' | 'profiles'>): ContactLink[] {
  return [
    { label: person.email, href: emailHref(person.email) },
    ...person.profiles.map((profile) => ({
      label: profile.label,
      href: profile.url,
      external: true,
    })),
  ];
}
