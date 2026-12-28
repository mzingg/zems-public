import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Built in a temp directory instead of committed as files, because promote.sh would promote a committed fixture POM as
// a module. It greps every pom.xml for the public marker.

export const MARKED_POM =
  '<project>\n  <properties>\n    <zems.public>true</zems.public>\n  </properties>\n</project>\n';
export const UNMARKED_POM = '<project>\n  <properties>\n  </properties>\n</project>\n';

type PomParts = {artifactId: string; description: string; groupId?: string};

/** A marked module POM whose parent, comment and dependency coordinates differ from the module's own. */
export function modulePom({artifactId, description, groupId = 'dev.zems.lib'}: PomParts): string {
  return `<project>
  <!-- <groupId>commented.out</groupId> <artifactId>commented</artifactId> -->
  <parent>
    <groupId>dev.zems.parent</groupId>
    <artifactId>parent_java</artifactId>
    <version>1</version>
  </parent>
  <groupId>${groupId}</groupId>
  <artifactId>${artifactId}</artifactId>
  <description>${description}</description>
  <properties>
    <zems.public>true</zems.public>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.dependency</groupId>
      <artifactId>dependency_artifact</artifactId>
    </dependency>
  </dependencies>
</project>
`;
}

export const ALPHA_POM = modulePom({artifactId: 'alpha', description: 'The alpha library.'});
export const COMPANION_POM = modulePom({artifactId: 'alpha_test_support', description: 'Assertions for alpha.'});

export const HOME = `**Fixture eyebrow**

# Fixture home title

The lead names the [guide](guide.md).

## Key facts

### Is alpha ready?

Yes, [alpha](../10_lib/alpha/README.md) is ready.

Alpha does the alpha thing in full.

A second fuller paragraph.

[Read the setup](../10_lib/alpha/docs/setup.md)

### Is there support?

Not yet.

Support is a later matter.

## Libraries

## Essays

- 2026-11-09 — [Essay](essay/README.md)
`;

export const SUITE_README = `# ZEMS

Small, focused libraries for the \`fixture\` suite.

| Library                           | Description         |
| --------------------------------- | ------------------- |
| [alpha](10_lib/alpha/README.md)   | The alpha library.  |

- [Guide](docs/guide.md) — how to use the suite.
`;

export const SUITE_GUIDE = `# Guide

The suite guide, see [Alpha][alpha] and [the overview](../README.md).

[alpha]: ../10_lib/alpha/README.md
`;

export const ALPHA_README = `# ZEMS Alpha

ZEMS Alpha does the alpha thing.

Read the [documentation](docs/README.md).
`;

export const ALPHA_DOCS_README = `# ZEMS Alpha Documentation

Start with [setup](setup.md), then read the [diagram](diagram.md#a-heading).

Back to [setup](setup.md#setup-heading) once more, or visit [the site](https://zems.dev).

\`\`\`md
[not a link](missing.md)
\`\`\`

## Motivation

- [Why alpha](unique-capabilities.md) — what only alpha does.
- [Where alpha is heading](direction.md) — the road ahead.

## Getting started

- [Setup](setup.md) — the dependency, see the [diagram](diagram.md).
- [Getting started](getting-started.md) — first steps.
- [The website](https://zems.dev) — elsewhere.

## Guides

One guide per feature.

### Model

- [Diagram](diagram.md) — how it flows.

### Data types

- [Testing](testing.md) — assertions.

## Companions

- [alpha_test_support](testing.md) — Test support
`;

/** The twin of \`ALPHA_DOCS_README\`: every published link target, and only those, pointed at its twin. */
export const ALPHA_DOCS_TWIN = ALPHA_DOCS_README.replace(
  /\]\((setup|diagram|unique-capabilities|direction|getting-started|testing)\.md/g,
  '](/alpha/docs/$1.md'
);

export const ALPHA_GETTING_STARTED = `# Getting started

Start here.

## First value

\`\`\`java
var alpha = Alpha.of("first");
\`\`\`

\`\`\`java
var later = Alpha.of("later");
\`\`\`
`;

export const ALPHA_CAPABILITIES = `# Why alpha

The capabilities lead.

## Stop stitching

Overview text.

- [Typed state](#typed-state) — state travels.
- [Plain text](#plain-text) — text stays plain.

> - [More to decide](#where-it-asks-more) — you choose the state.

Now the details.

## Typed state

State travels with the data.

- Present or missing.
  - Nested detail.
- Invalid, with the reason.

\`\`\`java
var state = Alpha.state();
\`\`\`

\`\`\`java
var more = Alpha.more();
\`\`\`

## Plain text

Text stays.

\`\`\`java
var text = Alpha.text();
\`\`\`

## Where it asks more

- You pick the state.

|            |       |
| ---------- | ----- |
| **Choice** | yours |
`;

export const ALPHA_DIRECTION = `# Where alpha is heading

The road ahead in one lead.

- [First step](#first-step) — ships now.
- [Second step](#second-step) — comes after [setup](setup.md).

Status as checked today.

## First step

**On JDK 25.** It works today.

**When later lands.** It works better.

**What you avoid.** A third paragraph of the run.

## Second step

Text of the second step.
`;

export const ALPHA_TESTING = `# Testing

Assertions for alpha.
`;

export const ALPHA_SETUP = `# Setup

Add the dependency.

## Setup heading

\`\`\`xml
<dependency>
  <groupId>dev.zems.lib</groupId>
  <artifactId>alpha</artifactId>
  <version>1.2.3</version>
</dependency>
\`\`\`
`;

export const ALPHA_DIAGRAM = `# Diagram

How it flows.

\`\`\`mermaid
flowchart LR
  A --> B
\`\`\`

## A heading

Text under the heading, see [itself](#a-heading).
`;

export const ALPHA_UNLINKED = `# Unlinked

Nobody links here.
`;

export const ESSAY_README = `# Essay

A multi-page essay, read [the second page](second.md) first, then [the first](first.md).
`;

export const ESSAY_FIRST = `# First

A stage card with a link into the suite.

\`\`\`stage
Purpose: show a stage card
Who: the reader; see the [guide](../guide.md)
Steps:
1. read the \`card\`
2. follow the link
Way back: none
\`\`\`
`;

export const ESSAY_SECOND = `# Second

A journey ladder.

\`\`\`gates
Idea
-- Jot Gate | none | none
Backlog
-- Specification Gate | work item linter | the owner accepts
Open
\`\`\`
`;

export const BETA_README = `# ZEMS Beta

ZEMS Beta is not published.
`;

export type FixtureRepo = {root: string; write: (relativePath: string, content: string) => void; remove: () => void};

export function createFixtureRepo(): FixtureRepo {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'zems-docs-'));
  const write = (relativePath: string, content: string) => {
    const file = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, content);
  };
  write('README.md', SUITE_README);
  write('docs/guide.md', SUITE_GUIDE);
  write('docs/essay/README.md', ESSAY_README);
  write('docs/essay/first.md', ESSAY_FIRST);
  write('docs/essay/second.md', ESSAY_SECOND);
  write('docs/home.md', HOME);
  write('10_lib/alpha/pom.xml', ALPHA_POM);
  write('10_lib/alpha/docs/getting-started.md', ALPHA_GETTING_STARTED);
  write('10_lib/alpha/docs/unique-capabilities.md', ALPHA_CAPABILITIES);
  write('10_lib/alpha/docs/direction.md', ALPHA_DIRECTION);
  write('10_lib/alpha/docs/testing.md', ALPHA_TESTING);
  write('10_lib/alpha_test_support/pom.xml', COMPANION_POM);
  write('10_lib/alpha/CLAUDE.md', '# Alpha internals\n');
  write('10_lib/alpha/README.md', ALPHA_README);
  write('10_lib/alpha/docs/README.md', ALPHA_DOCS_README);
  write('10_lib/alpha/docs/setup.md', ALPHA_SETUP);
  write('10_lib/alpha/docs/diagram.md', ALPHA_DIAGRAM);
  write('10_lib/alpha/docs/unlinked.md', ALPHA_UNLINKED);
  write('10_lib/beta/pom.xml', UNMARKED_POM);
  write('10_lib/beta/README.md', BETA_README);
  write('10_lib/beta/docs/hidden.md', '# Hidden\n\nNot published.\n');
  return {root, write, remove: () => fs.rmSync(root, {recursive: true, force: true})};
}
