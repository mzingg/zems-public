import {renderToStaticMarkup} from 'react-dom/server';
import {DocLayout} from '@/app/doc-layout';
import {DocPage} from '@/app/doc-page';
import {Document} from '@/app/document';
import {NOT_FOUND_HEAD, pageHead} from '@/app/site-content';
import {rewriteRaw} from '@/docs-source/links';
import {llmsTxt} from '@/docs-source/llms-txt';
import {type DocSite, loadSite} from '@/docs-source/site';
import {rawUrl, readSource, SITE} from '@/docs-source/sources';
import {homeTwin, libraryTwin} from '@/docs-source/twin';

export {loadSite} from '@/docs-source/site';

export type PageAssets = {scripts: string[]; styles: string[]};

export type SiteFile = {
  /** Path inside the output directory, posix, without a leading slash. */
  fileName: string;
  content: string;
};

const DOCTYPE = '<!doctype html>';
const NOT_FOUND_FILE = '404.html';
const LLMS_TXT_FILE = 'llms.txt';
const HTML_EXTENSION = '.html';
const INDEX_FILE = 'index' + HTML_EXTENSION;

/** '' → 'index.html', 'value/docs' → 'value/docs.html'. */
export function pageFileName(slug: string): string {
  return slug === '' ? INDEX_FILE : slug + HTML_EXTENSION;
}

function decodedPath(pathname: string): string | undefined {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return undefined;
  }
}

/** The page slug a request path names, or undefined: '/', '/index.html', '/x', '/x.html', '/x/' (decoded). */
export function slugOfPath(pathname: string, site: DocSite): string | undefined {
  const decoded = decodedPath(pathname);
  if (decoded === undefined) return undefined;
  let slug = decoded.replace(/^\/+/, '');
  if (slug === INDEX_FILE) slug = '';
  else if (slug.endsWith('/')) slug = slug.slice(0, -1);
  else if (slug.endsWith(HTML_EXTENSION)) slug = slug.slice(0, -HTML_EXTENSION.length);
  return site.pages.has(slug) ? slug : undefined;
}

/** One whole HTML document of a page. */
export function renderDocument(site: DocSite, slug: string, assets: PageAssets): string {
  return (
    DOCTYPE +
    renderToStaticMarkup(
      <Document head={pageHead(site, slug)} assets={assets}>
        <DocPage site={site} slug={slug} />
      </Document>
    )
  );
}

export function renderNotFound(site: DocSite, assets: PageAssets): string {
  return (
    DOCTYPE +
    renderToStaticMarkup(
      <Document head={NOT_FOUND_HEAD} assets={assets}>
        <DocLayout groups={site.groups} current="" library={null} title="Page not found">
          <p className="zm-type-prose">
            Start again at the <a href="/">overview</a>.
          </p>
        </DocLayout>
      </Document>
    )
  );
}

function twin(site: DocSite, source: DocSite['sources'][number]): string {
  const raw = rewriteRaw(readSource(site.root, source), source, site.sources, site.headings);
  if (source.slug === '') return homeTwin(raw, site.home);
  const library = source.slug === source.library ? site.libraries.get(source.library) : undefined;
  return library ? libraryTwin(raw, library) : raw;
}

/**
 * Every file of the static site: one page per source, 404.html, one twin per source and llms.txt.
 *
 * @throws BrokenDocLinkError when a source links to nothing published
 */
export function siteFiles(root: string, assets: PageAssets): SiteFile[] {
  const site = loadSite(root);
  const pages = site.sources.map((source) => ({
    fileName: pageFileName(source.slug),
    content: renderDocument(site, source.slug, assets),
  }));
  const twins = site.sources.map((source) => ({
    fileName: rawUrl(source.slug).slice(1),
    content: twin(site, source),
  }));
  return [
    ...pages,
    {fileName: NOT_FOUND_FILE, content: renderNotFound(site, assets)},
    ...twins,
    {fileName: LLMS_TXT_FILE, content: llmsTxt(SITE, site.groups, site.pages.get('')!.description)},
  ];
}
