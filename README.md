# ZEMS

**Zero-dependency Extensible Module Suite**: small, focused Java libraries with no third-party runtime dependencies,
built for the current JDK and released on Maven Central.

| Library                         | What it does                                                                                                                                                                                                                                                                                                       | Documentation                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [value](10_lib/value/README.md) | Immutable value types for Java. They are built to become value classes when Project Valhalla is released. Each value holds its own state, such as null or an error, so bad input does not throw an exception where it is parsed. Instead, the error stays with the data, and you handle it where you use the data. | [value documentation](10_lib/value/docs/README.md) |

- [Setup](docs/setup.md) — the JDK floor and the coordinates of each library.
- [Contributing](https://github.com/mzingg/zems-public/blob/main/CONTRIBUTING.md) — how to contribute, the licence, and
  forking.
- [Self-Reinforcing Agentic Delivery](docs/agentic-delivery/README.md) — an essay on how a delivery process run by
  coding agents could improve itself.
