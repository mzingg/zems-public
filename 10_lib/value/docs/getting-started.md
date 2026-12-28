# Getting Started

A `Value<T>` holds its own state. If you provide bad input, it does not throw during parsing. Instead, it becomes an
`ErrorValue`. This error stays with the data and is handled later when you use the value:

```java
static String due(String input) {
  Value<LocalDate> date = Value.ofNullable(input).convertTo(LocalDate.class);
  return switch (date) {
    case LocalDateValue d -> "due " + d.unbox();
    case NullValue<?> _ -> "no due date";
    case ErrorValue<?> _ -> "not a date: " + input;
    default -> "unknown";
  };
}

due("2026-12-24");  // "due 2026-12-24"
due("2026-13-99");  // "not a date: 2026-13-99"
due(null);          // "no due date"
```

## Construct

The Java type decides which wrapper to use. Typed factory methods and parsers never throw:

```java
Value<String> name = Value.of("Ada");                 // StringValue
Value<Integer> age = Value.of(42);                    // IntegerValue
Value<UUID> id = Value.uuidOf("not-a-uuid");          // ErrorValue<UUID> — a parser never throws
String rawHome = null;
Value<String> home = Value.ofNullable(rawHome);       // NullValue — null spelt as a state, no ternary
```

## Read

You can use pattern-matching to check the state and type. Or, use the `as...()` methods. These methods return an
`Optional`:

```java
String shown = switch (name) {
  case StringValue s -> s.string();
  case NullValue<?> _ -> "(null)";
  case ErrorValue<?> e -> "(error: " + e.errorMessage().orElse("?") + ")";
  case UnsupportedValue<?> u -> "(unsupported: " + u.reason() + ")";
  default -> name.convertTo(String.class).orElse("(other)");
};                                                    // "Ada"
```

## Compare

Use `equals` to ask if two values are the same, and `isEquivalentTo` to ask if they mean the same. Never use `==`:

```java
Value.of(42).equals(Value.of(42));                    // true
Value.of(42).equals(Value.of(42L));                   // false — another number type
Value.of(42).isEquivalentTo(Value.of(42L));           // true — the same number

Value<Quantity> weight = Value.measurableOf("5 kg");
Value<Quantity> grams = Value.measurableOf("5000 g");
weight.equals(grams);                                 // false — another unit
weight.isEquivalentTo(grams);                         // true — the same amount
```

Use `equals` when you need to find the exact same value again, such as in maps, sets or round-trip tests. Use
`isEquivalentTo` when two sources can write the same thing with different number types, units or time zones. This method
compares exactly and does not round. For example, the `Double` `0.1` is not equivalent to the `BigDecimal` `0.1`,
because a `Double` stores a slightly different number.

The library's own value types are immutable and carry no identity semantics. This allows them to become value classes
when Project Valhalla arrives. When that happens, `==` on a value object will compare the field values, not the
references. The direction page explains what else your code should avoid to stay ready:
[Project Valhalla](jdk-directions.md#project-valhalla-values-without-identity).

## Choosing

Use `Value.of(x)` if you already have a typed Java object. The overload for its type picks the wrapper. Use
`Value.xxxOf(text)` (like `uuidOf`, `localDateOf`, `urlOf`, ...) to parse text. If the text is invalid, it becomes an
`ErrorValue` instead of throwing an exception. Use `Value.ofNullable(x)` if `null` is possible and means "null". This
returns `Value.nullValue()` for a null reference. If you used the typed `Value.of(String)` on a null reference, it would
return an `ErrorValue`. Read [Errors as values](errors-as-values.md) for the full rules.

## Next steps

- [Explicit state](explicit-state.md) — learn about the six state markers and when to produce each.
- [Errors as values](errors-as-values.md) — learn about errors, unsupported requests, and the null rule.
- [Transform and recover](transform-and-recover.md) — learn about chaining and recovery.
- [Marshalling with ValueIo](marshalling.md) — learn how to turn records into JSON or binary and back.
