# Explicit State

A `Value<T>` can either be present, with a payload of type `T`, or it can be one of six state markers. These markers
replace scattered null checks with clear states that you can name and match on:

```java
Value<String> none = Value.nullValue();        // NullValue — "null" was chosen on purpose
Value<String> missing = Value.undefined();     // UndefinedValue — no value was ever supplied
Value<String> later = Value.unresolved();      // UnresolvedValue — exists, but not resolved yet
Value<String> gone = Value.tombstone();        // TombstoneValue — explicitly removed
Value<String> bad = Value.uuidOf("?").convertTo(String.class);   // ErrorValue — this value was refused
Value<Integer> cannot = Value.of(UUID.randomUUID()).convertTo(Integer.class);
                                               // UnsupportedValue — the request cannot be served
```

The state checks act on sets of markers. The combinators that recover do the same:

```mermaid
flowchart LR
  V[Value&lt;T&gt;] --> P[present payload]
  V --> A["isAbsent() — every marker"]
  A --> N[NullValue]
  A --> U[UndefinedValue]
  A --> R[UnresolvedValue]
  A --> T[TombstoneValue]
  A --> RC["recover / recoverWith"]
  RC --> E["ErrorValue — isError()"]
  RC --> S[UnsupportedValue]
```

```java
missing.isAbsent();    // true — every marker is absent
missing.isError();     // false — only an ErrorValue is an error
cannot.isError();      // false — unsupported is not an error ...
cannot.recover(0);     // Value.of(0) — ... but recover applies to both
gone.isDefined();      // true — a tombstone is defined and not null, only removed
```

## Reading a value

Use pattern-matching on the sealed hierarchy if you need to handle several states in one place. The compiler checks that
the switch is complete:

```java
Value<Integer> port = Value.of(8080);
String label = switch (port) {
  case IntegerValue i -> "port " + i.intValue();
  case UndefinedValue<?> _ -> "not configured";
  case ErrorValue<?> e -> "bad port: " + e.errorMessage().orElse("?");
  default -> "unusable";
};                                             // "port 8080"
```

Use `is...()` to check a state and `as...()` to get the data if you only need to check one thing. The accessors are
same-type only. To read a number as a string, or a string as a number, you must use `convertTo(Class)`
([Converting values](converting-values.md)).

```java
port.isNumber();                               // true
Value.of("8080").asLocalDate();                // Optional.empty — same-type only, no parsing
```

## Your own types

You can turn any object into a value using `Value.of`, except a raw `List`, `Set` or `Map`: these need their own
factories (see [Collections](collections.md)). You do not need to declare anything:

```java
record Point(int x, int y) {}
Value<Point> point = Value.of(new Point(1, 2));   // BoxedValue<Point>
```

If a type `implements CoreValue<T>`, it is already a `Value<T>`. You can pattern-match it by name and stream it through
marshalling without using `.map(Value::of)`. This uses one allocation instead of two. You only need to write one method:
`valueType()`. This method returns the type's descriptor, or `null` if a write must be given one:

```java
record Tag(String name) implements CoreValue<Tag> {
  @Override
  public TypeDescriptor<Tag> valueType() {
    return null;
  }
}
Value<Tag> tag = new Tag("urgent");            // the record is its own Value
String shown = switch (tag) {
  case Tag t -> t.name();                      // by name, not "case BoxedValue<?> b when b.inner() instanceof Tag"
  default -> "(absent)";
};                                             // "urgent"
```

## The value cache

The library stores built-in values in a cache for the whole process. It uses one `ValueCachePolicy`. This policy is read
once from the `zems.value.cache.*` system properties when the class is initialised. You cannot choose the policy at a
specific code location. The policy is a setting for the person running the JVM, similar to setting the heap size.
Equality is based on the value and identity is never a contract, so your code will work the same way regardless of the
policy.

| Preset       | `int.max`           | `long.max`          | `string.max` |
| ------------ | ------------------- | ------------------- | ------------ |
| `DEFAULT`    | 32 767              | 32 767              | 1 024        |
| `AGGRESSIVE` | 32 767              | 32 767              | 8 192        |
| `MINIMAL`    | 0                   | 0                   | 0            |
| `UNBOUNDED`  | `Integer.MAX_VALUE` | `Integer.MAX_VALUE` | unbounded    |

`DISABLED` works the same as `MINIMAL`. Pick a preset using `-Dzems.value.cache.mode=<preset>` (it does not matter if
you use upper or lower case). You can change a single limit using `-Dzems.value.cache.int.max=`,
`-Dzems.value.cache.long.max=`, or `-Dzems.value.cache.string.max=` (you can use `unbounded` for these). Booleans,
bytes, shorts, and empty collections are always cached, no matter which policy you use.

## Choosing

**Which marker to produce.** Use `nullValue()` if you chose "null" on purpose. Use `undefined()` if no value was ever
given. Configuration overlays and patch or merge flows need "explicitly null" and "never set" to behave differently
downstream. Use `unresolved()` if the answer is coming later. This is for lazy-loaded fields, pending lookups, or
references not yet dereferenced. If a consumer sees this, it will trigger the resolution and read again. Use
`tombstone()` when a slot was removed on purpose. This must stay different from "never set" or "missed". This is for
replicated stores, versioned data, and cache invalidation. `ErrorValue` and `UnsupportedValue` come from the library's
own operations. Read [Errors as values](errors-as-values.md) to see when to build your own.

**Pattern matching or accessors.** Use pattern matching when different states need different paths. This keeps the
switch complete. Use `is...()` and `as...()` if you only need one check or one read.

**Your own type.** Choose `CoreValue` if the type lives in `Map<String, Value<?>>` attribute slots, is pattern-matched
in user-facing switches, or moves through large-scale marshalling. For everything else, do nothing (`BoxedValue`).

**The cache.** Use `DEFAULT` unless you have measured performance. Use `AGGRESSIVE` if your process interns many
different short strings. Use `MINIMAL` if your process makes few values and you want only the fixed footprint. Use
`UNBOUNDED` only if you want every integer and string the process ever makes to be shared. Set this on the JVM command
line, not in your code.

The direction page explains why the library's values carry no identity:
[Project Valhalla](jdk-directions.md#project-valhalla-values-without-identity).
