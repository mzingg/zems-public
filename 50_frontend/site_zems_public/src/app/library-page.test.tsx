import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {type PageAssets, siteFiles} from '@/app/prerender';
import {createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

const ASSETS: PageAssets = {scripts: ['/assets/client-a1b2.js'], styles: ['/assets/client-c3d4.css']};

describe('library page', () => {
  let repo: FixtureRepo;

  beforeEach(() => {
    repo = createFixtureRepo();
  });

  afterEach(() => {
    repo.remove();
  });

  const page = (fileName: string): Document => {
    const found = siteFiles(repo.root, ASSETS).find((file) => file.fileName === fileName)!;
    return new DOMParser().parseFromString(found.content, 'text/html');
  };
  const texts = (elements: Iterable<Element>): (string | null)[] => [...elements].map((element) => element.textContent);
  const hrefs = (elements: Iterable<Element>): (string | null)[] =>
    [...elements].map((element) => element.getAttribute('href'));

  const main = (): Element => page('alpha.html').querySelector('main')!;

  it('opens with breadcrumbs, badge, title, coordinate, pitch and dependency', () => {
    const content = main();

    expect(content.querySelector('.zm-crumbs')).not.toBeNull();
    expect(content.querySelector('.zm-badge')?.textContent).toBe('a');
    expect(content.querySelector('h1')?.textContent).toBe('ZEMS Alpha');
    expect(content.querySelector('.zm-coord')?.textContent).toBe('dev.zems.lib:alpha');
    expect(content.textContent).toContain('ZEMS Alpha does the alpha thing.');
    expect(content.querySelector('.zm-code code.language-xml')?.textContent).toContain(
      '<artifactId>alpha</artifactId>'
    );
  });

  it('shows the sections of the documentation entry page without the companions', () => {
    const titles = texts(main().querySelectorAll('h2'));

    expect(titles).toEqual(['Motivation', 'Getting started', 'Guides']);
    expect(main().textContent).toContain('One guide per feature.');
  });

  it('shows the pages of a section without groups as row cards', () => {
    const rows = main().querySelectorAll('a.zm-rowcard');

    expect(hrefs(rows)).toEqual([
      '/alpha/docs/unique-capabilities',
      '/alpha/docs/direction',
      '/alpha/docs/setup',
      '/alpha/docs/getting-started',
      'https://zems.dev',
    ]);
    expect(rows[0].querySelector('.zm-rowcard__title')?.textContent).toBe('Why alpha');
    expect(rows[0].querySelector('.zm-rowcard__desc')?.textContent).toBe('what only alpha does.');
  });

  it('shows the groups of a section as guide lists', () => {
    const lists = [...main().querySelectorAll('.zm-glist')];

    expect(lists.map((list) => list.querySelector('h3')?.textContent)).toEqual(['Model', 'Data types']);
    expect(lists.map((list) => hrefs(list.querySelectorAll('a')))).toEqual([
      ['/alpha/docs/diagram'],
      ['/alpha/docs/testing'],
    ]);
  });

  it('keeps the text of a link in a row card description and drops the inner link', () => {
    const row = main().querySelector('a.zm-rowcard[href="/alpha/docs/setup"]')!;

    expect(row.querySelector('.zm-rowcard__desc')?.textContent).toBe('the dependency, see the diagram.');
    expect(row.querySelector('a')).toBeNull();
  });
});
