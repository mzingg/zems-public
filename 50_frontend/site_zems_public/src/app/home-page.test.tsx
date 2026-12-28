import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {type PageAssets, siteFiles} from '@/app/prerender';
import {
  ALPHA_GETTING_STARTED,
  ALPHA_SETUP,
  createFixtureRepo,
  type FixtureRepo,
  HOME,
  modulePom,
} from '@/docs-source/test-support/fixture-repo';

const ASSETS: PageAssets = {scripts: ['/assets/client-a1b2.js'], styles: ['/assets/client-c3d4.css']};

describe('home page', () => {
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

  it('shows the eyebrow, title and lead of docs/home.md', () => {
    const main = page('index.html').querySelector('main')!;

    expect(main.querySelector('h1')?.textContent).toBe('Fixture home title');
    expect(main.textContent).toContain('Fixture eyebrow');
    expect(main.textContent).toContain('The lead names the guide.');
    expect(main.querySelector('a[href="/guide"]')).not.toBeNull();
    expect(page('index.html').title).toBe('ZEMS');
  });

  it('lists the key facts in the rail above the navigation, none open and sharing one name', () => {
    const rail = page('index.html').querySelector('[data-testid="doc-nav"]')!;

    const items = [...rail.querySelectorAll('details.zm-faq')];

    expect(texts(rail.querySelectorAll('.zm-faq__q'))).toEqual(['Is alpha ready?', 'Is there support?']);
    expect(items.map((item) => [item.getAttribute('name'), item.hasAttribute('open')])).toEqual([
      ['key-facts', false],
      ['key-facts', false],
    ]);
    expect(items[1].compareDocumentPosition(rail.querySelector('nav.zm-nav')!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('shows the one-line answer closed and the fuller answer with its link in the flyout panel', () => {
    const item = page('index.html').querySelector('[data-testid="doc-nav"] details.zm-faq')!;

    const answer = item.querySelector('.zm-faq__a')!;
    const panel = item.querySelector('.zm-faq__panel')!;

    expect(answer.textContent).toBe('Yes, alpha is ready.');
    expect(answer.querySelector('p')).toBeNull();
    expect(panel.classList.contains('zm-flyout')).toBe(true);
    expect(texts(panel.querySelectorAll('p'))).toEqual([
      'Alpha does the alpha thing in full.',
      'A second fuller paragraph.',
    ]);
    expect(panel.querySelector('a[href="/alpha/docs/setup"]')?.textContent).toContain('Read the setup');
  });

  it('shows one card per published library with badge, name, coordinate, pitch, sample and links', () => {
    const cards = page('index.html').querySelectorAll('#libraries article.zm-libcard');

    expect(cards).toHaveLength(1);
    const card = cards[0];
    expect(card.querySelector('.zm-badge')?.textContent).toBe('a');
    expect(card.querySelector('h3 a')?.getAttribute('href')).toBe('/alpha');
    expect(card.querySelector('h3 a')?.textContent).toContain('alpha');
    expect(card.querySelector('.zm-libcard__head code')?.textContent).toBe('dev.zems.lib:alpha');
    expect(card.querySelector('.zm-libcard__desc')?.textContent).toBe('ZEMS Alpha does the alpha thing.');
    expect(card.querySelector('.zm-libcard__desc p')).toBeNull();
    expect(card.querySelector('code.language-java')?.textContent).toContain('Alpha.of("first")');
    expect(card.textContent).not.toContain('Alpha.of("later")');
    const actions = card.querySelectorAll('.zm-libcard__actions a');
    expect(hrefs(actions)).toEqual(['/alpha/docs/getting-started', '/alpha/docs/unique-capabilities']);
    expect(texts(actions)).toEqual(['Getting started', 'Why alpha']);
  });

  it('lists a companion on the card with its own coordinate and description', () => {
    const companion = page('index.html').querySelector('#libraries .zm-companion')!;

    expect(companion.querySelector('.zm-companion__name')?.textContent).toBe('alpha_test_support');
    expect(companion.querySelector('.zm-companion__kind')?.textContent).toBe('Test support');
    expect(companion.querySelector('.zm-chip')?.textContent).toBe('at');
    expect(companion.querySelector('code')?.textContent).toBe('dev.zems.lib:alpha_test_support');
    expect(companion.querySelector('p')?.textContent).toBe('Assertions for alpha.');
    expect(hrefs(companion.querySelectorAll('a'))).toEqual(['/alpha/docs/testing']);
    expect(texts(companion.querySelectorAll('a'))).toEqual(['Testing']);
  });

  it('takes the coordinate on the card and on the library page from the POM', () => {
    repo.write(
      '10_lib/alpha/pom.xml',
      modulePom({artifactId: 'alpha', description: 'The alpha library.', groupId: 'dev.changed'})
    );

    expect(page('index.html').querySelector('.zm-libcard__head code')?.textContent).toBe('dev.changed:alpha');
    expect(page('alpha.html').querySelector('main .zm-coord')?.textContent).toBe('dev.changed:alpha');
  });

  it('adds the card of a newly marked library with complete content', () => {
    repo.write('10_lib/beta/pom.xml', modulePom({artifactId: 'beta', description: 'The beta library.'}));
    repo.write('10_lib/beta/docs/README.md', '# Beta docs\n\n## Start\n\n- [Begin](getting-started.md) — first.\n');
    repo.write('10_lib/beta/docs/getting-started.md', ALPHA_GETTING_STARTED);
    repo.write('10_lib/beta/docs/setup.md', ALPHA_SETUP);

    const cards = page('index.html').querySelectorAll('#libraries article.zm-libcard');

    expect([...cards].map((card) => card.querySelector('h3 a')?.getAttribute('href'))).toEqual(['/alpha', '/beta']);
    expect(hrefs(cards[1].querySelectorAll('.zm-libcard__actions a'))).toEqual(['/beta/docs/getting-started']);
  });

  it('lists an essay with its date, title and first paragraph', () => {
    const essay = page('index.html').querySelector('#essays a.zm-essay')!;

    expect(essay.getAttribute('href')).toBe('/essay');
    expect(essay.querySelector('time')?.getAttribute('dateTime')).toBe('2026-11-09');
    expect(essay.querySelector('h3')?.textContent).toBe('Essay');
    expect(essay.querySelector('p')?.textContent).toBe(
      'A multi-page essay, read the second page first, then the first.'
    );
  });

  it('lists the essays newest first whatever their order in the source', () => {
    repo.write('docs/later/README.md', '# Later essay\n\nNewer.\n');
    repo.write(
      'docs/home.md',
      HOME.replace(
        '- 2026-11-09 — [Essay](essay/README.md)',
        '- 2026-03-05 — [Essay](essay/README.md)\n- 2026-11-09 — [Later essay](later/README.md)'
      )
    );

    expect(hrefs(page('index.html').querySelectorAll('#essays a.zm-essay'))).toEqual(['/later', '/essay']);
  });

  describe('west of Greenwich', () => {
    const zone = process.env.TZ;

    beforeEach(() => {
      process.env.TZ = 'America/New_York';
    });

    afterEach(() => {
      if (zone === undefined) delete process.env.TZ;
      else process.env.TZ = zone;
    });

    it('labels an essay with the day written in the source', () => {
      expect(new Date('2026-11-09').getDate()).toBe(8);

      expect(page('index.html').querySelector('#essays time')?.textContent).toBe('9 November 2026');
    });
  });
});
