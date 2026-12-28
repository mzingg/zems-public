# Adopting the Model

This essay explains the whole model. A team does not need every block on the first day. The core blocks make the process
safe and measurable. The optional blocks pay off with scale and stakeholders. Several blocks are target state that an
implementation grows into. So two different projects can both use this model but look different. They both follow the
same pattern, which you can check using the list at the end of this page.

## Core and Optional Blocks

| Block                                                                                                 | Core or optional | Why                                                                                                                       |
| ----------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Work items as files, with a state and acceptance criteria that carry IDs                              | Core             | Without these, you cannot specify work, pin it by a test, or trace it.                                                    |
| The skills that follow a work item: capture, triage, specify, plan, deliver, houseclean               | Core             | These are the process. A step without a written playbook drifts with every session.                                       |
| Test, Code, Plan Critic, Reviewer and Retrospective agents with separation of duties                  | Core             | The separation stops plausible but wrong output from reviewing itself.                                                    |
| Tests before code, a critic before plan approval, a reviewer verdict before the commit                | Core             | These are the three places where the process controls itself.                                                             |
| A commit message check with machine-readable trailers, and the human's permission for every commit    | Core             | The git log is the record and audit trail. Human permission keeps people in control.                                      |
| Private agent memory off, secret files denied, the project context in the repository                  | Core             | Shared knowledge and secure defaults cost nothing but are hard to add later.                                              |
| A retrospective after every delivery, with proposals the human picks                                  | Core             | Without this, the process cannot improve on evidence.                                                                     |
| Decision Proxy Agent with curated precedents in the repository                                        | Optional         | This pays off once the human's answers repeat. It needs the retrospective to maintain the precedents.                     |
| Tool map, agent smoke test and baseline delivery                                                      | Optional         | This is needed as soon as you use a second agentic tool, or as soon as harness changes come often enough to break things. |
| Token ledger and forecast                                                                             | Optional         | This is needed as soon as you report costs to someone. Until then, the commit trailers carry the rounds and estimates.    |
| Cockpit and external state sync                                                                       | Optional         | This is needed as soon as stakeholders work in other tools.                                                               |
| Full local commit gate (formatter, linter, tests in a hook), hygiene and release gates                | Optional         | You can run each check by hand first. The hook makes it unavoidable.                                                      |
| Delivery pipeline, Preview and Integration environments, deployment history, DORA metrics from events | Target state     | This requires infrastructure that a project builds up over time. Until then, the Integration Gate runs by hand.           |
| Flag service with audit log                                                                           | Target state     | This requires a flag service and a product that users see. A library or an internal tool may never need this.             |

## Variation Points

| Things that vary by implementation                            | Things the model keeps fixed                                                                                                                  |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Which agentic CLI tool is used and which one is the reference | Skills and agents do not depend on tools; the map handles the translation                                                                     |
| How work item files look and which states the tracker has     | State is machine-readable; every acceptance criterion has an ID that a test pins                                                              |
| Which model is used and how much effort each agent uses       | The critic, reviewer, and retrospective never run on a weaker model than the agents they judge                                                |
| The trailer keys and the ledger format                        | Every delivery commit shows the issue moved, the estimate, the rounds, and the evidence                                                       |
| The pipeline, environments, and flag service                  | Build once and deploy everywhere; use flags to release user-facing changes; humans or an environment's standing rule decide every flag change |
| How the plan is stored                                        | A human approves the plan after the critic, and the decisions go into the repository                                                          |
| What the deterministic checks are                             | A script verifies a fact, never an LLM                                                                                                        |

## Conformance Checklist

An implementation follows the model if it can answer "yes" to every question. You must also name the file or the check
that proves it is true.

1. Is every work item in the repository? Can a script read its state? Does every acceptance criterion have an ID?
2. Does a test pin every acceptance criterion? Does a check fail if a link is missing in either direction?
3. Does a critic attack every plan before a human approves it? Does the human see the findings and what happened to
   them?
4. Are tests written and failing before the production code is written?
5. Does the agent that writes tests never touch production code? Does the agent that writes code never edit tests?
6. Does a reviewer that cannot edit return a verdict with one feedback item per finding before any commit?
7. Does every commit need explicit permission from a human? Does only the delivery lead commit?
8. Does a hook check every commit message? Does it refuse an agent attribution?
9. Does every delivery save its rounds, estimate, and evidence in the repository? Is the data in a format a script can
   read?
10. Does a retrospective happen after every delivery? Is "no change" recorded as an outcome?
11. Is every harness change tested on the same baseline work before it is used?
12. Is private agent memory turned off? Are agents denied access to every secret file?
13. Does every manual check ask a human for an observation, and never for a plain approval?
14. Is every production deployment a human decision, and every flag change a human decision or an environment's standing
    rule? Do agents only build against flags and never switch one?
15. Does a change get a flag only if users will see it? Is the flag name written in the story or the issue?
