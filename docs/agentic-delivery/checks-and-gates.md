# Checks and Gates

Tests, linters, and hooks check facts. They do not rely on an LLM. They run the same way every time. If a check fails,
it stops the gate that runs it. This happens no matter who wrote the code. Gates are the transitions between the stages
of the process. Each gate has a set of checks that must pass. Some gates also need a human to make a decision before
work can move forward.

## Deterministic Checks

A gate runs a check. The check reads facts, not claims. A check has two results:

```mermaid
flowchart TB
  gate{{A gate}} -->|runs its checks,<br>the same way every time| checks
  facts[("Facts: code, tests, work items,<br>configuration, commit message")] -.->|read| checks
  llm[An LLM's claim] -.-|never a substitute| checks
  checks["Deterministic checks<br>scripts and tests"]
  checks -->|every check green| holds["The gate's checks hold;<br>its human decision, if any,<br>is still to be made"]
  checks -->|one check red| stop["The gate stops,<br>whoever wrote the change"]
  stop -.->|the finding| fixer([The agent or person<br>who can fix it])
```

| Check                   | What it verifies                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Formatter               | Makes sure code and docs have one format (like Prettier). It formats and re-stages them, so it never rejects a commit.                                                               |
| Linter, static analysis | Checks for code rules and known bug patterns (like ESLint, Checkstyle, PMD).                                                                                                         |
| Type check              | Makes sure the code compiles against its types.                                                                                                                                      |
| Tests                   | Runs unit, contract, and journey tests for the affected modules. The full suite, including integration, end-to-end, and performance tests, runs in CI.                               |
| Acceptance coverage     | Makes sure every acceptance criterion with an ID is pinned by a test, and every such test links to an existing criterion.                                                            |
| Work item linter        | Makes sure work item files follow the agreed form: sections, states, effort, dependencies, and links.                                                                                |
| Schema validation       | Makes sure configuration, data contracts, and harness files (agent and skill definitions, tool settings, ledger entries, work item metadata) match their schemas (like JSON Schema). |
| Commit message check    | Makes sure the title, qualifier, and trailers follow the agreed form. Checks that effort matches the work item and there is no agent attribution.                                    |
| Dependency rules        | Checks that allowed dependency and tool versions are used (like Maven Enforcer).                                                                                                     |
| Security scan           | Looks for known vulnerabilities in dependencies (like OWASP dependency-check, npm audit).                                                                                            |
| Documentation lint      | Makes sure existing API docs are well formed (like Javadoc doclint).                                                                                                                 |
| Code coverage           | Shows which code the tests touch. This is information for the review, never a target (like JaCoCo).                                                                                  |
| Benchmarks              | Compares performance, accessibility, and web quality scores to earlier runs, using stored snapshots (like Lighthouse, axe).                                                          |
| Agent smoke test        | Checks that every agent starts in every supported tool with the right model and returns its report.                                                                                  |
| Baseline delivery       | Checks that the sample issue is delivered from start to finish in every supported tool and leaves the expected commits and ledger entry.                                             |

## Gates

A gate can be enforced on a developer's computer by the harness (skills, agents, and git hooks). It can also be enforced
in the [delivery pipeline](environments.md#delivery-pipeline), or both. If the harness enforces a gate locally, its
checks run again in the pipeline, so no change gets past them by skipping the local step. Gates range from fully open to
fully human.

```mermaid
flowchart TB
  before[Stage before] -->|the work arrives| gate
  subgraph gate[Gate: both must hold]
    checks["Its deterministic checks,<br>every one green"]
    decision(["Its human decision,<br>if it has one"])
  end
  gate -->|the work moves on| after[Stage after]
  gate -.->|a red check or a no| stays["The work stays in the stage before;<br>the finding goes to who can fix it"]
  enforcer["Enforced by the harness on the developer<br>machine, by the pipeline, or by both"] -.-> gate
```

The gates a work item goes through, with their checks and human decisions, are described along the item's life in
[The Life of a Work Item](process.md). The only gate not on that path is the Harness Gate.

## Harness Gate

When you change the harness, it must pass its own gate, so process changes are tested like a delivery before they are
used.

| Gate         | From stage → to stage   | Deterministic checks                | Human decision                       |
| ------------ | ----------------------- | ----------------------------------- | ------------------------------------ |
| Harness Gate | Harness change → in use | Agent smoke test, baseline delivery | Engineer gives the commit permission |
