# Business and Craft Case

## Business Case

The biggest cost in delivery is the team. People cost the same amount every month, no matter how their hours are spent.
In contrast, model tokens are a small variable cost on top. Think about how many autonomous development iterations you
can buy for what one senior engineer costs per day.

The goal of this process is to get as much delivered output as possible out of the team's fixed cost. Every human
interaction should be short and impactful. The delivery should match the specification in the first iteration.

The business bet is this: deliberately using the most capable models, like Fable, will be more cost-effective than
having more iterations of lower quality with cheaper or local models. We also use these same models to self-improve,
capture the vision of the project stakeholders, and improve the harness over time. Costs are optimised only once quality
and effectiveness hold, never before. For example, well-specified steps might then move to cheaper models.

```mermaid
flowchart TB
  subgraph cheap[Cheaper or local model]
    b1[Specification] --> b2["Iteration: fewer tokens"] --> b3(["Human review: minutes"])
    b3 -->|not yet| b4["Iteration: fewer tokens"] --> b5(["Human review: minutes"])
    b5 -->|not yet| b6["Iteration: fewer tokens"] --> b7(["Human review: minutes"]) --> b8[Matches the specification]
  end
  subgraph capable[Most capable model]
    a1[Specification] --> a2["Iteration: more tokens"] --> a3(["Human review: minutes"]) --> a4[Matches the specification]
  end
```

Since a team's cost stays the same, the success of the process (and proof that the bet is won) can only be measured
using established metrics. One example is the DevOps Research and Assessment (DORA) metrics (deployment frequency, lead
time for changes, change failure rate, and time to restore service). They are measured before and after the process is
introduced and tracked over the whole life of a project.

The risks are rising frontier model prices and vendor lock-in. To mitigate this, we design the harness to work with many
different CLI agentic tools, so we have no vendor lock-in on the tooling level (where it hurts the most). This design
also makes a switch to different model providers possible.

```mermaid
flowchart TB
  subgraph fixed[Stays as it is]
    process["The process: skills, agents and instructions,<br>written in tool-neutral terms"]
  end
  subgraph tools[Swappable: the agentic CLI tool]
    map["Tool map: one column per tool"] --> t3[Tool C] & t2[Tool B] & t1[Tool A]
  end
  subgraph providers[Swappable: the model provider]
    p1[Provider X]
    p2[Provider Y]
  end
  process --> map
  tools --> providers
```

## Craft Case

We find that agentic delivery gives us the opportunity to 'do it right'. In the past, many practices were skipped or
compromised on (Test-Driven Development anybody?) because they cost human discipline and time. Now, they can be
automated and form naturally with the support of the agentic process.

An agentic process makes these practices convenient. The process treats them as a central part of the work and enforces
them. Agents also need them more than humans do. Tests and deterministic checks stop output that looks right but is
wrong from getting through. As a result, best practices are no longer optional quality work but how the process controls
itself. For example:

- Tests pin the acceptance criteria and are written before the code.
- A plan is reviewed before any code is written.
- Every change gets an independent review.
- Documentation, decisions, and commit messages are kept in one agreed form.

```mermaid
flowchart LR
  subgraph practice[The practice]
    p1["Acceptance criteria pinned by tests,<br>written before the code"]
    p2["A plan reviewed before<br>any code is written"]
    p3["An independent review<br>of every change"]
    p4["Documentation, decisions and commit<br>messages kept in one agreed form"]
  end
  subgraph enforcer[What makes it unavoidable]
    e1["Test Agent, red first;<br>acceptance coverage check"]
    e2["Plan Critic Agent;<br>Plan Gate"]
    e3["Reviewer Agent, reads only;<br>Commit Gate"]
    e4["Work item linter, schema validation,<br>commit message check"]
  end
  p1 --> e1
  p2 --> e2
  p3 --> e3
  p4 --> e4
```

Requirements, tests, decisions, and commits all stay in the repository. They all link to each other, so you can trace
every change from the original requirement to the final commit. This makes work easy to audit, makes it easier to hand
over tasks, and means the team depends less on single persons.

To measure technical success, the DORA metrics (see above) are suited as well. They also prove the technical maturity of
the team and its deliverables.

There are risks. Agents can write more code than humans can review in a meaningful way. It might be tempting to approve
code without reading it, but this causes the team to lose knowledge. To mitigate this, work is cut into small items,
deterministic scripts check facts, and human verification steps are designed so that just accepting is hard. Examples
are control questions that check the change was read, and inverse questions where the accepting answer stops the
process. Other examples are tasks that ask for specific feedback instead of a plain approval.

```mermaid
flowchart TB
  output["Agent output: more code than<br>a human can read in full"] --> small["Cut into small work items"]
  small --> checks["Deterministic checks take the mechanical part:<br>format, types, tests, coverage, agreed forms"]
  checks -->|what remains to read| human(["Human verification"])
  human --> q1["Control questions that<br>show the change was read"]
  human --> q2["Inverse questions where the<br>accepting answer stops the process"]
  human --> q3["Tasks that ask for specific<br>feedback, not a plain approval"]
  q1 & q2 & q3 --> accepted["Accepted, with the<br>team's knowledge kept"]
```
