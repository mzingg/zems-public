import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {loadSite, type PageAssets, pageFileName, siteFiles, type SiteFile, slugOfPath} from '@/app/prerender';
import {BrokenDocLinkError, headingIndex, rewriteRaw} from '@/docs-source/links';
import {collectSources, readSource} from '@/docs-source/sources';
import {ALPHA_DOCS_TWIN, createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

const ASSETS: PageAssets = {scripts: ['/assets/client-a1b2.js'], styles: ['/assets/client-c3d4.css']};

const PAGE_FILES = [
  'index.html',
  'guide.html',
  'essay.html',
  'essay/first.html',
  'essay/second.html',
  'alpha.html',
  'alpha/docs.html',
  'alpha/docs/diagram.html',
  'alpha/docs/setup.html',
  'alpha/docs/unlinked.html',
  'alpha/docs/direction.html',
  'alpha/docs/getting-started.html',
  'alpha/docs/testing.html',
  'alpha/docs/unique-capabilities.html',
];

const TWIN_FILES = [
  'index.md',
  'guide.md',
  'essay.md',
  'essay/first.md',
  'essay/second.md',
  'alpha.md',
  'alpha/docs.md',
  'alpha/docs/diagram.md',
  'alpha/docs/setup.md',
  'alpha/docs/unlinked.md',
  'alpha/docs/direction.md',
  'alpha/docs/getting-started.md',
  'alpha/docs/testing.md',
  'alpha/docs/unique-capabilities.md',
];

const LLMS_TXT = [
  '# ZEMS',
  '',
  '> Small, focused libraries for the fixture suite.',
  '',
  '## ZEMS',
  '',
  '- [Overview](https://zems.dev/index.md)',
  '- [Guide](https://zems.dev/guide.md)',
  '',
  '## ZEMS Alpha',
  '',
  '- [Overview](https://zems.dev/alpha.md)',
  '- [ZEMS Alpha Documentation](https://zems.dev/alpha/docs.md)',
  '- [Setup](https://zems.dev/alpha/docs/setup.md)',
  '- [Diagram](https://zems.dev/alpha/docs/diagram.md)',
  '- [Why alpha](https://zems.dev/alpha/docs/unique-capabilities.md)',
  '- [Where alpha is heading](https://zems.dev/alpha/docs/direction.md)',
  '- [Getting started](https://zems.dev/alpha/docs/getting-started.md)',
  '- [Testing](https://zems.dev/alpha/docs/testing.md)',
  '- [Unlinked](https://zems.dev/alpha/docs/unlinked.md)',
  '',
  '## Essay',
  '',
  '- [Overview](https://zems.dev/essay.md)',
  '- [Second](https://zems.dev/essay/second.md)',
  '- [First](https://zems.dev/essay/first.md)',
  '',
].join('\n');

function contentOf(files: SiteFile[], fileName: string): string {
  const found = files.find((f) => f.fileName === fileName);
  if (!found) throw new Error(`no site file ${fileName}`);
  return found.content;
}

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function iconLinks(doc: Document): string[][] {
  return [...doc.querySelectorAll('link[rel="icon"]')].map((link) => [
    link.getAttribute('href')!,
    link.getAttribute('sizes')!,
    link.getAttribute('type')!,
  ]);
}

function markdownAlternates(doc: Document): (string | null)[] {
  return [...doc.querySelectorAll('link[rel="alternate"][type="text/markdown"]')].map((link) =>
    link.getAttribute('href')
  );
}

describe('prerender', () => {
  let repo: FixtureRepo;

  beforeEach(() => {
    repo = createFixtureRepo();
  });

  afterEach(() => {
    repo.remove();
  });

  describe('siteFiles', () => {
    it('lists one page per source, 404.html, one twin per source and llms.txt, and nothing else', () => {
      const names = siteFiles(repo.root, ASSETS).map((f) => f.fileName);

      expect([...names].sort()).toEqual([...PAGE_FILES, '404.html', ...TWIN_FILES, 'llms.txt'].sort());
      expect(new Set(names).size).toBe(names.length);
    });

    it('writes a whole HTML document per page with the rendered content in the file', () => {
      const html = contentOf(siteFiles(repo.root, ASSETS), 'alpha/docs/setup.html');
      const doc = parse(html);

      expect(html.toLowerCase().startsWith('<!doctype html>')).toBe(true);
      expect(doc.documentElement.getAttribute('lang')).toBe('en');
      expect(doc.querySelector('main[data-testid="main"] h1')?.textContent).toBe('Setup');
      expect(doc.querySelector('main')?.textContent).toContain('Add the dependency.');
      expect(doc.querySelector('h2#setup-heading')?.textContent).toBe('Setup heading');
      expect(doc.querySelector('pre code.language-xml')?.textContent).toContain('<artifactId>alpha</artifactId>');
      expect(doc.querySelector('[data-testid="doc-nav"]')).not.toBeNull();
      expect(doc.querySelector('[data-testid="footer"]')).not.toBeNull();
    });

    it('marks the page itself as current in the navigation', () => {
      const doc = parse(contentOf(siteFiles(repo.root, ASSETS), 'alpha/docs/setup.html'));

      const current = [...doc.querySelectorAll('[data-testid="doc-nav"] a[aria-current="page"]')];

      expect(current.map((link) => link.getAttribute('href'))).toEqual(['/alpha/docs/setup']);
    });

    it('writes the title, description, markdown alternate and icon links into the head of a page', () => {
      const doc = parse(contentOf(siteFiles(repo.root, ASSETS), 'alpha/docs/setup.html'));

      expect(doc.title).toBe('Setup · ZEMS');
      expect(doc.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Add the dependency.');
      expect(markdownAlternates(doc)).toEqual(['/alpha/docs/setup.md']);
      expect(iconLinks(doc)).toEqual([
        ['/favicon.ico', '48x48', 'image/x-icon'],
        ['/icon.svg', 'any', 'image/svg+xml'],
      ]);
    });

    it('titles the landing page with the site name alone and points it at the index twin', () => {
      const doc = parse(contentOf(siteFiles(repo.root, ASSETS), 'index.html'));

      expect(doc.title).toBe('ZEMS');
      expect(doc.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
        'Small, focused libraries for the fixture suite.'
      );
      expect(markdownAlternates(doc)).toEqual(['/index.md']);
    });

    it('references each asset script and stylesheet exactly once', () => {
      const doc = parse(contentOf(siteFiles(repo.root, ASSETS), 'alpha/docs/setup.html'));

      const scripts = [...doc.querySelectorAll('script[src]')];
      const styles = [...doc.querySelectorAll('link[rel="stylesheet"]')];

      expect(scripts.map((s) => [s.getAttribute('src'), s.getAttribute('type')])).toEqual([
        ['/assets/client-a1b2.js', 'module'],
      ]);
      expect(styles.map((s) => s.getAttribute('href'))).toEqual(['/assets/client-c3d4.css']);
    });

    it('keeps a mermaid fence as a mermaid block in the page file', () => {
      const doc = parse(contentOf(siteFiles(repo.root, ASSETS), 'alpha/docs/diagram.html'));

      expect(doc.querySelector('pre.mermaid')?.textContent).toContain('flowchart LR');
    });

    it('writes a not-found page with its own head and no markdown alternate', () => {
      const doc = parse(contentOf(siteFiles(repo.root, ASSETS), '404.html'));

      expect(doc.title).toBe('Page not found · ZEMS');
      expect(doc.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
        'The page you asked for does not exist on zems.dev.'
      );
      expect(markdownAlternates(doc)).toEqual([]);
      expect(iconLinks(doc)).toHaveLength(2);
      expect(doc.querySelector('main[data-testid="main"] h1')?.textContent).toBe('Page not found');
      expect(doc.querySelector('main a')?.getAttribute('href')).toBe('/');
      expect(doc.querySelector('[data-testid="doc-nav"] a[aria-current="page"]')).toBeNull();
      expect(doc.querySelector('[data-testid="footer"]')).not.toBeNull();
      expect([...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'))).toEqual([
        '/assets/client-a1b2.js',
      ]);
    });

    it('writes each twin as its source with link targets pointed at twins', () => {
      const files = siteFiles(repo.root, ASSETS);
      const sources = collectSources(repo.root);
      const headings = headingIndex(repo.root, sources);

      for (const source of sources.filter(({slug}) => slug !== '' && slug !== 'alpha')) {
        expect(contentOf(files, `${source.slug}.md`)).toBe(
          rewriteRaw(readSource(repo.root, source), source, sources, headings)
        );
      }
      expect(contentOf(files, 'alpha/docs.md')).toBe(ALPHA_DOCS_TWIN);
    });

    it.each([
      ['', 'index.md'],
      ['alpha', 'alpha.md'],
    ])('starts the composed twin of slug %j with its README twin', (slug, fileName) => {
      const files = siteFiles(repo.root, ASSETS);
      const sources = collectSources(repo.root);
      const source = sources.find((candidate) => candidate.slug === slug)!;
      const readmeTwin = rewriteRaw(readSource(repo.root, source), source, sources, headingIndex(repo.root, sources));

      expect(contentOf(files, fileName).startsWith(readmeTwin)).toBe(true);
    });

    it('writes llms.txt indexing every twin, grouped as the navigation', () => {
      expect(contentOf(siteFiles(repo.root, ASSETS), 'llms.txt')).toBe(LLMS_TXT);
    });

    it('throws BrokenDocLinkError when a source links to nothing published', () => {
      repo.write('docs/guide.md', '# Guide\n\nSee [x](missing.md).\n');

      expect(() => siteFiles(repo.root, ASSETS)).toThrow(BrokenDocLinkError);
      expect(() => siteFiles(repo.root, ASSETS)).toThrow(
        "Broken link in docs/guide.md: 'missing.md' — docs/missing.md is not a published document."
      );
    });

    it('reads the sources afresh on every call', () => {
      siteFiles(repo.root, ASSETS);
      repo.write('docs/guide.md', '# Guide renamed\n\nNew text.\n');

      const doc = parse(contentOf(siteFiles(repo.root, ASSETS), 'guide.html'));

      expect(doc.title).toBe('Guide renamed · ZEMS');
    });
  });

  describe('pageFileName', () => {
    it.each([
      ['', 'index.html'],
      ['setup', 'setup.html'],
      ['alpha/docs', 'alpha/docs.html'],
      ['alpha/docs/setup', 'alpha/docs/setup.html'],
    ])('maps slug %j to %j', (slug, fileName) => {
      expect(pageFileName(slug)).toBe(fileName);
    });
  });

  describe('slugOfPath', () => {
    it.each([
      ['/', ''],
      ['/index.html', ''],
      ['/alpha/docs', 'alpha/docs'],
      ['/alpha/docs.html', 'alpha/docs'],
      ['/alpha/docs/', 'alpha/docs'],
      ['/alpha/docs/setup', 'alpha/docs/setup'],
      ['/alpha/docs.md', undefined],
      ['/nope', undefined],
      ['/src/app/client.tsx', undefined],
      ['/%E0%A4%A', undefined],
    ])('maps request path %j to slug %j', (pathname, slug) => {
      expect(slugOfPath(pathname, loadSite(repo.root))).toBe(slug);
    });
  });
});
