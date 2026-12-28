# Tenets and Guardrails

Six tenets set the direction. Each tenet has guardrails that keep an implementation on it. These guardrails are the
rules used in a [conformance check](adopting.md#conformance-checklist).

## Humans steer, agents deliver

- Humans specify the work with help from an LLM; the LLM orchestrates the delivery.
- The LLM makes decisions when there is a precedent and high confidence; humans decide when there is no precedent or
  confidence is low.
- Humans must actively check the work, not just click approve (see [Craft Case](the-case.md#craft-case)).
- Escalations go to the human, never around the loop. If a requirement or plan changes, it goes back through
  specification.
- Agents only work inside the repository. Humans must handle anything in outside systems, publishing to production, and
  pushing code. Humans must give explicit permission for every commit.
- Every production deployment is a human decision. Every flag change is a human decision or an environment's standing
  rule. Agents build against the flag that a story or issue names and never switch one, in any environment.

## Quality and security by design

- Best practices are primary building blocks of the process. Do not compromise on quality, for the delivery or for the
  process.
- Plan before you code: Every delivery starts with a written plan. A critic agent attacks it, and a human must approve
  it before any coding begins.
- Build once: Create one artefact for every change. Promote that same artefact through every environment. If a feature
  is broken, turn it off with its flag. If there is no flag, fix the error forward with a new delivery. Only roll back a
  deployment, with one documented step, if there is a catastrophic failure.
- Use flags sparingly: Only use a flag if users would see the change and someone must be able to switch it. The story or
  the issue names the flag. Tests must run with the flag both on and off. Once a feature is fully released, create a
  follow-up work item to remove the flag. Everything else ships without a flag, as an additive change or behind a
  versioned API.
- Secure by design: Do not give agents read access to secret files. Never commit secrets. Turn on developer tools
  explicitly and state what they expose in the environment.

## Focused agents with least rights

- Use subagents to keep the context small. They let each step run on the model it needs and reduce hallucination and
  bias.
- Separate duties: Each agent has one job and only the permissions it needs. The test writer cannot touch production
  code. The coder cannot edit tests. Critics and reviewers can only read. Only the delivery lead can commit code.
- Use pointers, not prose: The delivery lead gives agents file paths and specific feedback. It never gives its own
  summary of the requirement. The files are the source; the delivery lead is a middleman that loses details.

## Verify by facts, improve on evidence

- Never use an LLM to check if a fact is true. Always write a deterministic script to verify facts.
- Get better over time (higher quality, fewer rounds, more cost-effective, more autonomy): A retrospective follows every
  delivery. Only change the process if there is evidence of an impact on time, quality, or cost. "No change" is a valid
  outcome.
- Test every process change against a fixed baseline delivery. This way, improvements are measured on the same work and
  not just claimed.
- Compare every delivery to the estimate it started from. If the estimate was wrong, this is a finding for the
  retrospective. Do not change the estimate.

## Git is the single source of truth

- Use Git for the solution and for the process metrics (number of rounds, token cost, and decisions).
- Keep requirements in files. Link every acceptance criterion to a test. Check these links both ways.
- Use a checked format for commit messages with machine-readable trailers. This makes the git log the project's logbook.
- Do not use private agent memory. Save durable knowledge in the repository, where every collaborator sees it.

## Portable across tools

- Use the CLI first: Run the process on the developer's machine. This is easier to provide and leaves the door open for
  local models.
- Build for multiple tools: The harness is written for more than one agentic CLI tool. Skills and agents name operations
  in tool-neutral terms, and one tool map, with a column per tool, translates them.
- If a tool cannot do what the reference tool does, name the gap. Never weaken the reference path to match.
