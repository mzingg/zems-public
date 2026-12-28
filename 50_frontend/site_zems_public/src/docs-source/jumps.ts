import type {Element, ElementContent, Root, RootContent} from 'hast';
import {toString} from 'mdast-util-to-string';
import {MissingContentError} from '@/docs-source/missing-content';
import type {RenderedPage} from '@/docs-source/render';

export type Jump = {anchor: string; title: string; description: string; caution: boolean};
export type JumpPage = {
  lead: Root;
  overview: Root;
  jumps: Jump[];
  afterJumps: Root;
  sections: {anchor: string; title: string; body: Root}[];
};

function isElement(node: RootContent | ElementContent | undefined, ...tags: string[]): node is Element {
  return node?.type === 'element' && (tags.length === 0 || tags.includes(node.tagName));
}

function jumpOf(item: Element, caution: boolean): Jump | null {
  const elements = item.children.filter((child) => !(child.type === 'text' && child.value.trim() === ''));
  const content = isElement(elements[0], 'p') ? elements[0].children : item.children;
  const at = content.findIndex((child) => !(child.type === 'text' && child.value.trim() === ''));
  const link = content[at];
  const href = isElement(link, 'a') ? String(link.properties.href) : '';
  if (!isElement(link, 'a') || !href.startsWith('#')) return null;
  const rest = content.slice(at + 1).map((child) => toString(child));
  const description = rest.join('').replace(/\s+/g, ' ').trim().replace(/^—\s*/, '');
  return {anchor: href.slice(1), title: toString(link), description, caution};
}

function jumpsOf(node: RootContent | undefined, caution: boolean): Jump[] | null {
  if (!isElement(node, 'ul', 'ol')) return null;
  const jumps = node.children.filter((child) => isElement(child, 'li')).map((item) => jumpOf(item as Element, caution));
  return jumps.length && jumps.every((jump) => jump !== null) ? (jumps as Jump[]) : null;
}

function root(children: RootContent[]): Root {
  return {type: 'root', children};
}

/**
 * Splits a rendered Motivation page at its jump list.
 *
 * @throws MissingContentError when the page has no lead or no list of links to its sections
 */
export function jumpPage(page: RenderedPage, sourcePath: string): JumpPage {
  const nodes = page.body.children.filter((node) => isElement(node as RootContent)) as Element[];
  const firstSection = nodes.findIndex((node) => node.tagName === 'h2');
  const leadAt = nodes.findIndex((node) => node.tagName === 'p');
  if (leadAt < 0 || (firstSection >= 0 && leadAt > firstSection)) {
    throw new MissingContentError(sourcePath, 'a first paragraph before the first section (the lead)');
  }
  const listAt = nodes.findIndex((node) => jumpsOf(node, false) !== null);
  if (listAt < 0) throw new MissingContentError(sourcePath, 'a list of links to its sections');

  const jumps = jumpsOf(nodes[listAt], false)!;
  let next = listAt + 1;
  const quote = nodes[next];
  if (isElement(quote, 'blockquote')) {
    const cautions = quote.children.map((child) => jumpsOf(child, true)).find((found) => found !== null);
    if (cautions) {
      jumps.push(...cautions);
      next++;
    }
  }

  const afterJumps: Element[] = [];
  const sections: JumpPage['sections'] = [];
  for (const node of nodes.slice(next)) {
    if (node.tagName === 'h2') {
      sections.push({anchor: String(node.properties.id), title: toString(node), body: root([])});
    } else {
      (sections.at(-1)?.body.children ?? afterJumps).push(node);
    }
  }
  return {
    lead: root([nodes[leadAt]]),
    overview: root(nodes.slice(0, listAt).filter((_node, index) => index !== leadAt)),
    jumps,
    afterJumps: root(afterJumps),
    sections,
  };
}
