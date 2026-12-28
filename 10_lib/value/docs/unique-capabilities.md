# Unique capabilities

Use value if you want to handle missing data, bad input, and conversions the same way everywhere. It works with the
types already in the JDK.

## Stop stitching libraries together.

You use an `Optional` here, a JSON parser there, a units library, a date mapper, and manual version checks. Each one
fails differently. In value, they all return a value. Every value tells you its state. You only need one dependency, and
it does not bring extra libraries with it.

- [Multi-state Optional](#multi-state-optional) — Seven states instead of just "empty"
- [JSON as data](#json-as-data-without-exceptions) — Read documents without using exceptions
- [JDK types](#convenient-with-the-jdks-own-types) — Works with `LocalDate`, `UUID`, and numbers using one verb
- [Units and money](#units-and-money-in-one-type) — SI and other common units, and all currencies
- [Versions](#versions-that-know-their-grammar) — Supports SemVer, JDK, and JPMS rules
- [Caching](#built-in-caching) — Uses shared instances with no extra code

> - [Trade-offs](#trade-offs) — What to consider before you choose

Also included: [collections](collections.md) of values and [type names](type-names.md) that never load a class. For your
own tests, the separate module [value_test_support](testing.md) adds AssertJ assertions for values. It also adds a
harness that checks if a value survives a round trip through binary and JSON.

## Multi-state Optional

It works like `Optional` chains, but it also knows why there is no result. An `Optional` is only empty, so `or` and
`orElse` treat every cause the same. A value can be null on purpose, never supplied, not yet resolved, removed, an
error, or unsupported. You can match on which one it is, and `recover` replaces only errors and unsupported requests.
Bad input never throws.

- You don't need `null` checks or `try`/`catch` blocks scattered around parsing
- A `switch` over the states shows you if you missed a state

[Transform and recover →](transform-and-recover.md) [Explicit state →](explicit-state.md)

```java
static int port(String raw) {
  // null -> NullValue
  return Value.ofNullable(raw)
      // parse failure -> ErrorValue
      .map(Integer::parseInt)
      // out of range -> undefined()
      .filter(p -> p > 0 && p < 65_536)
      // error -> 8080
      .recover(8080)
      // null or undefined -> 80
      .orElse(80);
}
```

```java
Value<String> none = Value.nullValue();     // null on purpose
Value<String> missing = Value.undefined();  // never supplied
Value<String> later = Value.unresolved();   // not resolved yet
Value<String> gone = Value.tombstone();     // removed
Value<UUID> bad = Value.uuidOf("?");        // an error
Value<Integer> cannot = Value.of(UUID.randomUUID()).convertTo(Integer.class);
// unsupported
```

## JSON as data, without exceptions

Turn strict JSON into a document value and read it. If a member is missing or an index is wrong, it becomes an error
value. This error tells you the exact path and position.

- You don't have to catch exceptions while reading a document
- The API mirrors the upcoming JDK JSON API and uses the same type names

[JSON documents →](json-documents.md)

```java
String text = """
  {"ports": [8080, 8443]}
  """;
Value<JsonValue> root = Value.parseJson(text);
var ports = root.navigate().get("ports");

Value<Integer> second =
    ports.get(1).convertTo(Integer.class);
// Value.of(8443)
var third = ports.get(2).value();
// ErrorValue: $.ports: index 2 is out of
// range for an array of 2 elements
// (line 1, column 11)
```

## Convenient with the JDK's own types

The Java type decides which wrapper to use. One verb converts between types. It is lossless by default. If a conversion
would lose data, it is refused with a reason.

- You don't need adapter or mapper code for `LocalDate`, `UUID`, or numbers
- You will never lose data during a conversion without knowing it

[All built-in types →](built-in-types.md) [Converting values →](converting-values.md)

```java
Value.of("2031-04-01").convertTo(LocalDate.class);
// a LocalDate
Value.of(42).convertTo(Long.class);
// lossless, automatic
Value.of(3.7d).convertTo(Integer.class);
// ErrorValue "3.7 is not a whole number"
```

## Units and money in one type

A number comes with its unit. The unit is physical or monetary and comes from a closed catalogue: the SI units, the
accepted non-SI units, bits and bytes, and every ISO 4217 currency.

- Use one type for distances, weights, and prices
- The text version can be parsed back exactly, including the scale

[Quantities and money →](quantities-and-money.md)

```java
Unit euro =
    Units.currency(Currency.getInstance("EUR"));
Unit euroPerKilo = euro.divide(Units.KILOGRAM);
Value<Quantity> price =
    Value.of(new BigDecimal("4.50"), euroPerKilo);

String text = price.unbox().toString();
// "4.50 EUR/kg"
Value.measurableOf(text).equals(price);  // true
```

## Versions that know their grammar

SemVer, JDK, and JPMS module versions each parse, sort, and compare using their own rules.

- You don't have to write your own version comparison code
- Comparing across dialects is refused, not guessed

[Versions →](versions.md)

```java
Value<Version> have =
  Value.versionOf("1.4.0-rc.1", VersionDialect.SEMVER);
Value<Version> need =
  Value.versionOf("1.0.0", VersionDialect.SEMVER);
Versions.atLeast(have, need);   // Value.of(true)
```

## Built-in caching

Built-in values are stored in a single cache for the whole process, so a repeated small number or short string uses only
one shared instance. The cache policy is a deployment setting, like the heap size.

- You don't need to write cache code at your call sites
- Your code works the same way under every policy: equality is based on the value

[Explicit state: the value cache →](explicit-state.md#the-value-cache)

```shell
# on the JVM command line, not in code
-Dzems.value.cache.mode=aggressive
-Dzems.value.cache.string.max=unbounded
```

## Trade-offs

The design removes surprises, but it adds extra steps in some places. Know these points before you choose.

|                                          |                                                                                                                                                                                                                |                                                                                                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Every value is an object**             | Until Project Valhalla arrives, a value wraps its data. Hot paths with many different values pay for the allocation. The cache only shares small, repeated values.                                             | [JDK directions →](jdk-directions.md)                                                                                                                             |
| **More code than a null check**          | You handle each state explicitly, so you write a switch with several branches instead of a simple one-line null check.                                                                                         | [Explicit state →](explicit-state.md)                                                                                                                             |
| **Collections need their own factories** | `Value.of` refuses a raw `List`, `Set` or `Map`. You must use `listOf` and its related methods, or use `fold`.                                                                                                 | [Collections →](collections.md)                                                                                                                                   |
| **Lossy conversions need a policy**      | For rounding or unit-ambiguous conversions, you must use a `Converter`. You set this up once and reuse it.                                                                                                     | [Converting values →](converting-values.md)                                                                                                                       |
| **Fixed catalogues**                     | Units, currencies, and version dialects are built-in. You cannot add your own. A unit outside the catalogue is refused. Only SemVer, JDK, and JPMS versions are allowed. If one is missing, please suggest it. | [Quantities and money →](quantities-and-money.md) · [Versions →](versions.md) · [Contributing →](https://github.com/mzingg/zems-public/blob/main/CONTRIBUTING.md) |
| **Identity is off limits**               | Compare with `equals` or `isEquivalentTo`, never with `==`. Do not lock on a value or use its identity hash code.                                                                                              | [JDK directions →](jdk-directions.md)                                                                                                                             |
| **One cache policy per JVM**             | You set this using system properties when the program starts. You cannot change it for a single call or module.                                                                                                | [Explicit state: the value cache →](explicit-state.md#the-value-cache)                                                                                            |
| **JDK 25 or newer**                      | There is no build for older JDKs.                                                                                                                                                                              | [Setup and first values →](getting-started.md)                                                                                                                    |

## Ready for the JDK that is coming

These value types are designed to become value classes when Project Valhalla arrives. The JSON engine also mirrors the
upcoming JDK JSON API.

[JDK directions →](jdk-directions.md)

[Setup and first values →](getting-started.md)
