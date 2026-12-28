// @vitest-environment node
import {toString} from 'mdast-util-to-string';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {type JumpPage, jumpPage} from '@/docs-source/jumps';
import {loadSite} from '@/docs-source/site';
import {createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

const SOURCE_PATH = '10_lib/alpha/docs/direction.md';

const BOUNDS = `# Heading

The lead.

Before the overview heading.

## Overview heading

Overview text.

- [First](#first) — first description.
- [Second](#second)

After the jumps.

## First

First text.

### A subsection

Subsection text.

## Second

Second text.
`;

const textsOf = (root: JumpPage['lead']): string[] =>
  root.children.filter((node) => node.type === 'element').map((node) => toString(node));

describe('jumpPage', () => {
  let repo: FixtureRepo;

  beforeEach(() => {
    repo = createFixtureRepo();
  });

  afterEach(() => {
    repo.remove();
  });

  const split = (markdown: string): JumpPage => {
    repo.write(SOURCE_PATH, markdown);
    return jumpPage(loadSite(repo.root).pages.get('alpha/docs/direction')!, SOURCE_PATH);
  };

  it('takes the first paragraph as the lead and keeps a heading before the jump list in the overview', () => {
    const page = split(BOUNDS);

    expect(textsOf(page.lead)).toEqual(['The lead.']);
    expect(textsOf(page.overview)).toEqual(['Before the overview heading.', 'Overview heading', 'Overview text.']);
  });

  it('reads anchor, title and description of each jump', () => {
    expect(split(BOUNDS).jumps).toEqual([
      {anchor: 'first', title: 'First', description: 'first description.', caution: false},
      {anchor: 'second', title: 'Second', description: '', caution: false},
    ]);
  });

  it('keeps the text up to the next second-level heading after the jumps', () => {
    expect(textsOf(split(BOUNDS).afterJumps)).toEqual(['After the jumps.']);
  });

  it('starts a section at each second-level heading and never at a third-level one', () => {
    const {sections} = split(BOUNDS);

    expect(sections.map(({anchor, title}) => [anchor, title])).toEqual([
      ['first', 'First'],
      ['second', 'Second'],
    ]);
    expect(textsOf(sections[0].body)).toEqual(['First text.', 'A subsection', 'Subsection text.']);
    expect(textsOf(sections[1].body)).toEqual(['Second text.']);
  });

  it('adds the links of a block quote directly after the jump list as caution jumps', () => {
    const page = split(
      BOUNDS.replace('- [Second](#second)\n', '- [Second](#second)\n\n> - [Careful](#second) — a trade-off.\n')
    );

    expect(page.jumps.map((jump) => [jump.title, jump.caution])).toEqual([
      ['First', false],
      ['Second', false],
      ['Careful', true],
    ]);
    expect(page.jumps[2].description).toBe('a trade-off.');
    expect(textsOf(page.afterJumps)).toEqual(['After the jumps.']);
  });

  it('leaves a block quote without jumps in the text after the jump list', () => {
    const page = split(BOUNDS.replace('After the jumps.', '> Quoted words.'));

    expect(page.jumps).toHaveLength(2);
    expect(textsOf(page.afterJumps).map((text) => text.trim())).toEqual(['Quoted words.']);
  });

  it.each([
    ['an item without a link', '- [First](#first) — one.\n- plain words'],
    ['an item whose link is not at its start', '- [First](#first) — one.\n- see [Second](#second)'],
    ['an item that links another page', '- [First](#first) — one.\n- [Setup](setup.md) — two.'],
  ])('does not take a list with %s as the jump list', (_case, list) => {
    const page = split(BOUNDS.replace('Overview text.', `${list}\n\nBetween the lists.`));

    expect(page.jumps.map((jump) => jump.anchor)).toEqual(['first', 'second']);
    expect(textsOf(page.overview).at(-1)).toBe('Between the lists.');
  });
});
