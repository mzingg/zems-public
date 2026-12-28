import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import type {Code, List, Paragraph, RootContent} from 'mdast';
import {toString} from 'mdast-util-to-string';
import {visit} from 'unist-util-visit';
import {
  type Document,
  type Fragment,
  fragment,
  type Links,
  type PageRef,
  pageRef,
  readDocument,
  requireInlineLinks,
} from '@/docs-source/fragments';
import {MissingContentError} from '@/docs-source/missing-content';
import {readPom} from '@/docs-source/pom';
import type {RenderedPage} from '@/docs-source/render';
import type {DocSource} from '@/docs-source/sources';

export type Companion = {name: string; kind: string; coordinate: string; description: string; link: PageRef};
export type LibraryGroup = {title: string; pages: PageRef[]};
export type LibrarySection = {
  id: string;
  title: string;
  intro: Fragment | null;
  pages: PageRef[];
  groups: LibraryGroup[];
};
export type LibraryContent = {
  library: string;
  name: string;
  coordinate: string;
  title: string;
  pitch: Fragment;
  sample: string;
  dependency: string;
  actions: PageRef[];
  companions: Companion[];
  sections: LibrarySection[];
  motivationSlugs: string[];
};

const COMPANIONS = 'Companions';
const MOTIVATION = 'Motivation';

type Context = {root: string; links: Links; pages: Map<string, RenderedPage>};

function read(context: Context, library: string, fileName: string): Document {
  const sourcePath = `10_lib/${library}/${fileName}`;
  const from = context.links.sources.find((source) => source.sourcePath === sourcePath) ?? {
    sourcePath,
    slug: library,
    library,
    section: null,
  };
  return readDocument(context.root, from, context.links);
}

/** @throws MissingContentError when a file the card is built from does not exist */
export function requireLibraryFiles(root: string, library: string): void {
  for (const name of ['docs/getting-started.md', 'docs/setup.md', 'docs/README.md']) {
    const sourcePath = `10_lib/${library}/${name}`;
    if (!fs.existsSync(path.join(root, sourcePath))) throw new MissingContentError(sourcePath, 'the file');
  }
}

function firstFence(document: Document, language: string, part: string): string {
  let found: string | undefined;
  visit(document.tree, 'code', (code: Code) => {
    if (found === undefined && code.lang === language) found = code.value;
  });
  if (found === undefined) throw new MissingContentError(document.from.sourcePath, part);
  return found;
}

function pitchOf(document: Document): Fragment {
  const paragraph = document.tree.children.find((node) => node.type === 'paragraph');
  if (!paragraph) throw new MissingContentError(document.from.sourcePath, 'a first paragraph (the pitch)');
  requireInlineLinks([paragraph], document);
  return fragment([paragraph], document);
}

function items(list: List): Paragraph[] {
  return list.children.flatMap((item) => (item.children[0]?.type === 'paragraph' ? [item.children[0]] : []));
}

type Chunk = {title: string; nodes: RootContent[]};

function chunks(nodes: RootContent[], depth: 2 | 3): {head: RootContent[]; parts: Chunk[]} {
  const head: RootContent[] = [];
  const parts: Chunk[] = [];
  for (const node of nodes) {
    if (node.type === 'heading' && node.depth === depth) parts.push({title: toString(node), nodes: []});
    else (parts.at(-1)?.nodes ?? head).push(node);
  }
  return {head, parts};
}

function refsIn(nodes: RootContent[], document: Document): PageRef[] {
  return nodes
    .flatMap((node) => (node.type === 'list' ? items(node) : []))
    .flatMap((paragraph) => pageRef(paragraph, document) ?? []);
}

function section({title, nodes}: Chunk, slugger: GithubSlugger, document: Document): LibrarySection {
  const {head, parts} = chunks(nodes, 3);
  const listAt = head.findIndex((node) => node.type === 'list');
  const intro = head.slice(0, listAt < 0 ? head.length : listAt).filter((node) => node.type === 'paragraph');
  return {
    id: slugger.slug(title),
    title,
    intro: intro.length ? fragment(intro, document) : null,
    pages: refsIn(head, document),
    groups: parts.map((part) => ({title: part.title, pages: refsIn(part.nodes, document)})),
  };
}

function pagesOf({pages, groups}: LibrarySection): PageRef[] {
  return [...pages, ...groups.flatMap((group) => group.pages)];
}

function companion(paragraph: Paragraph, context: Context, document: Document): Companion {
  const sourcePath = document.from.sourcePath;
  const link = pageRef(paragraph, document);
  const name = link?.label ?? toString(paragraph);
  const moduleDir = `10_lib/${name}`;
  if (!fs.existsSync(path.join(context.root, moduleDir, 'pom.xml'))) {
    throw new MissingContentError(sourcePath, `a module ${moduleDir} for the companion '${name}'`);
  }
  const kind = link?.description?.markdown;
  if (!link || !kind) throw new MissingContentError(sourcePath, `a kind for the companion '${name}'`);
  const pom = readPom(context.root, moduleDir);
  if (!pom.description) throw new MissingContentError(`${moduleDir}/pom.xml`, 'a description');
  const target = link.slug === null ? undefined : context.pages.get(link.slug);
  if (!target) throw new MissingContentError(sourcePath, `a page of the site for the companion '${name}'`);
  return {
    name,
    kind,
    coordinate: pom.coordinate,
    description: pom.description,
    link: {...link, label: target.title},
  };
}

export function loadLibrary(context: Context, library: DocSource): LibraryContent {
  const name = library.slug;
  const pom = readPom(context.root, `10_lib/${name}`);
  const pitch = pitchOf(read(context, name, 'README.md'));
  const sample = firstFence(read(context, name, 'docs/getting-started.md'), 'java', 'a java example');
  const dependency = firstFence(read(context, name, 'docs/setup.md'), 'xml', 'an xml dependency snippet');

  const index = read(context, name, 'docs/README.md');
  requireInlineLinks(index.tree.children, index);
  const {parts} = chunks(index.tree.children, 2);
  const slugger = new GithubSlugger();
  const sections = parts
    .filter((part) => part.title !== COMPANIONS)
    .map((part) => section(part, slugger, index))
    .filter((candidate) => pagesOf(candidate).length > 0);
  const linked = sections.flatMap(pagesOf);
  const sourcePath = index.from.sourcePath;
  if (linked.length === 0) throw new MissingContentError(sourcePath, 'a section with links');
  const linkedTo = (page: string) => linked.find((ref) => ref.slug === `${name}/docs/${page}`);
  const gettingStarted = linkedTo('getting-started');
  if (!gettingStarted) throw new MissingContentError(sourcePath, 'a link to getting-started.md');
  const capabilities = linkedTo('unique-capabilities');
  if (!capabilities && context.pages.has(`${name}/docs/unique-capabilities`)) {
    throw new MissingContentError(sourcePath, 'a link to unique-capabilities.md');
  }
  const companions = parts
    .filter((part) => part.title === COMPANIONS)
    .flatMap((part) => part.nodes.flatMap((node) => (node.type === 'list' ? items(node) : [])))
    .map((paragraph) => companion(paragraph, context, index));
  const motivationSlugs = sections
    .filter((candidate) => candidate.title === MOTIVATION)
    .flatMap(pagesOf)
    .flatMap((ref) => (ref.slug === null ? [] : [ref.slug]));

  return {
    library: name,
    name: pom.artifactId,
    coordinate: pom.coordinate,
    title: context.pages.get(name)!.title,
    pitch,
    sample,
    dependency,
    actions: capabilities ? [gettingStarted, capabilities] : [gettingStarted],
    companions,
    sections,
    motivationSlugs,
  };
}
