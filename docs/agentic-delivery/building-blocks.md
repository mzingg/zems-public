# Building Blocks

The model is built from a small number of blocks. Personas are the people. The harness is the reusable machinery. The
project memory, external state, and cockpit store and show what the project knows. Checks, gates, and environments have
their own pages.

These blocks work together along two paths that meet in the repository. On a developer's computer, the Engineer steers
the harness. The harness works inside the repository. Nothing lands unless it passes the checks. The retrospective
points back at the harness itself:

```mermaid
flowchart TB
  engineer([Engineer]) -->|specifies, approves plans,<br>permits every commit| harness
  harness["Harness: skills, agents,<br>instructions, tool map"] -->|every commit| checks["Deterministic checks<br>at the local gates"]
  checks -->|green: the commit lands| memory[("Project memory:<br>the repository")]
  memory -->|work items, context| harness
  harness -->|after every delivery| retro[Retrospective]
  retro -.->|improves, through<br>the Harness Gate| harness
```

From the repository, the pipeline sends every pushed commit to the environments. The people in charge of production
approve every deployment. They release features using flags. The cockpit shows the repository and delivery events to the
stakeholders:

```mermaid
flowchart TB
  engineer([Engineer]) -->|pushes the main branch| pipeline["Delivery pipeline:<br>the gates run again"]
  owners([Product Owner,<br>Release Engineer]) -->|approve the deployment| pipeline
  pipeline -->|one artefact| envs[Target environments]
  pipeline -->|deployment tags| memory[("Project memory:<br>the repository")]
  envs -->|which path?| flags[Flag service]
  owners -->|switch flags| flags
  memory -->|main branch| cockpit[Project cockpit]
  pipeline & envs -->|events| cockpit
  cockpit -->|sync| external["External state:<br>tracker, wiki, reports"]
  external -.->|changes reported,<br>brought back by a person| memory
```

| Name                                                                           | Role                                                                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| [Personas](#personas)                                                          | The people who specify, decide, deliver, and measure the work                                                     |
| [Harness](#harness)                                                            | The reusable machinery that runs the delivery; adapted from project to project                                    |
| [Project Memory](#project-memory)                                              | Everything the project knows and decides, kept in the repository                                                  |
| [Project External State](#project-external-state)                              | Where the project talks to stakeholders using the tools they use                                                  |
| [Project Cockpit](#project-cockpit)                                            | Shows KPIs and keeps the external state in line with the project memory                                           |
| [Deterministic Checks](checks-and-gates.md#deterministic-checks)               | Tests, linters, and commit hooks that check facts instead of using an LLM                                         |
| [Gates](checks-and-gates.md#gates)                                             | The transitions between process stages. Each one has checks and sometimes a human decision                        |
| [Local Development Environment](environments.md#local-development-environment) | The developer's computer where the agentic process runs; set up the same for everyone                             |
| [Delivery Pipeline](environments.md#delivery-pipeline)                         | The full CI/CD path from a commit to production. Gates run again, and a human must approve production deployments |
| [Delivery Target Environments](environments.md#delivery-target-environments)   | Where the pipeline deploys to and what each environment is for                                                    |
| [Feature Flag Management](environments.md#feature-flag-management)             | Keeps merging code separate from releasing it. It controls who sees what in each environment                      |

## Personas

Personas are roles, not job titles. One person can have many roles.

```mermaid
flowchart TB
  harness[Harness] -->|questions, plans,<br>commit requests| engineer
  cockpit[Project cockpit] -->|KPIs and cost| pm
  staging[Staging] -->|release candidate| re
  subgraph personas[Personas]
    engineer([Engineer])
    po([Product Owner])
    re([Release Engineer])
    pm([Project Manager])
  end
  engineer -->|decisions, permissions,<br>every push| harness
  po -->|accepts| items[Work items]
  re -->|approve the deployment,<br>with the Product Owner| pipeline[Delivery pipeline]
  po -->|flags in production| flags[Flag service]
  re -->|Staging flag set,<br>faulty feature off| flags
  style personas stroke-width:3px
```

| Name             | Role                                                                                                                                                                                                                                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engineer         | Runs the agentic process on their computer. Uses an LLM to define work. Decides where precedent or confidence is missing. Approves plans. Does every step outside the repository. Gives permission for every commit.                                                                                                        |
| Product Owner    | Owns the requirements and the stakeholders' vision. Settles open questions about what to build. Together with the Release Engineer, accepts the release candidate on Staging and approves its deployment to production. Decides when to release a tested and verified feature to users by switching its flag in production. |
| Project Manager  | Tracks KPIs and costs. Compares the DevOps Research and Assessment (DORA) metrics with the team's cost. Uses the token ledger to forecast costs. Reports both to management.                                                                                                                                                |
| Release Engineer | Governs the Staging flag set. Checks the release candidate on Staging. Works with the Product Owner to approve the production deployment. Turns off broken features using flags. Leads a rollback only if a deployment fails catastrophically. This role rotates among the engineers, so it never turns into a gatekeeper.  |

## Harness

The harness is the part of the process that does not belong to one project. When you move to a new project, you adapt
the harness instead of building a new one. You reuse the same pattern, and each project's harness is one implementation
of that pattern (see [Adopting the Model](adopting.md)).

First, you build a harness for one reference tool. In practice, this also helps different tools work together. Several
agentic CLI tools read the same context files, skills, and agent definitions, so one harness can work for all of them.
The reference tool stays the reference. If another tool cannot do something, you name that gap in the tool map. You
never weaken the reference path to match. There is a risk: the shared formats belong to one vendor and are not an agreed
standard. If the reference tool changes, or another tool drops its support, the shared harness would break. The baseline
delivery in every supported tool shows such a break early. Portability across model providers is a separate claim. You
only prove it when the harness runs on a second provider's models, not by running several tools on one provider.

```mermaid
flowchart TB
  engineer([Engineer]) -->|specifies, approves plans,<br>permits every commit| harness
  tool[Agentic CLI tool] -->|runs skills and agents,<br>through the tool map| harness
  memory[("Project memory")] -->|work items, context| harness
  harness["Harness<br>agents, skills, instructions,<br>tool map, baseline delivery"]
  harness -->|every commit| checks[Deterministic checks]
  checks -->|green| memory
  harness -->|after every delivery| retro[Retrospective]
  retro -.->|improves, through<br>the Harness Gate| harness
  style harness stroke-width:3px
```

| Name                  | Role                                                                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Agents](#agents)     | Agents that plan, build, check, and improve work. Each has one role.                                                                                              |
| [Skills](#skills)     | Written guides for every step of the work. They do not depend on specific tools.                                                                                  |
| Instructions          | The instruction files that form the harness: process rules, security by design, and quality guardrails.                                                           |
| [Tool Map](#tool-map) | Says for each supported CLI tool what to call for each operation, and which model and effort each agent runs on. It also names the gaps where a tool falls short. |
| Baseline Delivery     | A fixed sample issue delivered from start to finish in every supported tool. This checks every harness change on the same work.                                   |

Inside the harness, the skills build on the Issue Tracker skill and start the agents. The instructions and the tool map
reach every part. The baseline delivery tests the whole chain:

```mermaid
flowchart TB
  instructions["Instructions<br>process rules, security, quality"] -.->|loaded by every<br>session and agent| skills
  map["Tool map<br>operation per tool,<br>model and effort per agent"] -.->|translates the operations,<br>pins each agent's model and effort| skills
  baseline["Baseline delivery<br>the sample issue, in every tool"] -.->|runs, at the Harness Gate| deliver
  subgraph skills[Skills, followed by the Delivery Lead Agent]
    tracker[Issue Tracker]
    triage[Triage Backlog] --> tracker
    specify[Specify Issue] --> tracker
    houseclean[Houseclean] --> tracker
    deliver[Deliver Issue] --> tracker
    deliver -->|plans first| plan[Plan Issue]
  end
  subgraph agents[Agents, started by the skills]
    critic[Plan Critic]
    proxy[Decision Proxy]
    test[Test] --> code[Code] --> reviewer[Reviewer]
    reviewer -->|feedback| test & code
    retro[Retrospective]
  end
  plan -->|attacks the draft| critic
  deliver -->|asked first| proxy
  deliver -->|rounds| test
  deliver -->|after the commit| retro
```

### Agents

| Name                 | Role                                                                                                                                                                                                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Delivery Lead Agent  | Runs the main session from specification to commit. It starts and resumes the other agents with pointers, not prose. It passes verdicts and questions to the human. It is the only agent that commits.                                                                                                   |
| Decision Proxy Agent | Optional: Makes decisions for the human if there is a precedent and high confidence. It records every decision, with the precedent it rests on, in the project memory, as part of the commit, like the token ledger. This lets the human check and overturn decisions. It escalates all other decisions. |
| Plan Critic Agent    | Attacks a draft plan against the code and the rules before the human approves it. It only reads.                                                                                                                                                                                                         |
| Test Agent           | Writes tests based on the plan's acceptance criteria before the code is written. It never touches production code.                                                                                                                                                                                       |
| Code Agent           | Writes the production code until the tests pass. It never changes the tests.                                                                                                                                                                                                                             |
| Reviewer Agent       | Runs the tests. It checks the test and code changes against the plan, requirements, and rules. It gives a verdict with feedback for each agent and gets the commit ready. It never changes the code.                                                                                                     |
| Retrospective Agent  | Measures the run after every delivery. It only suggests process changes with evidence of their impact. It only applies changes that the human approves.                                                                                                                                                  |
| Research Agent       | Scans the code base read-only. It only returns its conclusion. This keeps the delivery lead's context small.                                                                                                                                                                                             |

### Skills

These skills follow the life of a work item, from a jotted idea to a delivered change.

| Name           | Role                                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Issue Tracker  | Creates, jots, splits, moves, and lints work items in the repository. It is the base for all other skills.                                     |
| Triage Backlog | Gives every parked idea a verdict (remove, leave, or specify). It checks the verdict against the code and recommends the idea to specify next. |
| Specify Issue  | Talks to the human to turn an idea into one or more work items. Each one gets testable acceptance criteria.                                    |
| Plan Issue     | Turns a work item into a plan based on the code. The Plan Critic Agent attacks the plan, and then a human approves it.                         |
| Deliver Issue  | Runs the delivery from the approved plan. It goes through test, code, and review rounds to the commit and the retrospective.                   |
| Houseclean     | Goes through open and delivered work items. It looks for stale claims, dead references, and weak acceptance criteria.                          |

### Tool Map

Skills name operations, never tool calls. The tool map translates these operations for each supported tool and names the
gaps. The operations are the interface a tool must offer. The list below is the part of the map that can be generalised:

| Operation                                  | What the map says per tool                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Ask a structured question                  | The tool's question call or form; every permission gate goes through it                                      |
| Enter and leave plan mode                  | The tool's plan mode; if a tool cannot enter it itself, the agent asks a human to switch                     |
| Approve a plan                             | The tool's plan approval dialogue                                                                            |
| Start an agent                             | The call that starts a subagent with its name, model, and effort; the ID it returns is saved to resume later |
| Resume an agent                            | The call that sends a message to a saved ID, keeping the agent's context                                     |
| Deliver an agent's report                  | How a subagent's result reaches the lead: a message or its final response                                    |
| Know that a round ended                    | The notification the tool sends, and how to wait for a late report                                           |
| Pause the pipeline                         | How to stop a running agent                                                                                  |
| Sweep the code base read-only              | The tool's read-only exploration agent                                                                       |
| Run a long shell command in the background | The tool's background shell                                                                                  |
| Reach a folder outside the repository      | How the plan folder is made readable, if the plan lives outside the repository                               |
| Repository permission rules                | Where allowed calls and blocked reads of secret files are set, or that the tool has no such setting          |
| Agent memory off                           | The setting, or the step each person does once because the repository cannot set it                          |
| Agent attribution off                      | The setting, or the commit hook that refuses an attribution trailer                                          |
| Session token use                          | Where the tool logs its token use, which the token ledger reads                                              |

The map also pins the model and the effort for each agent per tool. This is because a model identifier written for one
tool is rejected by another. The agent definitions themselves do not include this information.

## Project Memory

The project memory is the repository itself. It is versioned, shared, and visible to everyone working on it. It replaces
the private, per-user memory of the agents, which stays turned off. The only exception is runtime state, like feature
flag states. That lives in its own service and keeps its own audit log.

```mermaid
flowchart TB
  harness[Harness] -->|commits: work items,<br>tests, code, ledger| memory
  pipeline[Delivery pipeline] -->|deployment tags| memory
  person([A person]) -.->|stakeholder changes,<br>brought back by hand| memory
  memory[("Project memory:<br>the repository")]
  memory -->|work items, context,<br>precedents| harness
  memory -->|main branch to build| pipeline
  memory -->|read on the main branch| cockpit[Project cockpit]
  style memory stroke-width:3px
```

| Name               | Role                                                                                                                                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Work Items         | Requirements saved as files. There is one file per issue. The folder shows the state. Each acceptance criterion links to a test.                                                                                                                     |
| Project Context    | The vision, the decisions made so far, and instructions for the project and team (like language rules). The agents load this in every session.                                                                                                       |
| Metrics            | The token ledger, the decisions made by the Decision Proxy Agent, and, where needed, the delivery event log. It also includes machine-readable commit trailers: rounds, estimates, and token use for every delivery. This is the base for forecasts. |
| Deployment History | Git tags that the pipeline sets for every deployment. It shows which version reached which environment, when, and who approved it. It links every delivered work item to the deployments that include it.                                            |

Inside the memory, the parts link to each other. This is what makes it possible to trace a change from the requirement
to the deployment that carries it:

```mermaid
flowchart TB
  subgraph context[Project context]
    vision[Vision]
    decisions[Decisions settled so far]
    instructions[Project and team instructions]
  end
  subgraph items[Work items]
    story[Story] -->|lists| issue["Issue<br>state, effort, criteria IDs"]
  end
  tests[Tests] <-->|criterion ID pins a test,<br>checked both ways| issue
  subgraph metrics[Metrics]
    commit["Delivery commit trailers<br>item moved, estimate,<br>rounds, evidence"]
    retro["Retro commit<br>ledger entry, precedents"]
    events[Delivery event log]
  end
  tags["Deployment history<br>one tag per deployment"]
  issue -->|moved to delivered,<br>estimate checked| commit
  commit -->|measured by| retro
  decisions -.->|cited as precedent| retro
  commit -->|carried by| tags
  tags -.->|every delivered item knows<br>the deployments that carry it| issue
  tags -.-|same deployments, plus<br>failures and restores| events
```

## Project External State

The external state is where the communication with stakeholders happens, in the tools they already use. It mirrors the
project memory outwards. The repository stays the source.

```mermaid
flowchart TB
  cockpit[Project cockpit] -->|syncs work items,<br>docs, reports| external
  external["Project external state<br>tracker, wiki, reports"]
  external -->|read, comment, prioritise| stakeholders([Stakeholders])
  stakeholders -.->|change something there| external
  external -.->|the change is reported| person([A person])
  person -.->|brings it into the repository| memory[("Project memory")]
  style external stroke-width:3px
```

| Name                  | Role                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| Issue Tracking System | How stakeholders see the work items, their state, and their priority (for example Jira)                  |
| Documentation Wiki    | The documents that stakeholders read and comment on (for example Confluence)                             |
| Release Notes         | A list of changes for users in each release. These are written for people who do not read the repository |
| Vulnerability Reports | The known vulnerabilities of the solution and how they are handled                                       |
| Open Source Reports   | A list of the open source parts used in the solution and their licences                                  |

## Project Cockpit

The cockpit is an application for everyone involved. It runs on a developer machine or is hosted behind access control.
It reads the project memory from the main branch, so it always shows the current project status. It also keeps the
external state in line with the memory. The cockpit only writes data outward. If a stakeholder changes something in an
external tool, the cockpit reports it, so that a person can bring it back into the repository. The cockpit never writes
it back itself. This keeps the repository as the source.

The cockpit calculates DORA metrics. To do this, the [delivery pipeline](environments.md#delivery-pipeline) and the
[target environments](environments.md#delivery-target-environments) must both offer an API for their events:
deployments, failed changes, and restored services. If these tools do not keep their events long enough for the metrics,
the events go into a delivery event log in the project memory. Either the cockpit writes these events, or an engineer
runs a script to fetch them and commit them (like the token ledger). If the cockpit writes them, this is the one place
where it writes to the memory. The script keeps the cockpit read-only.

```mermaid
flowchart TB
  memory[("Project memory")] -->|read on the main branch| cockpit
  pipeline[Delivery pipeline] & envs[Target environments] -->|deployment, failure<br>and restore events| cockpit
  cockpit["Project cockpit<br>KPI views, tracker view, sync"]
  cockpit -->|DORA metrics, cost reports,<br>token forecasts| readers([Project Manager,<br>Product Owner])
  cockpit -->|sync outward| external[Project external state]
  cockpit -.->|delivery event log, where<br>the tools forget their events| memory
  style cockpit stroke-width:3px
```

| Name         | Role                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| KPI Views    | Reports on costs, token forecasts, and delivery metrics. The data comes from the project memory and from the delivery events. |
| Tracker View | Shows work items and their status as stored in the repository.                                                                |
| Sync         | Sends the project memory to the external state and reports what stakeholders changed there.                                   |
