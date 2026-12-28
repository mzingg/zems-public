# Three Loops

The process improves itself through three loops of different lengths. Each loop measures things that the shorter loops
cannot see. Each loop also changes things that the shorter loops may not touch.

| Loop   | Runs                    | Measures                                                                                    | Changes                                                                           |
| ------ | ----------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Inner  | Within one deliver run  | Review rounds and feedback items                                                            | The change itself, until the reviewer is satisfied                                |
| Middle | After every deliver run | Rounds, estimate against actual effort, token use                                           | The harness, through the Harness Gate and checked by the baseline delivery        |
| Outer  | Over the whole project  | The DevOps Research and Assessment (DORA) metrics, the token ledger against the team's cost | How the process is run, for example moving well-specified steps to cheaper models |

Fewer rounds in the inner loop are the sign that the specification and plan got better. The middle loop makes those
improvements happen. The outer loop shows if those improvements are worth it. The Houseclean skill works alongside the
loops. It keeps work items matching the code so that specification and planning start from facts that are still true.

## Loop Requirements

- The inner loop needs the reviewer's verdict to be structured. Each feedback item covers one finding. It must go to the
  agent or person who can act on it. This ensures the next round fixes only that specific finding.
- The middle loop needs every run to save the same measurements in the commit trailers and the token ledger. It also
  needs a fixed baseline delivery to run a proposed change against. Without the baseline, an improvement is only a
  claim.
- The outer loop needs the pipeline and environments to report their events. The ledger must be complete enough to make
  a forecast. This is the only loop that may change the bet of the [Business Case](the-case.md#business-case), such as
  which model a step runs on. These changes must be based on the ledger, never on a feeling about a model.

## Removing Is a Change Too

If a retrospective only adds new rules, the harness grows until the agents stop following it. Suggesting to remove an
instruction, a check, or a step is just as valid as suggesting to add one. Removals are measured the same way as
additions: against the baseline delivery, on time, quality, or cost.
