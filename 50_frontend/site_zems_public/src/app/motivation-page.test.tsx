import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {type PageAssets, siteFiles} from '@/app/prerender';
import {ALPHA_CAPABILITIES, createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

const ASSETS: PageAssets = {scripts: ['/assets/client-a1b2.js'], styles: ['/assets/client-c3d4.css']};

describe('motivation page', () => {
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

  describe('of a library direction', () => {
    const main = (): Element => page('alpha/docs/direction.html').querySelector('main')!;

    it('opens with breadcrumbs, the lead and links to its sections', () => {
      const content = main();
      const jumps = content.querySelectorAll('a.zm-jump');

      expect(content.querySelector('.zm-crumbs')).not.toBeNull();
      expect(content.textContent).toContain('The road ahead in one lead.');
      expect(hrefs(jumps)).toEqual(['#first-step', '#second-step']);
      expect(jumps[1].querySelector('.zm-jump__desc')?.textContent).toBe('comes after setup.');
      expect(jumps[1].querySelector('a')).toBeNull();
    });

    it('keeps the text after the jump list between the jump cards and the first section', () => {
      const text = main().textContent!;

      expect(text.indexOf('Status as checked today.')).toBeGreaterThan(text.indexOf('comes after setup.'));
      expect(text.indexOf('Status as checked today.')).toBeLessThan(text.indexOf('It works today.'));
    });

    it('holds the text after the jump list in the overview box of the jump cards', () => {
      const box = main().querySelector('a.zm-jump')!.closest('section')!;

      expect(box.textContent).toContain('Status as checked today.');
      expect(box.textContent).not.toContain('It works today.');
    });

    it('sets the first two paragraphs of a bold run as cards and leaves the third as prose', () => {
      const paragraphs = [...main().querySelectorAll('p')];
      const cardOf = (start: string) =>
        paragraphs.find((paragraph) => paragraph.textContent!.startsWith(start))!.closest('.zm-card');

      expect(cardOf('On JDK 25.')).not.toBeNull();
      expect(cardOf('When later lands.')).not.toBeNull();
      expect(cardOf('When later lands.')).not.toBe(cardOf('On JDK 25.'));
      expect(cardOf('What you avoid.')).toBeNull();
    });

    it('links the previous and next page of the library in navigation order', () => {
      const links = main().querySelector('nav.zm-pagelinks')!;

      expect(links.querySelector('a[rel="prev"]')?.getAttribute('href')).toBe('/alpha/docs/unique-capabilities');
      expect(links.querySelector('a[rel="next"]')?.getAttribute('href')).toBe('/alpha/docs/getting-started');
    });
  });

  describe('of the unique capabilities', () => {
    const main = (): Element => page('alpha/docs/unique-capabilities.html').querySelector('main')!;

    it('opens with jump cards and shows a trade-off in the caution variant', () => {
      const content = main();

      expect(hrefs(content.querySelectorAll('a.zm-jump:not(.zm-jump--caution)'))).toEqual([
        '#typed-state',
        '#plain-text',
      ]);
      expect(hrefs(content.querySelectorAll('a.zm-jump--caution'))).toEqual(['#where-it-asks-more']);
    });

    it('ends each section a jump targets, the caution one included, with the link back to the overview', () => {
      expect(main().querySelectorAll('a[href="#stop-stitching"]')).toHaveLength(3);
      expect(main().querySelector('h2#stop-stitching')).not.toBeNull();
    });

    it.each(['typed-state', 'plain-text', 'where-it-asks-more'])('ends section %s with the link back', (anchor) => {
      const section = main().querySelector(`h2#${anchor}`)!.closest('section')!;

      expect(section.lastElementChild?.getAttribute('href')).toBe('#stop-stitching');
    });

    it('marks the top-level list of a split section, and no other list, as checks', () => {
      const lists = [...main().querySelectorAll('ul')];
      const listWith = (text: string) => lists.find((list) => list.firstElementChild!.textContent!.startsWith(text))!;

      expect(listWith('Present or missing.').classList.contains('site-checks')).toBe(true);
      expect(listWith('Nested detail.').classList.contains('site-checks')).toBe(false);
      expect(listWith('You pick the state.').classList.contains('site-checks')).toBe(false);
    });

    it('sets the heading of a split section smaller than the others', () => {
      const content = main();

      expect(content.querySelector('h2#typed-state')?.classList.contains('zm-type-item-title')).toBe(true);
      expect(content.querySelector('h2#where-it-asks-more')?.classList.contains('zm-type-section-title')).toBe(true);
    });

    it('gives a table with only empty header cells no table head', () => {
      const table = main().querySelector('table')!;

      expect(table.querySelector('thead')).toBeNull();
      expect(texts(table.querySelectorAll('td'))).toEqual(['Choice', 'yours']);
    });

    it('leaves the empty header row of such a table in the twin', () => {
      const twin = siteFiles(repo.root, ASSETS).find((file) => file.fileName === 'alpha/docs/unique-capabilities.md')!;

      expect(twin.content).toMatch(/\n\| +\| +\|\n\| -+ \| -+ \|\n/);
    });

    it.each([
      ['every cell', '| Question | Answer |', ['Question', 'Answer']],
      ['one cell', '| Question |  |', ['Question', '']],
    ])('keeps the table head when %s of the header is filled', (_case, header, cells) => {
      repo.write('10_lib/alpha/docs/unique-capabilities.md', ALPHA_CAPABILITIES.replace(/\| +\| +\|\n/, `${header}\n`));

      expect(texts(main().querySelectorAll('table thead th'))).toEqual(cells);
    });

    it('keeps every code example of a split section', () => {
      const code = texts(main().querySelectorAll('code.language-java')).join('');

      expect(code).toContain('Alpha.state()');
      expect(code).toContain('Alpha.more()');
      expect(code).toContain('Alpha.text()');
    });
  });
});
