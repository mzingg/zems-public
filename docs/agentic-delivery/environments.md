# Environments and Pipeline

The process runs on the developer's computer. It proves every change again in a pipeline and then deploys it through a
chain of environments. Feature flags separate deploying a change from releasing it to users.

## Local Development Environment

The agentic process runs on the developer's computer ("CLI first"), so the computer is part of the process. Every
engineer and the CI use the same setup.

```mermaid
flowchart TB
  repo[("Repository")] -->|pinned toolchain, agent tool<br>settings, git hooks| machine
  vault[Password manager] -->|secrets, through a script<br>the Engineer runs on purpose| machine
  machine["Local development<br>environment"]
  machine -->|runs| harness[Harness]
  machine -->|runs on every commit| gate[Commit Gate]
  machine -->|scratch worktrees for| tests[Harness tests<br>and experiments]
  machine -.-|built alike| ci[CI server]
  style machine stroke-width:3px
```

| Name                   | Role                                                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reproducible Toolchain | Every tool is pinned to an exact version and installed from the repository (for example a Nix flake or version files). This makes the machine and CI builds the same.                         |
| Agent Tool Settings    | Settings for each agentic CLI tool stored in the repository. These control permissions, block reading secret files, and turn off agent memory and attribution.                                |
| Git Hooks              | The hooks that the setup switches on. They run the Commit Gate locally on every commit.                                                                                                       |
| Secrets Provisioning   | A script that the engineer runs on purpose to get every secret that the engineer and the agents need from a password manager. It puts these secrets into environment variables with a prefix. |
| Scratch Worktrees      | Separate working areas that Git ignores. These are used for harness tests and experiments so they never touch the engineer's working tree.                                                    |

## Delivery Pipeline

The pipeline is a complete system for Continuous Integration and Continuous Delivery (CI/CD). It moves code from a
commit all the way to production. It runs the [deterministic checks](checks-and-gates.md#deterministic-checks) again on
a fresh machine. The events from this pipeline are the source of the DevOps Research and Assessment (DORA) metrics that
the [Business Case](the-case.md#business-case) is measured with.

```mermaid
flowchart TB
  engineer([Engineer]) -->|pushes the main branch| pipeline
  memory[("Project memory")] -->|source and<br>infrastructure as code| pipeline
  owners([Product Owner,<br>Release Engineer]) -->|approve the production<br>deployment| pipeline
  pipeline["Delivery pipeline"]
  pipeline -->|runs again| checks[Deterministic checks]
  pipeline -->|one signed artefact<br>with its SBOM| envs[Target environments]
  pipeline -->|deployment tags| memory
  pipeline -->|events| cockpit[Project cockpit]
  style pipeline stroke-width:3px
```

| Name                   | Role                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| CI Server              | Runs the full build, all tests, and the Integration Gate on a clean machine every time code is pushed to the main branch |
| Artefact Registry      | Stores versioned and signed artefacts along with their Software Bill of Materials (SBOM) and provenance                  |
| Infrastructure as Code | Defines every environment in the repository so the pipeline can build or change them                                     |
| Delivery Events        | Provides deployment events and results through an API. The cockpit uses this data to calculate DORA metrics              |

## Delivery Target Environments

In trunk-based delivery, every push to the main branch is built once and deployed. Preview and Integration use the same
deployment. They only differ in their flag settings. Staging holds the release candidate. The Release Engineer controls
the flags in Staging to check what will go to users. Every environment offers its failure and restore events through an
API, for the delivery event log. Live monitoring is not part of this model.

```mermaid
flowchart TB
  pipeline[Delivery pipeline] -->|every push| preview & integration
  pipeline -->|promotion| staging
  pipeline -->|deployment approval| production
  flags[Flag service] -.->|flag set per environment| envs
  subgraph envs[Target environments]
    preview["Preview<br>every new flag on"]
    integration["Integration<br>flags as in production"]
    staging["Staging<br>flags set by the<br>Release Engineer"]
    production["Production<br>flags set by the<br>Product Owner"]
  end
  integration -->|end-to-end tests,<br>benchmarks| checks[Deterministic checks]
  staging -->|verified by| re([Release Engineer])
  production -->|serves| users([Users])
  envs -->|failure and restore events| cockpit[Project cockpit]
  style envs stroke-width:3px
```

| Environment | Purpose                                                                   | Deployed                             | Flag set                           | Data                          |
| ----------- | ------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------- | ----------------------------- |
| Preview     | Shows what is coming: the latest change with every new flag turned on     | On every push                        | Cutting edge                       | Synthetic                     |
| Integration | Proves that the latest change does not break what users see now           | On every push                        | Same as production                 | Synthetic                     |
| Staging     | Lets the Release Engineer check the release candidate before users see it | When a release candidate is promoted | Controlled by the Release Engineer | Anonymised or production-like |
| Production  | Serves the users                                                          | When a human approves the deployment | Switched by the Product Owner      | Real                          |

A release candidate is the artefact of a main-branch commit that the Release Engineer picks for the next production
deployment. This choice promotes it to Staging.

## Feature Flag Management

With feature flags, you can put a user-facing change in the main branch before it is released. This keeps committing and
releasing as two separate decisions. Use flags sparingly. Only use a flag if users would see the change and someone must
be able to switch it. Everything else ships as an additive change or behind a versioned API. This is because every flag
is a code path that must be tested twice and removed later. The story or the issue names the flag. Agents build the code
paths behind the flag, but they never switch a flag, in any environment. A human must change a flag, or an environment's
standing rule must do it (like Preview, where every new flag is on).

```mermaid
flowchart TB
  po([Product Owner]) -->|switches a flag in production,<br>first for a share of users| service
  re([Release Engineer]) -->|governs the Staging flag set,<br>switches a faulty feature off| service
  item[Story or issue] -->|names the flag| agents[Agents]
  agents -.->|build the code paths behind it,<br>never switch it| client[Flag client<br>in the solution]
  service["Flag service<br>states per environment,<br>group or share of users"]
  service -->|which path to take| client
  service -->|who, when, why| log[Flag audit log]
  repo[("Repository")] -.-|holds only<br>the flag names| client
  style service stroke-width:3px
```

| Name           | Role                                                                                                                                                  |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Flag Service   | Stores the flag states outside the repository. It changes them while the app is running based on the environment, user group, or percentage of users. |
| Flag Client    | The part of the code that asks the Flag Service which path to take. The code repository only stores the flag names.                                   |
| Flag Audit Log | Keeps a record of who changed a flag, when they did it, and why.                                                                                      |
