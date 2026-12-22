import { groupTechnologies, technologyLabels, technologyName, type Technology } from './technology';

const catalogue = {
  angular: { name: 'Angular', category: 'frontend' },
  playwright: { name: 'Playwright', category: 'testing' },
  typescript: { name: 'TypeScript', category: 'frontend' },
  estimation: { name: { it: 'Stime', en: 'Estimation' }, category: 'methodology' },
  joomla: { name: 'Joomla', category: 'frontend', inSkills: false },
} as const satisfies Record<string, Technology>;

describe('technology catalogue', () => {
  it('groups skills by category, in the given category order', () => {
    const groups = groupTechnologies(catalogue, ['testing', 'frontend', 'methodology']);

    expect(groups.map((group) => group.category)).toEqual(['testing', 'frontend', 'methodology']);
    expect(groups[1]?.technologies.map((technology) => technology.name)).toEqual([
      'Angular',
      'TypeScript',
    ]);
  });

  it('leaves out categories with no skill', () => {
    const groups = groupTechnologies(catalogue, ['frontend', 'backend']);

    expect(groups.map((group) => group.category)).toEqual(['frontend']);
  });

  it('keeps entries marked inSkills: false out of the skills', () => {
    const names = groupTechnologies(catalogue, ['frontend']).flatMap((group) =>
      group.technologies.map((technology) => technology.name),
    );

    expect(names).not.toContain('Joomla');
  });

  it('names a technology in the requested language', () => {
    expect(technologyName(catalogue.estimation, 'en')).toBe('Estimation');
    expect(technologyName(catalogue.angular, 'it')).toBe('Angular');
  });

  it('turns references into display labels, with versions when given', () => {
    const labels = technologyLabels(
      catalogue,
      [{ id: 'angular', versions: '17–21' }, 'estimation', 'joomla'],
      'it',
    );

    expect(labels).toEqual(['Angular 17–21', 'Stime', 'Joomla']);
  });
});
