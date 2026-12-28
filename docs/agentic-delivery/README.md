# Self-Reinforcing Agentic Delivery

An essay on how a software delivery process run by coding agents could improve itself. Humans steer, agents deliver, and
deterministic checks verify the facts. Every delivery ends with a retrospective that may change the process for the next
one.

This is a model, not a report. It does not claim that any team uses this exact process or that every building block
exists somewhere. Where an implementation has a choice, the text names it. This essay is written as a pattern. A team
can adopt the core, pick the optional blocks it needs, and check its own harness against this model.

## The Idea in Short

- A team's cost stays the same; model tokens are a small variable cost on top. The process tries to turn as much of that
  fixed cost as possible into finished work using very few and short human interactions.
- Some practices were skipped because they cost human discipline. These include writing tests before code, reviewing a
  plan, and checking every change independently. In this model, these practices become how the process controls itself.
- Everything the project knows is kept in its repository. Requirements, tests, decisions, metrics, and commits all link
  to each other, so every change can be tracked and the process can be measured.
- A retrospective follows every delivery. It changes the process only on evidence. Three loops of different lengths make
  the improvement measurable.

## Reading Order

1. [Business and Craft Case](the-case.md) — why this process is worth building, for the budget and for the craft
2. [Applicability](applicability.md) — where it pays off and where it adds extra work
3. [Tenets and Guardrails](tenets.md) — the design goals and the rules that keep them
4. [Building Blocks](building-blocks.md) — personas, harness, project memory, external state and cockpit
5. [Checks and Gates](checks-and-gates.md) — the deterministic checks, what a gate is and how it is enforced
6. [Environments and Pipeline](environments.md) — developer machines, the pipeline, target environments and feature
   flags
7. [The Life of a Work Item](process.md) — the states, the gates between them and the stages from an idea to a feature
   users see
8. [The Deliver Run](deliver-run.md) — planning, building, checking, reviewing, committing and the retrospective
9. [Three Loops](three-loops.md) — how the process improves itself
10. [Adopting the Model](adopting.md) — which blocks are core, which are optional, what may vary, and a checklist to
    check conformance
