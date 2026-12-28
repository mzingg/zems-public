# Converting Values

You can use one general verb to convert any value to a target class. For simple values, use `convertTo(Class)` directly
on the value. If the conversion cannot succeed, it never throws an exception. Instead, it returns an
`UnsupportedValue<T>` if no conversion exists for the type pair, or an `ErrorValue<T>` if this value is refused. Both
tell you the source type, the target type, and the reason:

```java
Value<LocalDate> date = Value.of("2031-04-01").convertTo(LocalDate.class); // every canonical string form parses
Value<Long> wider = Value.of(42).convertTo(Long.class);                    // lossless numeric moves are automatic
Value<String> text = Value.of(2.5d).convertTo(String.class);               // ... and back out as the canonical form

// Losslessness is decided per value, not per type pair.
Value.of(4.0d).convertTo(Integer.class);              // Value.of(4)
Value.of(3.7d).convertTo(Integer.class);              // ErrorValue "Cannot convert Double to Integer: 3.7 is not a whole number"
Value.of(5_000_000_000L).convertTo(Integer.class);    // ErrorValue "Cannot convert Long to Integer: 5000000000 overflows Integer"

// A refusal about the type pair is its own state — retrying with other data is pointless, so take another path.
Value.of(UUID.randomUUID()).convertTo(Integer.class); // UnsupportedValue "Cannot convert UUID to Integer: no conversion exists"
Value.of(UUID.randomUUID()).convertTo(Integer.class).recover(0);  // Value.of(0) — recover applies to it as to an error
```

## Lossy conversions state their policy

If a conversion loses data or is unclear about units, it runs only through a conversion that states its policy. A
`Converter` has the full surface. You use `with(...)` to create a new converter with a specific policy. This does not
change the original converter. The same verb runs everything. Build it once, save it, and use it again:

```java
Converter rounding = Converter.standard().with(Conversions.doubleToInt(Rounding.DOWN));
rounding.convert(Value.of(3.7d), Integer.class);          // Value.of(3)

Converter epochs = Converter.standard().with(Conversions.epochToInstant(EpochUnit.SECONDS));
epochs.convert(Value.of(1_700_000_000L), Instant.class);  // Value.of(Instant.parse("2023-11-14T22:13:20Z"))
```

`Rounding` does not have an `UNNECESSARY` setting. Without any policy, the standard converter already refuses whenever
rounding would lose data. Adding a constant for this would be a second way to say the default.

## Your own conversion

You can make your own conversion rules. They work the same way as the built-in ones. When you use them, they look
exactly like the standard ones:

```java
record Celsius(double degrees) {}

Converter thermometer = Converter.standard()
    .with(Conversion.of(Double.class, Celsius.class, kelvin -> Value.of(new Celsius(kelvin - 273.15))));
thermometer.convert(Value.of(273.15d), Celsius.class);    // Value.of(new Celsius(0.0))
```

## Choosing

**`convertTo` or a `Converter`.** Use `value.convertTo(Target.class)` to run the standard converter. This covers every
lossless conversion, every canonical string form, and records from structures and back. Use
`Converter.standard().with(...)` only when a conversion needs a policy: a rounding, an epoch unit, or your own
conversion.

**Which lossy policy.** Use methods like `Conversions.doubleToInt(Rounding.DOWN)` to name the rounding mode you accept.
Other examples include `floatToLong` and `bigDecimalToInt`. You must pick a constant from `Rounding`. Use
`Conversions.epochToInstant(EpochUnit.SECONDS)` or `MILLIS` to say what a `Long` represents as a point in time. Without
this, a `Long` to `Instant` conversion does not exist, because the unit is ambiguous.

**Keep the converter.** The `with(...)` method creates a new `Converter` but does not change the old one. To save
resources, create a converter for each set of rules, save it in a field, and reuse it. Creating a new one every time
works, but it is wasteful.

**Custom conversions.** Use `Conversion.of(Source.class, Target.class, fn)` to make your own. The function `fn` must
return a `Value<Target>`. It can return a present value, or an `ErrorValue` for a source it refuses. The converter then
puts the refusal in its own frame, `Cannot convert <Source> to <Target>: <reason>`, and keeps your reason.

A type name in a type slot only connects to a class through `BoundTypes` at the call site; see
[Type names as data](type-names.md).
