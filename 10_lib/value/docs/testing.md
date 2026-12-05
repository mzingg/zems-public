# Testing with ValueAssertions

The fluent AssertJ assertions for `Value` live in `dev.zems.lib.value.junit`, in the test-support module
`value_test_support`. Add it to your test scope as [Setup](setup.md) shows; it brings AssertJ with it.

`ValueAssertions` extends AssertJ's `Assertions`, so one static import gives you the `Value`-aware `assertThat` overload
next to all the standard ones:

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
```

State checks (`isPresent`, `isAbsent`, `isNullValue`, `isUndefined`, `isError`, `isTombstone`, `isUnsupported`), content
checks (`hasStringValue`, `hasIntValue`, `hasUuidValue`, ...), collection checks (`hasSize`, `isListContaining`,
`containsEntry`, ...), error inspection (`hasErrorMessage`, `extractingThrowable()` to drop into AssertJ's throwable
assertions) and `hasUnsupportedReason` for a type-pair refusal are all chainable.

## Wire parity in one test

`RoundTripFormatHarness` drives one parameterised test over the binary and the JSON format, so a record's wire shape is
proven on both:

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

**Dependencies.** The test-support module brings AssertJ. Add JUnit Jupiter yourself when you use the harness, which is
built for `@ParameterizedTest`.

**`isNullValue()`, not `isNull()`.** AssertJ's `isNull()` asks whether the reference is `null`; a `Value` reference
never is. `isNullValue()` asks whether the value is the null marker. The same holds for the other state checks:
`isError()` asks about the state, not about an exception.

**The harness.** Use `RoundTripFormatHarness.all()` for every type you marshal, so a shape that round-trips in JSON but
not in binary is caught; `binary()` or `json()` alone when one format is all you ship. The harness writes and reads
through `ValueIo.framed()`; a streaming shape is covered by the same descriptor.

What the harness writes is explained in [Marshalling with ValueIo](marshalling.md).
