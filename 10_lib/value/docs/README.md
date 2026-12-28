# ZEMS Value Documentation

ZEMS Value is a Java library of immutable value types. They are built to become value classes when Project Valhalla is
released. Each value holds its own state, such as null or an error, so bad input does not throw an exception where it is
parsed. Instead, the error stays with the data, and you handle it where you use the data.

## Motivation

This section explains why the library is built this way and what changes when the JDK catches up.

- [Unique capabilities](unique-capabilities.md) — Six capabilities, and where the library asks more of you.
- [JDK directions and the position of this library](jdk-directions.md) — Information on Valhalla, declared
  serialisation, and the JDK's JSON API.

## Getting started

- [Setup](setup.md) — The minimum JDK version and the dependency.
- [Getting started](getting-started.md) — How to use your first values and how bad input is handled.

## Guides

There is one guide for each feature. Each guide shows the feature as a use case and ends with the choices you need to
make.

### Model

- [Explicit state](explicit-state.md) — learn about the six state markers, which one to produce, and how to use your own
  types as values.
- [Errors as values](errors-as-values.md) — a refused input becomes an `ErrorValue`. A refused request becomes an
  `UnsupportedValue`.
- [Transform and recover](transform-and-recover.md) — how to chain values like `Optional`, recover from errors, and fold
  out.

### Data types

- [Built-in types](built-in-types.md) — every type the library recognises by name, with an example for each group.
- [Collections](collections.md) — how to build lists, sets, and maps of values in one call.
- [Type names as data](type-names.md) — use a type name that never loads a class.
- [Versions](versions.md) — version strings that understand their own rules.
- [Quantities and money](quantities-and-money.md) — a number that includes its unit, physical or monetary.
- [Enum constants](enum-constants.md) — use an enum constant as a value that has a wire shape without any extra code.

### Conversion and I/O

- [Converting values](converting-values.md) — use one verb to change any value into a target class. It is lossless by
  default.
- [JSON documents](json-documents.md) — use JSON as data. You can read and move through it without exceptions.
- [Marshalling with ValueIo](marshalling.md) — turn records into JSON or binary CBOR and back again.
- [Testing with ValueAssertions](testing.md) — AssertJ assertions to test values, and a harness that checks the round
  trip.

## Companions

- [value_test_support](testing.md) — Test support
