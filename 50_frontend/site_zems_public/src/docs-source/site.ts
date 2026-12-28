import fs from 'node:fs';
import path from 'node:path';
import {readDocument} from '@/docs-source/fragments';
import {type HomeContent, loadHome} from '@/docs-source/home';
import {jumpPage} from '@/docs-source/jumps';
import {type LibraryContent, loadLibrary, requireLibraryFiles} from '@/docs-source/library';
import {headingIndex, type HeadingIndex} from '@/docs-source/links';
import {MissingContentError} from '@/docs-source/missing-content';
import {type NavGroup, navigation} from '@/docs-source/navigation';
import {renderPage, type RenderedPage} from '@/docs-source/render';
import {collectSources, type DocSource, HOME_SOURCE, readSource} from '@/docs-source/sources';

export type DocSite = {
  root: string;
  sources: DocSource[];
  headings: HeadingIndex;
  /** Slug → rendered page. */
  pages: Map<string, RenderedPage>;
  groups: NavGroup[];
  home: HomeContent;
  /** Library directory → content, for the libraries with a README. */
  libraries: Map<string, LibraryContent>;
};

/**
 * Collects and renders every source under the repo root.
 *
 * @throws BrokenDocLinkError when any source links to nothing published
 * @throws MissingContentError when a part a page layout needs is absent
 */
export function loadSite(root: string): DocSite {
  const sources = collectSources(root);
  const readmes = sources.filter((source) => source.library !== null && source.slug === source.library);
  if (!fs.existsSync(path.join(root, HOME_SOURCE.sourcePath))) {
    throw new MissingContentError(HOME_SOURCE.sourcePath, 'the file');
  }
  readmes.forEach((readme) => requireLibraryFiles(root, readme.slug));

  const headings = headingIndex(root, [...sources, HOME_SOURCE]);
  const read = (source: DocSource) => readSource(root, source);
  const pages = new Map(sources.map((source) => [source.slug, renderPage(read(source), source, sources, headings)]));
  const titles = new Map(sources.map((source) => [source.sourcePath, pages.get(source.slug)!.title]));

  const links = {sources, headings};
  const libraries = new Map(readmes.map((readme) => [readme.slug, loadLibrary({root, links, pages}, readme)] as const));
  for (const library of libraries.values()) {
    for (const slug of library.motivationSlugs) {
      jumpPage(pages.get(slug)!, sources.find((source) => source.slug === slug)!.sourcePath);
    }
  }
  const home = loadHome(readDocument(root, HOME_SOURCE, links), [...libraries.values()], pages);
  return {root, sources, headings, pages, groups: navigation(sources, titles, read), home, libraries};
}
