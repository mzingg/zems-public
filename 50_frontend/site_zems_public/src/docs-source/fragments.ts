import fs from 'node:fs';
import path from 'node:path';
import type {Root} from 'hast';
import type {Link, Paragraph, Root as MdRoot, RootContent} from 'mdast';
import {toString} from 'mdast-util-to-string';
import {visit} from 'unist-util-visit';
import {type HeadingIndex, parseMarkdown, publishedUrl, resolveLink, rewriteRaw} from '@/docs-source/links';
import {MissingContentError} from '@/docs-source/missing-content';
import {toHast} from '@/docs-source/render';
import type {DocSource} from '@/docs-source/sources';

/** Links point at twins in `markdown` and at pages in `body`. */
export type Fragment = {markdown: string; body: Root};
export type LinkRef = {label: string; pageHref: string; twinHref: string};
export type PageRef = LinkRef & {slug: string | null; description: Fragment | null};

export type Links = {sources: DocSource[]; headings: HeadingIndex};
export type Document = {from: DocSource; text: string; tree: MdRoot; links: Links};

const DASH = /^\s*—\s*/;

/** @throws MissingContentError when the file does not exist */
export function readDocument(root: string, from: DocSource, links: Links): Document {
  const file = path.join(root, from.sourcePath);
  if (!fs.existsSync(file)) throw new MissingContentError(from.sourcePath, 'the file');
  const text = fs.readFileSync(file, 'utf8');
  return {from, text, tree: parseMarkdown(text), links};
}

function twinOf(markdown: string, {from, links}: Document): string {
  return rewriteRaw(markdown, from, links.sources, links.headings);
}

/**
 * A fragment is a slice of its source, which would leave the definition of a reference link behind.
 *
 * @throws MissingContentError when the nodes hold a reference link
 */
export function requireInlineLinks(nodes: RootContent[], {from, text}: Document): void {
  visit({type: 'root', children: nodes} as MdRoot, 'linkReference', ({position}) => {
    const reference = text.slice(position!.start.offset, position!.end.offset);
    throw new MissingContentError(from.sourcePath, `an inline link instead of the reference '${reference}'`);
  });
}

function pageBody(nodes: RootContent[], {from, links}: Document): Root {
  const copy: MdRoot = {type: 'root', children: structuredClone(nodes)};
  visit(copy, 'link', (link) => {
    link.url = publishedUrl(resolveLink(link.url, from, links.sources, links.headings), 'page');
  });
  return toHast(copy);
}

function source(nodes: RootContent[], {text}: Document): string {
  if (nodes.length === 0) return '';
  return text.slice(nodes[0].position!.start.offset, nodes.at(-1)!.position!.end.offset);
}

export function fragment(nodes: RootContent[], document: Document): Fragment {
  return {markdown: twinOf(source(nodes, document), document), body: pageBody(nodes, document)};
}

export function linkRef(link: Link, {from, links}: Document): LinkRef & {slug: string | null} {
  const resolved = resolveLink(link.url, from, links.sources, links.headings);
  return {
    label: toString(link),
    pageHref: publishedUrl(resolved, 'page'),
    twinHref: publishedUrl(resolved, 'twin'),
    slug: resolved.kind === 'doc' ? resolved.target.slug : null,
  };
}

function descriptionAfter(paragraph: Paragraph, link: Link, document: Document): Fragment | null {
  const rest = structuredClone(paragraph.children.slice(paragraph.children.indexOf(link) + 1));
  if (rest[0]?.type === 'text') rest[0].value = rest[0].value.replace(DASH, '');
  const markdown = document.text
    .slice(link.position!.end.offset, paragraph.position!.end.offset)
    .replace(DASH, '')
    .trim();
  if (!markdown) return null;
  return {markdown: twinOf(markdown, document), body: pageBody([{type: 'paragraph', children: rest}], document)};
}

/** The first link of a list item with the text after it, or null for an item without a link. */
export function pageRef(paragraph: Paragraph, document: Document): PageRef | null {
  const link = paragraph.children.find((node): node is Link => node.type === 'link');
  if (!link) return null;
  return {...linkRef(link, document), description: descriptionAfter(paragraph, link, document)};
}
