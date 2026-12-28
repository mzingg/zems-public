import type {Heading, Link, Paragraph, RootContent} from 'mdast';
import {toString} from 'mdast-util-to-string';
import {
  type Document,
  type Fragment,
  fragment,
  type LinkRef,
  linkRef,
  requireInlineLinks,
} from '@/docs-source/fragments';
import type {LibraryContent} from '@/docs-source/library';
import {titleHeading} from '@/docs-source/links';
import {MissingContentError} from '@/docs-source/missing-content';
import type {RenderedPage} from '@/docs-source/render';

export type KeyFact = {title: string; answer: Fragment; details: Fragment; link: LinkRef | null};
export type Essay = {date: string; slug: string; title: string; summary: string};
export type HomeContent = {
  eyebrow: string;
  title: string;
  lead: Fragment;
  keyFactsLabel: string;
  keyFacts: KeyFact[];
  librariesLabel: string;
  libraries: LibraryContent[];
  essaysLabel: string;
  essays: Essay[];
};

const DATE = /^(\d{4}-\d{2}-\d{2})\s*—/;

function missing(document: Document, part: string): MissingContentError {
  return new MissingContentError(document.from.sourcePath, part);
}

function isBold(node: RootContent): node is Paragraph {
  return node.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'strong';
}

function intro(document: Document) {
  const {children} = document.tree;
  const title = titleHeading(document.tree);
  if (!title) throw missing(document, 'a title');
  const end = children.findIndex((node) => node.type === 'heading' && node.depth === 2);
  const before = children.slice(0, end < 0 ? children.length : end);
  const eyebrow = before.find(isBold);
  if (!eyebrow) throw missing(document, 'an eyebrow (a bold paragraph)');
  const lead = before.slice(before.indexOf(title) + 1).find((node) => node.type === 'paragraph' && node !== eyebrow);
  if (!lead) throw missing(document, 'a lead paragraph');
  return {eyebrow: toString(eyebrow), title: toString(title), lead: fragment([lead], document)};
}

function section(document: Document, name: 'Key facts' | 'Libraries' | 'Essays') {
  const {children} = document.tree;
  const isSection = (node: RootContent): node is Heading => node.type === 'heading' && node.depth === 2;
  const start = children.findIndex((node) => isSection(node) && toString(node) === name);
  if (start < 0) throw missing(document, `the section '${name}'`);
  const rest = children.slice(start + 1);
  const end = rest.findIndex(isSection);
  return {label: toString(children[start]), nodes: rest.slice(0, end < 0 ? rest.length : end)};
}

function onlyLink(node: RootContent | undefined): Link | null {
  if (node?.type !== 'paragraph' || node.children.length !== 1) return null;
  return node.children[0].type === 'link' ? node.children[0] : null;
}

function keyFact(title: string, nodes: RootContent[], document: Document): KeyFact {
  const answerAt = nodes.findIndex((node) => node.type === 'paragraph');
  if (answerAt < 0) throw missing(document, `a one-line answer to '${title}'`);
  const rest = nodes.slice(answerAt + 1);
  const link = onlyLink(rest.at(-1));
  const details = link ? rest.slice(0, -1) : rest;
  if (details.length === 0) throw missing(document, `a fuller answer to '${title}'`);
  return {
    title,
    answer: fragment([nodes[answerAt]], document),
    details: fragment(details, document),
    link: link ? linkRef(link, document) : null,
  };
}

function keyFacts(nodes: RootContent[], document: Document): KeyFact[] {
  const found: {title: string; nodes: RootContent[]}[] = [];
  for (const node of nodes) {
    if (node.type === 'heading' && node.depth === 3) found.push({title: toString(node), nodes: []});
    else found.at(-1)?.nodes.push(node);
  }
  return found.map((entry) => keyFact(entry.title, entry.nodes, document));
}

function isRealDate(date: string): boolean {
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

function essay(item: Paragraph, document: Document, pages: Map<string, RenderedPage>): Essay {
  const link = item.children.find((node): node is Link => node.type === 'link');
  if (!link) throw missing(document, `a link in the essay entry '${toString(item)}'`);
  const date = DATE.exec(toString(item))?.[1];
  if (!date || !isRealDate(date)) throw missing(document, `a date (YYYY-MM-DD) for '${link.url}'`);
  const {slug} = linkRef(link, document);
  const page = slug === null ? undefined : pages.get(slug);
  if (slug === null || !page) throw missing(document, `a page of the site for '${link.url}'`);
  return {date, slug, title: page.title, summary: page.description};
}

function essays(nodes: RootContent[], document: Document, pages: Map<string, RenderedPage>): Essay[] {
  const found = nodes
    .flatMap((node) => (node.type === 'list' ? node.children : []))
    .flatMap((item) => (item.children[0]?.type === 'paragraph' ? [item.children[0]] : []))
    .map((item) => essay(item, document, pages));
  for (const source of document.links.sources) {
    const isSectionEntry = source.section !== null && source.slug === source.section;
    if (isSectionEntry && !found.some((entry) => entry.slug === source.slug)) {
      throw missing(document, `an entry under 'Essays' for ${source.sourcePath}`);
    }
  }
  return found.sort((a, b) => b.date.localeCompare(a.date));
}

export function loadHome(
  document: Document,
  libraries: LibraryContent[],
  pages: Map<string, RenderedPage>
): HomeContent {
  requireInlineLinks(document.tree.children, document);
  const head = intro(document);
  const facts = section(document, 'Key facts');
  const cards = section(document, 'Libraries');
  const written = section(document, 'Essays');
  return {
    ...head,
    keyFactsLabel: facts.label,
    keyFacts: keyFacts(facts.nodes, document),
    librariesLabel: cards.label,
    libraries,
    essaysLabel: written.label,
    essays: essays(written.nodes, document, pages),
  };
}
