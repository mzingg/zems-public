# Applicability

This process does not fit every kind of work. It pays off when written specifications, tests, and reviews carry the
work. It adds extra work when most of the work depends on human decisions, no matter how much the models cost.

| Use case                                 | Fit     | Description                                                                                                                                             |
| ---------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product development over months          | Best    | A stable team works on a code base that grows over time. The harness and its improvements pay off with every delivery                                   |
| Client delivery with audit needs         | Good    | You can trace requirements, tests, decisions, and commits in the repository. This makes audits, handovers, and staff changes easier                     |
| Well-specified features and integrations | Good    | You can write down the goal and test it. This lets agents finish the work with few human rounds                                                         |
| Prototypes and spikes                    | Partial | Agents are fast here, but the full process is too much work. Use agents with a simpler method, then switch to the full process once you keep the result |
| Small one-off changes                    | Poor    | The specification, plan, and review take more time than the actual change                                                                               |
| Stakeholder alignment and discovery      | Poor    | This work is mostly human talk and decisions, so there is not much for agents to do                                                                     |

In every case, the organisation must allow frontier models and agentic CLI tools on developer machines. For client work,
the client must agree that its code and data may be sent to the model provider.

## Delivery Assumptions

This process also assumes a way of delivering that suits many small changes made by agents:

- **Monorepo:** The solution, its configuration, the harness, and project memory are all in one repository. This lets
  agents see everything at once. One commit can update everything a work item needs.
- **Trunk-based:** Every delivery is committed to the main branch in small steps. There are no long-lived feature
  branches to merge later.
- **Feature-flag driven where users would see it:** Unfinished or unreleased work that users would see is merged behind
  a flag. As a result, committing to the main branch and releasing to users are two separate decisions. Everything else
  is merged as an additive change (see [Feature Flag Management](environments.md#feature-flag-management)).

You can still use the harness if your project does not work this way. However, you will lose some of the speed and
safety the process provides.
