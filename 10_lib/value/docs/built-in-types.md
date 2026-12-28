# Built-in types

These are all the types the library recognises by name. When you use `Value.of`, the library looks at the Java type to
pick the right value type. You do not need to name the value type when you create a value. You only name it when you
match on it in a `switch`.

In the tables, "Parse text with" shows the call that turns text into a value. If the text does not fit, it becomes an
`ErrorValue`. "Text form" shows an example of what `convertTo(String.class)` returns.

## Text, truth and numbers

| Java type    | Value type        | Parse text with              | Text form       |
| ------------ | ----------------- | ---------------------------- | --------------- |
| `String`     | `StringValue`     | `Value.of`                   | `Ada`           |
| `Boolean`    | `BooleanValue`    | `convertTo(Boolean.class)`   | `true`          |
| `Character`  | `CharacterValue`  | `convertTo(Character.class)` | `x`             |
| `Byte`       | `ByteValue`       | `convertTo(Byte.class)`      | `7`             |
| `Short`      | `ShortValue`      | `convertTo(Short.class)`     | `300`           |
| `Integer`    | `IntegerValue`    | `convertTo(Integer.class)`   | `42`            |
| `Long`       | `LongValue`       | `convertTo(Long.class)`      | `5000000000`    |
| `Float`      | `FloatValue`      | `convertTo(Float.class)`     | `1.5`           |
| `Double`     | `DoubleValue`     | `convertTo(Double.class)`    | `2.5`           |
| `BigInteger` | `BigIntegerValue` | `Value.bigIntegerOf`         | `1267650600228` |
| `BigDecimal` | `BigDecimalValue` | `Value.bigDecimalOf`         | `19.90`         |

Primitives work too. For example, `Value.of(42)` is an `IntegerValue`.

<details>
<summary>Example: text and numbers</summary>

```java
Value<Integer> count = Value.of(42);
Value<BigDecimal> amount = Value.bigDecimalOf("19.90");

amount.convertTo(String.class);                       // Value.of("19.90")
count.convertTo(Long.class);                          // Value.of(42L)
Value.of("true").convertTo(Boolean.class);            // Value.of(true)
Value.of("4x2").convertTo(Integer.class).isError();   // true
```

</details>

## Date and time

| Java type        | Value type            | Parse text with          | Text form                                  |
| ---------------- | --------------------- | ------------------------ | ------------------------------------------ |
| `Instant`        | `TimeInstantValue`    | `Value.timeInstantOf`    | `2031-04-01T10:15:30Z`                     |
| `LocalDate`      | `LocalDateValue`      | `Value.localDateOf`      | `2031-04-01`                               |
| `LocalTime`      | `LocalTimeValue`      | `Value.localTimeOf`      | `10:15:30`                                 |
| `LocalDateTime`  | `LocalDateTimeValue`  | `Value.localDateTimeOf`  | `2031-04-01T10:15:30`                      |
| `OffsetDateTime` | `OffsetDateTimeValue` | `Value.offsetDateTimeOf` | `2031-04-01T10:15:30+02:00`                |
| `ZonedDateTime`  | `ZonedDateTimeValue`  | `Value.zonedDateTimeOf`  | `2031-04-01T10:15:30+02:00[Europe/Zurich]` |
| `Year`           | `YearValue`           | `Value.yearOf`           | `2031`                                     |
| `YearMonth`      | `YearMonthValue`      | `Value.yearMonthOf`      | `2031-04`                                  |
| `ZoneId`         | `ZoneIdValue`         | `Value.zoneIdOf`         | `Europe/Zurich`                            |
| `Duration`       | `DurationValue`       | `Value.durationOf`       | `PT1H30M`                                  |
| `Period`         | `PeriodValue`         | `Value.periodOf`         | `P1Y2M`                                    |

<details>
<summary>Example: date and time</summary>

```java
Value<LocalDate> due = Value.of(LocalDate.of(2031, 4, 1));
Value<Duration> timeout = Value.durationOf("PT1H30M");

due.convertTo(String.class);                          // Value.of("2031-04-01")
timeout.unbox().toMinutes();                          // 90
Value.localDateOf(2031, 2, 30).isError();             // true
Value.zoneIdOf("Mars/Olympus").isError();             // true
```

</details>

## Identifiers, places and money

| Java type     | Value type         | Parse text with       | Text form                              |
| ------------- | ------------------ | --------------------- | -------------------------------------- |
| `UUID`        | `UuidValue`        | `Value.uuidOf`        | `123e4567-e89b-12d3-a456-426614174000` |
| `URI`         | `UrlValue`         | `Value.urlOf`         | `https://zems.dev`                     |
| `InetAddress` | `InetAddressValue` | `Value.inetAddressOf` | `192.0.2.1`                            |
| `Locale`      | `LocaleValue`      | `Value.localeOf`      | `de-CH`                                |
| `Currency`    | `CurrencyValue`    | `Value.currencyOf`    | `CHF`                                  |

`Value.inetAddressOf` only reads address literals. It does not look up host names.

<details>
<summary>Example: identifiers and places</summary>

```java
Value<UUID> id = Value.uuidOf("123e4567-e89b-12d3-a456-426614174000");
Value<Locale> locale = Value.of(Locale.GERMANY);

id.isPresent();                                       // true
locale.convertTo(String.class);                       // Value.of("de-DE")
Value.inetAddressOf("192.0.2.1").isPresent();         // true
Value.inetAddressOf("zems.dev").isError();            // true
```

</details>

## Enums and collections

| Java type           | Value type             | Create with         | Guide                               |
| ------------------- | ---------------------- | ------------------- | ----------------------------------- |
| Any `enum` constant | `EnumValue<E>`         | `Value.of`          | [Enum constants](enum-constants.md) |
| `List`              | `ListValue<E>`         | `Value.listOf`      | [Collections](collections.md)       |
| `Set`               | `SetValue<E>`          | `Value.setOf`       | [Collections](collections.md)       |
| `Map`               | `MapValue<K, V>`       | `Value.mapOf`       | [Collections](collections.md)       |
| `SortedMap`         | `SortedMapValue<K, V>` | `Value.sortedMapOf` | [Collections](collections.md)       |

`Value.of` does not accept a raw `List`, `Set` or `Map`. If you try, it throws an `IllegalArgumentException` that tells
you which factory to use instead.

<details>
<summary>Example: enums and collections</summary>

```java
Value<DayOfWeek> day = Value.of(DayOfWeek.MONDAY);
Value<List<Value<Integer>>> ports = Value.listOf(8080, 8443);

day.convertTo(String.class);                          // Value.of("MONDAY")
ports.unbox().getFirst();                             // Value.of(8080)
```

</details>

## Types the library adds

The JDK does not have one single type for each of these three, so the library provides its own.

| Java type  | Value type        | Create with                              | Guide                                           |
| ---------- | ----------------- | ---------------------------------------- | ----------------------------------------------- |
| `Quantity` | `MeasurableValue` | `Value.of(number, unit)`, `measurableOf` | [Quantities and money](quantities-and-money.md) |
| `Version`  | `VersionValue`    | `Value.versionOf`                        | [Versions](versions.md)                         |
| `TypeName` | `TypeValue`       | `Value.typeOf`                           | [Type names as data](type-names.md)             |

<details>
<summary>Example: a quantity, a version and a type name</summary>

```java
Value<Quantity> weight = Value.measurableOf("5 kg");
Value<Version> release = Value.versionOf("1.4.0", VersionDialect.SEMVER);
Value<TypeName> type = Value.typeOf(UUID.class);

weight.isEquivalentTo(Value.of(5000, Units.GRAM));   // true
release.convertTo(String.class);                      // Value.of("1.4.0")
type.convertTo(String.class);                         // Value.of("java.util.UUID")
```

</details>

JSON has its own entry points, `Value.parseJson` and `Value.jsonOf`. See [JSON documents](json-documents.md).

## Every other type

You can use any other object with `Value.of`. It becomes a `BoxedValue`. This type has the same states and the same
`map`, `filter` and `recover` methods, but it does not have its own text form. This includes JDK types not listed here,
like `Path`. A `Number` that is not on the list, such as `AtomicInteger`, becomes an `ErrorValue`.

Your own records do not need extra steps. If you want to match a type by name, implement `CoreValue`. See
[Explicit state](explicit-state.md) for more.

<details>
<summary>Example: a type that is not built in</summary>

```java
Value<Path> config = Value.of(Path.of("app.conf"));

config instanceof BoxedValue<Path>;                   // true
config.map(Path::toString);                           // Value.of("app.conf")
Value.of(new AtomicInteger(1)).isError();             // true
```

</details>
