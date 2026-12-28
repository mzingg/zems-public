// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {type PageAssets, siteFiles} from '@/app/prerender';
import {loadSite} from '@/docs-source/site';
import {createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

const ASSETS: PageAssets = {scripts: [], styles: []};

describe('composed twins', () => {
  let repo: FixtureRepo;

  beforeEach(() => {
    repo = createFixtureRepo();
  });

  afterEach(() => {
    repo.remove();
  });

  const twin = (fileName: string): string =>
    siteFiles(repo.root, ASSETS).find((file) => file.fileName === fileName)!.content;

  it('holds every text of the home content in the landing twin', () => {
    const {home} = loadSite(repo.root);
    const markdown = twin('index.md');

    const expected = [
      home.eyebrow,
      `## ${home.title}`,
      home.lead.markdown,
      `### ${home.keyFactsLabel}`,
      ...home.keyFacts.flatMap((fact) => [`#### ${fact.title}`, fact.answer.markdown, fact.details.markdown]),
      `### ${home.librariesLabel}`,
      ...home.libraries.flatMap((library) => [
        `#### [${library.name}](/${library.library}.md)`,
        library.coordinate,
        library.pitch.markdown,
        library.sample,
        ...library.actions.map((action) => `[${action.label}](${action.twinHref})`),
        ...library.companions.flatMap((c) => [c.name, c.kind, c.coordinate, c.description, c.link.twinHref]),
      ]),
      `### ${home.essaysLabel}`,
      ...home.essays.map((e) => `- ${e.date} — [${e.title}](/${e.slug}.md) — ${e.summary}`),
    ];

    expect(expected.filter((text) => !markdown.includes(text))).toEqual([]);
    expect(markdown).toMatch(/^# ZEMS\n/);
    expect(markdown).toContain('[Read the setup](/alpha/docs/setup.md)');
  });

  it('lists an essay with its summary as plain text', () => {
    repo.write('docs/essay/README.md', '# Essay\n\nRead [the second](second.md) with `care`.\n');

    expect(twin('index.md')).toContain('- 2026-11-09 — [Essay](/essay.md) — Read the second with care.\n');
  });

  it('keeps an external link of a documentation section as it is', () => {
    expect(twin('alpha.md')).toContain('- [The website](https://zems.dev) — elsewhere.');
  });

  it('points a link inside a section description at its twin', () => {
    expect(twin('alpha.md')).toContain('the dependency, see the [diagram](/alpha/docs/diagram.md).');
  });

  it('labels the companions of a card in a block of their own after its links', () => {
    expect(twin('index.md')).toMatch(
      /\(\/alpha\/docs\/unique-capabilities\.md\)\n\n[^\n]*\bCompanions\b[^\n]*\n\n- alpha_test_support /
    );
  });

  it('holds neither companions nor a capabilities link for a library without them', () => {
    repo.write(
      '10_lib/alpha/docs/README.md',
      '# Docs\n\n## Start\n\n- [Begin](getting-started.md) — first.\n- [Setup](setup.md)\n'
    );
    fs.rmSync(path.join(repo.root, '10_lib/alpha/docs/unique-capabilities.md'));

    const landing = twin('index.md');

    expect(landing).toContain('- [Begin](/alpha/docs/getting-started.md)');
    expect(landing).not.toContain('alpha_test_support');
    expect(landing).not.toContain('Companions');
    expect(landing).not.toContain('unique-capabilities');
    expect(twin('alpha.md')).toContain('- [Setup](/alpha/docs/setup.md)\n');
  });

  it('holds the coordinate, dependency and sections in the library twin', () => {
    const library = loadSite(repo.root).libraries.get('alpha')!;
    const markdown = twin('alpha.md');

    const expected = [
      library.coordinate,
      library.dependency,
      ...library.sections.flatMap((section) => [
        `## ${section.title}`,
        ...(section.intro ? [section.intro.markdown] : []),
        ...section.groups.map((group) => `### ${group.title}`),
        ...[...section.pages, ...section.groups.flatMap((group) => group.pages)].flatMap((ref) => [
          `[${ref.label}](${ref.twinHref})`,
          ...(ref.description ? [ref.description.markdown] : []),
        ]),
      ]),
    ];

    expect(library.sections.map((section) => section.title)).toEqual(['Motivation', 'Getting started', 'Guides']);
    expect(expected.filter((text) => !markdown.includes(text))).toEqual([]);
  });
});
