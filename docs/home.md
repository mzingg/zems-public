**Zero-dependency Extensible Module Suite**

# Small, focused Java libraries with no third-party runtime dependencies.

These libraries grew out of years of exploration and technical curiosity in personal projects. Advances in
[Agentic Delivery](#essays) made it possible to publish them professionally.

## Key facts

### AI authorship

Written with coding agents, under human control.

Every change to the library is specified in its own issue. A human approves the plan. Agents write the tests and the
code. Then, a reviewer agent checks both against the plan.

A human approves every commit. If a commit touches Java or frontend code, the tests and static checks run first. If a
check fails, the change is stopped, no matter who wrote it.

[Read how the delivery works](#essays)

### Use by coding agents

Every page is also plain markdown.

You can get the raw markdown for any page by adding `.md` to its address. The `llms.txt` file lists all pages.

The guides are written so that an agent with only the public documents can use a library without asking. The javadoc
stays in HTML.

[Open llms.txt](https://zems.dev/llms.txt)

### Support

Support is on GitHub, without a guaranteed response time.

To report a bug or ask a question, open an issue in the
[public GitHub repository](https://github.com/mzingg/zems-public). A short example that shows the problem helps a lot.
There is no paid support and no fixed time for an answer or a fix.

These libraries have no third-party runtime dependencies, so nothing upstream can break them. The licence also allows
forks of the code.

[Read Contributing](https://github.com/mzingg/zems-public/blob/main/CONTRIBUTING.md)

### Commercial use

Allowed under the Apache License 2.0.

You can use, change, and redistribute these libraries, also for business. You must keep the licence and the notices. You
must also mark any files you changed.

The licence includes a patent grant from the contributors. There is no warranty.

[Read the licence](https://www.apache.org/licenses/LICENSE-2.0)

## Libraries

## Essays

- 2026-11-09 — [Self-Reinforcing Agentic Delivery](agentic-delivery/README.md)
