// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {MissingContentError} from '@/docs-source/missing-content';
import {loadSite} from '@/docs-source/site';
import {
  ALPHA_DOCS_README,
  createFixtureRepo,
  type FixtureRepo,
  HOME,
  modulePom,
} from '@/docs-source/test-support/fixture-repo';

const HOME_PATH = 'docs/home.md';
const DOCS = '10_lib/alpha/docs';
const INDEX = `${DOCS}/README.md`;
const ALPHA_POM_PATH = '10_lib/alpha/pom.xml';
const COMPANION_LINE = '- [alpha_test_support](testing.md) — Test support';
const ESSAY_LINE = '- 2026-11-09 — [Essay](essay/README.md)';

type Break = (repo: FixtureRepo) => void;

const home =
  (from: string, to: string): Break =>
  (repo) =>
    repo.write(HOME_PATH, HOME.replace(from, to));
const index =
  (from: string | RegExp, to: string): Break =>
  (repo) =>
    repo.write(INDEX, ALPHA_DOCS_README.replace(from, to));
const file =
  (sourcePath: string, content: string): Break =>
  (repo) =>
    repo.write(sourcePath, content);

const CASES: [string, Break, string][] = [
  ['no home file', (repo) => fs.rmSync(path.join(repo.root, HOME_PATH)), `${HOME_PATH}: the file`],
  ['no title', home('# Fixture home title\n', ''), `${HOME_PATH}: a title`],
  ['no eyebrow', home('**Fixture eyebrow**\n', ''), `${HOME_PATH}: an eyebrow (a bold paragraph)`],
  ['no lead', home('The lead names the [guide](guide.md).\n', ''), `${HOME_PATH}: a lead paragraph`],
  ['no key facts section', home('## Key facts', '## Other'), `${HOME_PATH}: the section 'Key facts'`],
  ['no libraries section', home('## Libraries\n', ''), `${HOME_PATH}: the section 'Libraries'`],
  ['no essays section', home('## Essays', '## Other'), `${HOME_PATH}: the section 'Essays'`],
  [
    'a key fact without an answer',
    home('Not yet.\n\nSupport is a later matter.\n', ''),
    `${HOME_PATH}: a one-line answer to 'Is there support?'`,
  ],
  [
    'a key fact without a fuller answer',
    home('Support is a later matter.\n', ''),
    `${HOME_PATH}: a fuller answer to 'Is there support?'`,
  ],
  [
    'an essay without a date',
    home(ESSAY_LINE, '- [Essay](essay/README.md)'),
    `${HOME_PATH}: a date (YYYY-MM-DD) for 'essay/README.md'`,
  ],
  [
    'an essay date that does not exist',
    home('2026-11-09', '2026-02-30'),
    `${HOME_PATH}: a date (YYYY-MM-DD) for 'essay/README.md'`,
  ],
  [
    'a docs section without an essay entry',
    file('docs/later/README.md', '# Later\n\nText.\n'),
    `${HOME_PATH}: an entry under 'Essays' for docs/later/README.md`,
  ],
  [
    'a POM without a groupId of its own',
    file(
      ALPHA_POM_PATH,
      modulePom({artifactId: 'alpha', description: 'A.'}).replace('<groupId>dev.zems.lib</groupId>', '')
    ),
    `${ALPHA_POM_PATH}: a groupId`,
  ],
  [
    'a POM without an artifactId of its own',
    file(
      ALPHA_POM_PATH,
      modulePom({artifactId: 'alpha', description: 'A.'}).replace('<artifactId>alpha</artifactId>', '')
    ),
    `${ALPHA_POM_PATH}: an artifactId`,
  ],
  [
    'a companion POM without a description',
    file(
      '10_lib/alpha_test_support/pom.xml',
      modulePom({artifactId: 'alpha_test_support', description: 'A.'}).replace('<description>A.</description>', '')
    ),
    '10_lib/alpha_test_support/pom.xml: a description',
  ],
  [
    'no pitch',
    file('10_lib/alpha/README.md', '# ZEMS Alpha\n'),
    '10_lib/alpha/README.md: a first paragraph (the pitch)',
  ],
  [
    'no java example',
    file(`${DOCS}/getting-started.md`, '# Getting started\n\nWords.\n'),
    `${DOCS}/getting-started.md: a java example`,
  ],
  [
    'no dependency snippet',
    file(`${DOCS}/setup.md`, '# Setup\n\nWords.\n\n## Setup heading\n'),
    `${DOCS}/setup.md: an xml dependency snippet`,
  ],
  [
    'no setup page',
    (repo) => {
      fs.rmSync(path.join(repo.root, DOCS, 'setup.md'));
      repo.write(HOME_PATH, HOME.replace('[Read the setup](../10_lib/alpha/docs/setup.md)\n', ''));
      repo.write(INDEX, ALPHA_DOCS_README.replace(/\[([^\]]+)\]\(setup\.md[^)]*\)/g, '$1'));
    },
    `${DOCS}/setup.md: the file`,
  ],
  [
    'no section with links',
    file(INDEX, '# Docs\n\nSee [getting started](getting-started.md) and [why](unique-capabilities.md).\n'),
    `${INDEX}: a section with links`,
  ],
  [
    'no link to getting started',
    index('- [Getting started](getting-started.md) — first steps.\n', ''),
    `${INDEX}: a link to getting-started.md`,
  ],
  [
    'an unlinked capabilities page',
    index('- [Why alpha](unique-capabilities.md) — what only alpha does.\n', ''),
    `${INDEX}: a link to unique-capabilities.md`,
  ],
  [
    'a companion that is no module',
    index(COMPANION_LINE, '- [ghost](testing.md) — Test support'),
    `${INDEX}: a module 10_lib/ghost for the companion 'ghost'`,
  ],
  [
    'a companion without a kind',
    index(COMPANION_LINE, '- [alpha_test_support](testing.md)'),
    `${INDEX}: a kind for the companion 'alpha_test_support'`,
  ],
  [
    'a motivation page without a lead',
    file(`${DOCS}/direction.md`, '# Heading\n\n## A\n\n- [A](#a) — a.\n'),
    `${DOCS}/direction.md: a first paragraph before the first section (the lead)`,
  ],
  [
    'a motivation page without a jump list',
    file(`${DOCS}/direction.md`, '# Heading\n\nLead.\n\n## A\n\nText.\n'),
    `${DOCS}/direction.md: a list of links to its sections`,
  ],
  [
    'no getting-started page that is still linked',
    (repo) => fs.rmSync(path.join(repo.root, DOCS, 'getting-started.md')),
    `${DOCS}/getting-started.md: the file`,
  ],
  [
    'no setup page that is still linked',
    (repo) => fs.rmSync(path.join(repo.root, DOCS, 'setup.md')),
    `${DOCS}/setup.md: the file`,
  ],
  ['no documentation entry page', (repo) => fs.rmSync(path.join(repo.root, INDEX)), `${INDEX}: the file`],
  [
    'an essay entry without a link',
    home(ESSAY_LINE, '- 2026-11-09 — Essay'),
    `${HOME_PATH}: a link in the essay entry '2026-11-09 — Essay'`,
  ],
  [
    'an essay link that is no page of the site',
    home(ESSAY_LINE, '- 2026-11-09 — [Elsewhere](https://example.org)'),
    `${HOME_PATH}: a page of the site for 'https://example.org'`,
  ],
  [
    'a companion link that is no page of the site',
    index(COMPANION_LINE, '- [alpha_test_support](https://example.org) — Test support'),
    `${INDEX}: a page of the site for the companion 'alpha_test_support'`,
  ],
  [
    'a reference link in the home lead',
    file(HOME_PATH, `${HOME.replace('[guide](guide.md)', '[guide][ref]')}\n[ref]: guide.md\n`),
    `${HOME_PATH}: an inline link instead of the reference '[guide][ref]'`,
  ],
  [
    'a reference link in an answer',
    file(
      HOME_PATH,
      `${HOME.replace('[alpha](../10_lib/alpha/README.md)', '[alpha][ref]')}\n[ref]: ../10_lib/alpha/README.md\n`
    ),
    `${HOME_PATH}: an inline link instead of the reference '[alpha][ref]'`,
  ],
  [
    "a reference link as a key fact's last paragraph",
    file(
      HOME_PATH,
      `${HOME.replace('[Read the setup](../10_lib/alpha/docs/setup.md)', '[Read the setup][ref]')}\n[ref]: ../10_lib/alpha/docs/setup.md\n`
    ),
    `${HOME_PATH}: an inline link instead of the reference '[Read the setup][ref]'`,
  ],
  [
    'a reference link in a pitch',
    file('10_lib/alpha/README.md', '# ZEMS Alpha\n\nAlpha has a [setup][ref].\n\n[ref]: docs/setup.md\n'),
    `10_lib/alpha/README.md: an inline link instead of the reference '[setup][ref]'`,
  ],
  [
    'a reference link that names a documentation item',
    file(
      INDEX,
      `${ALPHA_DOCS_README.replace('[Testing](testing.md) — assertions.', '[Testing][ref] — assertions.')}\n[ref]: testing.md\n`
    ),
    `${INDEX}: an inline link instead of the reference '[Testing][ref]'`,
  ],
  [
    'a reference link in the description of a documentation item',
    file(
      INDEX,
      `${ALPHA_DOCS_README.replace('see the [diagram](diagram.md).', 'see the [diagram][ref].')}\n[ref]: diagram.md\n`
    ),
    `${INDEX}: an inline link instead of the reference '[diagram][ref]'`,
  ],
];

function failureOf(root: string): unknown {
  try {
    loadSite(root);
  } catch (error) {
    return error;
  }
  return undefined;
}

describe('missing content', () => {
  let repo: FixtureRepo;

  beforeEach(() => {
    repo = createFixtureRepo();
  });

  afterEach(() => {
    repo.remove();
  });

  it.each(CASES)('fails the build for %s, naming the file and the part', (_case, breakSource, what) => {
    breakSource(repo);

    const failure = failureOf(repo.root);

    expect(failure).toBeInstanceOf(MissingContentError);
    expect((failure as Error).message).toBe(`Missing content in ${what}.`);
  });

  it('asks no capabilities link of a library without the page', () => {
    fs.rmSync(path.join(repo.root, DOCS, 'unique-capabilities.md'));
    repo.write(INDEX, ALPHA_DOCS_README.replace('- [Why alpha](unique-capabilities.md) — what only alpha does.\n', ''));

    const actions = loadSite(repo.root).libraries.get('alpha')!.actions;

    expect(actions.map((action) => action.pageHref)).toEqual(['/alpha/docs/getting-started']);
  });

  it('asks no essay entry of a docs section without a README', () => {
    repo.write('docs/notes/one.md', '# One\n\nA note.\n');

    expect(loadSite(repo.root).home.essays.map((essay) => essay.slug)).toEqual(['essay']);
  });
});
