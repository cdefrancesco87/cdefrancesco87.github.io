import { contactLinks, emailHref, fullName, type Person } from './person';

const person: Person = {
  givenName: 'Ada',
  familyName: 'Lovelace',
  role: { it: 'Matematica', en: 'Mathematician' },
  availability: { it: 'Disponibile', en: 'Available' },
  email: 'ada@example.com',
  profiles: [{ network: 'github', label: 'GitHub', url: 'https://github.com/ada' }],
};

describe('person', () => {
  it('builds the full name from given and family name', () => {
    expect(fullName(person)).toBe('Ada Lovelace');
  });

  it('builds a mailto link for the email address', () => {
    expect(emailHref(person.email)).toBe('mailto:ada@example.com');
  });

  it('lists the email first, then every profile as an external link', () => {
    expect(contactLinks(person)).toEqual([
      { label: 'ada@example.com', href: 'mailto:ada@example.com' },
      { label: 'GitHub', href: 'https://github.com/ada', external: true },
    ]);
  });
});
