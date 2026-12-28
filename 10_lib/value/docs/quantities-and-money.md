# Quantities and Money

A number with its unit is one value type. This applies to physical quantities and to amounts of money. Units are typed
constants from a closed catalogue (the SI, the accepted non-SI units, bits and bytes, and every ISO 4217 currency). You
combine them using typed operations. They are never parsed from caller strings. The number part is exact and has no
limit:

```java
Value<Quantity> distance = Value.of(5, Units.METRE.withPrefix(Prefix.KILO));                 // 5 km
Value<Quantity> price = Value.of(new BigDecimal("9.99"), Currency.getInstance("EUR"));        // 9.99 EUR — same type
Value<Quantity> perKilo = Value.of(new BigDecimal("4.50"),
    Units.currency(Currency.getInstance("EUR")).divide(Units.KILOGRAM));                      // 4.50 EUR/kg

perKilo.unbox().toString();                          // "4.50 EUR/kg" — the canonical form, also the wire form
Value.measurableOf("4.50 EUR/kg").equals(perKilo);   // true — the text alone parses back, scale included
Value.of(new BigDecimal("5.0"), Units.METRE).equals(Value.of(5, Units.METRE)); // true — equality is numeric

Value.measurableOf("5 furlong");  // ErrorValue "Invalid quantity '5 furlong': unknown unit symbol 'furlong'"
```

## Comparing

`equals` checks if two quantities have the same number and the same unit. `isEquivalentTo` checks if they are the same
amount:

```java
Value<Quantity> weight = Value.measurableOf("5 kg");
Value<Quantity> grams = Value.measurableOf("5000 g");

weight.equals(grams);                                                         // false — another unit
weight.isEquivalentTo(grams);                                                 // true
Value.measurableOf("3.6 km/h").isEquivalentTo(Value.measurableOf("1 m/s"));   // true
Value.measurableOf("1 L").isEquivalentTo(Value.measurableOf("1 dm^3"));       // true

Value.measurableOf("1 Hz").isEquivalentTo(Value.measurableOf("1 Bq"));        // false — another named unit
Value.measurableOf("0 EUR").isEquivalentTo(Value.measurableOf("0 USD"));      // false — another currency
```

`isEquivalentTo` resolves all prefixes and all units that are a fixed multiple of another unit: minute, hour, day,
litre, tonne and byte. Every other named unit stands for itself, even if the dimensions match. For example, `1 J` is not
equivalent to `1 N*m`, and `0 °C` is not equivalent to `273.15 K`. Amounts in two different currencies are never
equivalent. The comparison is exact and does not round.

`Map` and `Set` use `equals`, so `5 kg` and `5000 g` are two different keys. Change your keys to one unit before you
store them. See [Equivalent keys and elements](collections.md#equivalent-keys-and-elements).

## Choosing

**`Units` constants or `measurableOf(text)`.** Use constants if your code already knows the unit. For example:
`Units.METRE`, `Units.GRAM.withPrefix(Prefix.MILLI)`, or `Units.currency(eur)`. Use `multiply`, `divide`, and `pow` to
combine them. With the constants, the compiler rejects a unit that the catalogue does not have. You can only add a
prefix to a single unit that does not have one. For example, `Units.KILOGRAM.withPrefix(...)` throws an
`IllegalArgumentException`. Use `Value.measurableOf(text)` if the text comes from outside, from the wire or a
configuration file. If the unit symbol is unknown, it returns an `ErrorValue` and never throws an exception. The text
parses back to the same value, scale included.

**Money.** Money is a quantity where the unit is a currency. `Value.of(amount, Currency)` is a short way to write
`Value.of(amount, Units.currency(currency))`. You can create compound units, like price per kilogram, using the same
math operations. Use `BigDecimal` for the amount to keep the exact scale. Equality is based on the number either way
(for example, `5.0 m` is the same as `5 m`). Each value displays exactly as it was written.

**Catalogue limits.** Tonne, bit, and byte only take the multiple prefixes from kilo up (bits and bytes also use binary
prefixes). Therefore, `ft` and `dB` never read as units. The catalogue is closed. To add a new unit, you must change the
library; you cannot register one yourself.
