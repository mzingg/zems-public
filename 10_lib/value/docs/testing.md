# Testing with ValueAssertions

You can use the fluent AssertJ assertions for `Value` in the `dev.zems.lib.value.junit` package. This is in the
`value_test_support` module. Add this module to your test scope as shown in [Setup](setup.md). It brings AssertJ with
it.

`ValueAssertions` extends AssertJ's `Assertions`. With one static import, you get a special `assertThat` for `Value`
along with the standard ones:

```java
import static dev.zems.lib.value.junit.ValueAssertions.assertThat;

assertThat(Value.of("Ada")).isPresent().hasStringValue("Ada");

assertThat(Value.nullValue()).isNullValue();   // named to avoid clashing with AssertJ's isNull()

assertThat(Value.uuidOf("not-a-uuid"))
    .isError()
    .hasErrorMessageContaining("not-a-uuid")
    .hasThrowableInstanceOf(IllegalArgumentException.class);

assertThat(Value.listOf("a", "b"))
    .hasSize(2)
    .isListContaining(Value.of("a"));

assertThat(Value.measurableOf("5 kg"))
    .isEquivalentTo(Value.measurableOf("5000 g"))      // the same amount
    .isNotEqualTo(Value.measurableOf("5000 g"))        // another unit
    .isNotEquivalentTo(Value.measurableOf("4 kg"));
```

You can chain many checks together. You can check the state (`isPresent`, `isAbsent`, `isNullValue`, `isUndefined`,
`isError`, `isTombstone`, `isUnsupported`). You can check the content (`hasStringValue`, `hasIntValue`, `hasUuidValue`,
...). You can check if two values mean the same (`isEquivalentTo`, `isNotEquivalentTo`). You can check collections
(`hasSize`, `isListContaining`, `containsEntry`, ...). You can also check errors (`hasErrorMessage`,
`extractingThrowable()` to use AssertJ's throwable assertions) or check why a type pair was refused
(`hasUnsupportedReason`).

## Wire parity in one test

`RoundTripFormatHarness` runs one parameterised test using both binary and JSON formats. This proves a record's wire
shape in both formats:

```java
record Person(String name, int age) {}

static Stream<RoundTripFormatHarness.Format> formats() {
  return RoundTripFormatHarness.all();
}

@ParameterizedTest
@MethodSource("formats")
void personRoundTrips(RoundTripFormatHarness.Format format) {
  TypeDescriptor<Person> descriptor = TypeDescriptor.of(Person.class);
  Value<Person> ada = Value.of(new Person("Ada", 36));

  byte[] wire = format.write(ada, descriptor);

  assertThat(format.read(wire, descriptor)).isEqualTo(ada);
}
```

## Choosing

**Dependencies.** The test-support module brings AssertJ. You must add JUnit Jupiter yourself if you use the harness.
The harness is built to work with `@ParameterizedTest`.

**`isNullValue()`, not `isNull()`.** In AssertJ, `isNull()` checks if a reference is `null`. A `Value` reference is
never `null`. Instead, use `isNullValue()` to check if the value is the null marker. This rule applies to other checks
too: `isError()` checks the state, not an exception.

**`isEqualTo` or `isEquivalentTo`.** `isEqualTo` uses `equals`, so it also fails if only the unit, the number type or
the time zone is different. `isEquivalentTo` only fails if the meaning changes. For example, `5 kg` passes when compared
to `5000 g`. Use `isEqualTo` for round-trip tests, because a changed unit is a bug there. Use `isEquivalentTo` when you
only care about the amount, the number or the moment, and not how it is written.

**The harness.** Use `RoundTripFormatHarness.all()` for every type you marshal. This helps find shapes that work in JSON
but fail in binary. Use `binary()` or `json()` only if you ship one format. The harness writes and reads using
`ValueIo.framed()`. The same descriptor also covers a streaming shape.

Read [Marshalling with ValueIo](marshalling.md) to learn what the harness writes.
