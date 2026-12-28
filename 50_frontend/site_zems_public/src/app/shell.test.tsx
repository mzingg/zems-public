import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {type PageAssets, siteFiles} from '@/app/prerender';
import {createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

const ASSETS: PageAssets = {scripts: ['/assets/client-a1b2.js'], styles: ['/assets/client-c3d4.css']};
const GITHUB = 'https://github.com/mzingg/zems-public';

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('app shell', () => {
  let repo: FixtureRepo;
  let pages: Map<string, Document>;

  beforeEach(() => {
    repo = createFixtureRepo();
    pages = new Map(siteFiles(repo.root, ASSETS).map((file) => [file.fileName, parse(file.content)]));
  });

  afterEach(() => {
    repo.remove();
  });

  const page = (fileName: string): Document => pages.get(fileName)!;

  describe.each(['alpha/docs/setup.html', '404.html'])('on %s', (fileName) => {
    it('has the header with the mark and wordmark linking home, a GitHub link and no search', () => {
      const header = page(fileName).querySelector('header.zm-header');

      const brand = header?.querySelector('a.zm-brand');
      expect(brand?.getAttribute('href')).toBe('/');
      expect(brand?.querySelector('img')).not.toBeNull();
      expect(brand?.textContent).toBe('ZEMS');
      const link = [...(header?.querySelectorAll('a.zm-header__link') ?? [])].find((a) => a.textContent === 'GitHub');
      expect(link?.getAttribute('href')).toBe(GITHUB);
      expect(header?.querySelector('.zm-header__search')).toBeNull();
    });

    it('shows the page title as the display heading in main', () => {
      expect(page(fileName).querySelector('main h1.zm-type-display')).not.toBeNull();
    });

    it('has the navigation rail as a SideNav', () => {
      expect(page(fileName).querySelector('[data-testid="doc-nav"] nav.zm-nav')).not.toBeNull();
    });

    it('has the footer with the licence and the releases link', () => {
      const footer = page(fileName).querySelector('[data-testid="footer"] footer.zm-footer');

      expect(footer?.textContent).toContain('Apache License 2.0');
      const releases = [...(footer?.querySelectorAll('a') ?? [])].find((a) => a.textContent === 'Releases');
      expect(releases?.getAttribute('href')).toBe(`${GITHUB}/releases`);
    });
  });

  it('shows the title of a page as its display heading', () => {
    expect(page('alpha/docs/setup.html').querySelector('main h1.zm-type-display')?.textContent).toBe('Setup');
    expect(page('404.html').querySelector('main h1.zm-type-display')?.textContent).toBe('Page not found');
  });

  it('marks the rail of a library page with the library and its colour properties', () => {
    const rail = page('alpha/docs/setup.html').querySelector('[data-testid="doc-nav"]');

    expect(rail?.getAttribute('data-library')).toBe('alpha');
    expect(rail?.getAttribute('style')).toContain('--zm-lib-alpha-ink');
    expect(rail?.querySelector('nav.zm-nav--home')).toBeNull();
  });

  it.each(['index.html', '404.html'])('gives %s the home navigation and no library', (fileName) => {
    const rail = page(fileName).querySelector('[data-testid="doc-nav"]');

    expect(rail?.querySelector('nav.zm-nav.zm-nav--home')).not.toBeNull();
    expect(rail?.hasAttribute('data-library')).toBe(false);
  });

  it('gives a guide page the title alone in its hero', () => {
    const hero = page('guide.html').querySelector('.site-hero')!;

    expect([...hero.children].map((child) => child.tagName)).toEqual(['H1']);
    expect(page('guide.html').querySelector('.site-rail details.zm-faq')).toBeNull();
  });

  it('opens only the first navigation group, ZEMS, on the 404 page', () => {
    const open = [...page('404.html').querySelectorAll('.site-rail details.zm-navgroup[open] > summary')];

    expect(open.map((summary) => summary.textContent)).toEqual(['ZEMS']);
  });

  it('renders the XML fence of the setup page as a CodeBlock', () => {
    expect(page('alpha/docs/setup.html').querySelector('.zm-code > pre > code.language-xml')?.textContent).toContain(
      '<artifactId>alpha</artifactId>'
    );
  });
});
