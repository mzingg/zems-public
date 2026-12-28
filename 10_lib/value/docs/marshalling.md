# Marshalling with ValueIo

`ValueIo` is the single entry point for I/O. Records get a wire shape without any extra code. This shape is synthesised
from the canonical constructor. The same code shape works for both JSON and binary CBOR (RFC 8949):

```java
record Person(String name, int age) {}

// JSON Lines out — one record per line.
var out = new StringWriter();
ValueIo.streaming().jsonWriteAll(out, Person.class, Stream.of(
    Value.of(new Person("Ada", 36)),
    Value.of(new Person("Grace", 45))));
// {"$payload":{"__slot0":"Ada","__slot1":36}}
// {"$payload":{"__slot0":"Grace","__slot1":45}}
//  ^ slots are keyed by id, never by field name — renaming a record component is wire-compatible

// ...and back, lazily (Stream.close() releases everything the reader opened).
List<Person> people;
try (Stream<Value<Person>> in = ValueIo.streaming().jsonRecords(new StringReader(out.toString()), Person.class)) {
  people = in.map(Value::unbox).toList();      // [Person[name=Ada, age=36], Person[name=Grace, age=45]]
}

// Same records as compact binary CBOR on disk — swap the terminal call, keep the code.
Path path = Files.createTempFile("people", ".cbor");
ValueIo.streaming().binaryWriteAllToFile(path, Person.class, people.stream().map(Value::of));
try (Stream<Value<Person>> s = ValueIo.streaming().binaryRecordsFromFile(path, Person.class)) {
  s.map(Value::unbox).toList();                // the same two people; the file is mmap'd, multi-GB inputs open in O(1)
}
```

## Framed documents

`framed()` writes one single document. It includes a header, exactly one top-level record, and a terminator. It can use
a checksum. `streaming()` does not have a terminator slot, so a checksum throws at configuration time there. Type
verification works in both modes.

```java
var framed = new StringWriter();
try (var w = ValueIo.framed().withChecksum(ChecksumAlgorithm.SHA_256).jsonWriter(framed)) {
  w.write(Value.of(new Person("Ada", 36)), TypeDescriptor.of(Person.class));
}
try (var r = ValueIo.framed().withChecksum(ChecksumAlgorithm.SHA_256).jsonReader(new StringReader(framed.toString()))) {
  r.read(Person.class);                        // Value.of(new Person("Ada", 36)) — the digest verified on read
}
```

## JSON shape

There are two modes, but the JSON inside is the same. Only the outer part is different. `FRAMED` puts the whole document
inside one object with a header and a terminator. `STREAMING` writes each record as its own object on a new line (JSON
Lines). For `Value.of("x")` and `Value.nullValue()`, this is the output under the `String` descriptor. (The header and
terminator objects are not shown here. The header holds the protocol version, the mode, the type-verification flag, and
the checksum algorithm. The terminator holds the byte count and the checksum):

```
// Value.of("x"):
FRAMED:    {"$header":{...},"$payload":{"__slot0":"x"},"$terminator":{...}}
STREAMING: {"$payload":{"__slot0":"x"}}

// Value.nullValue():
FRAMED:    {"$header":{...},"$payload":{"__state":"NULL"},"$terminator":{...}}
STREAMING: {"$payload":{"__state":"NULL"}}
```

State markers are objects with a `"__state"` field. Errors add `"__errorClass"` and `"__errorMessage"`. Unsupported
markers add `"__reason"`. If type verification is on, every record gets a `"__type"` field. This field shows
`descriptorName@signature`. User slots use the key `__slot<id>`. Slot names never reach the wire.

## Evolving a record

Record synthesis makes the slot id the same as the component index. Adding a new component to the end is wire-safe.
However, if you change the order or remove a component, the rest get new numbers, and this is a wire break. If the
reader finds an unknown slot, it throws under the default `EvolutionPolicy.STRICT`. Under `LENIENT`, it will skip it:

```java
record PersonV2(String name, int age, String email) {}

var v2 = new StringWriter();
ValueIo.streaming().jsonWriteAll(v2, PersonV2.class, Stream.of(Value.of(new PersonV2("Ada", 36, "ada@example.org"))));

TypeDescriptor<Person> lenient = TypeDescriptor.of(Person.class).withEvolutionPolicy(EvolutionPolicy.LENIENT);
try (Stream<Value<Person>> in = ValueIo.streaming().jsonRecords(new StringReader(v2.toString()), lenient)) {
  in.map(Value::unbox).toList();               // [Person[name=Ada, age=36]] — slot 2 skipped
}
try (Stream<Value<Person>> in = ValueIo.streaming().jsonRecords(new StringReader(v2.toString()), Person.class)) {
  in.toList();                                 // throws IllegalStateException: unknown slot under STRICT
}
```

## Declaring a descriptor

A record needs no declaration. If a type is not a record, or if you want to author the wire shape of a record, declare a
`public static final TypeDescriptor<T> DESCRIPTOR` field. `TypeDescriptor.find(Class)` looks for this field after
built-in types but before synthesis. It looks for the name first. If you declare the field as a concrete subtype (like
`ScalarTypeDescriptor<Foo>`), it is honoured. If there is a static field with the same name but it is not a
`TypeDescriptor`, this fails loudly and is not ignored. If it were ignored, a record would fall back to synthesis with a
different wire shape.

```java
public record Celsius(double degrees) {
  public static final TypeDescriptor<Celsius> DESCRIPTOR = TypeDescriptor.of(
      "example.Celsius",
      Celsius.class,
      r -> new Celsius(r.readDouble(0, "degrees")),
      (w, c) -> w.writeDouble(0, "degrees", c.degrees()));
}

var authored = new StringWriter();
ValueIo.streaming().jsonWriteAll(authored, Celsius.class, Stream.of(Value.of(new Celsius(21.5))));
// {"$payload":{"__slot0":21.5}} — the authored shape, found through the DESCRIPTOR field
```

## Records in a named module

Record synthesis uses method handles to reach the canonical constructor and the accessors. It uses `privateLookupIn` if
the package is opened to this module. Otherwise, it uses `publicLookup`. It never uses `setAccessible` reflection, so a
record in a named module must have its package exported or opened to `dev.zems.lib.value`:

```java
module com.example.app {
  requires dev.zems.lib.value;
  opens com.example.app.model to dev.zems.lib.value;   // or: exports com.example.app.model;
}
```

## Wire-level safety bounds

Readers and writers protect against hostile input by default. There are limits on how deep data can nest, and limits on
the size of strings, numbers, and collections. Duplicate keys are refused (`WireConstraints.SECURE_DEFAULTS`). A
violation throws a `WireConstraintViolationException`. This exception names the constraint, the limit, and the actual
size. You can loosen one limit using the builder, or loosen all of them with `WireConstraints.UNCHECKED`:

```java
ValueIo wide = ValueIo.streaming()
    .withWireConstraints(WireConstraints.builder().maxArrayLength(10_000_000).build());
```

`WireConstraints` does not change any bytes and is not saved in the header. It is a local safety policy of the reader or
writer that applies it.

## Choosing

**`framed()` or `streaming()`.** Use `framed()` for a single document, such as a file or a message, when a header, a
terminator, and a checksum are worth their bytes. Use `streaming()` for a sequence of records of unknown length. It
reads data lazily. It has no header or terminator. It ends when the stream reaches EOF.

**JSON or binary.** You use the same descriptor for both. Choose based on who reads the data. Use JSON (or JSON Lines in
streaming mode) if a person or another tool needs to read it. Use binary CBOR if size and speed matter and a file may be
read through an mmap.

**A record or a `DESCRIPTOR`.** Let synthesis derive the shape from a record whenever possible. Declare a `DESCRIPTOR`
for types that are not records, or when the wire shape must be different from the components. Records are also the
on-ramp to Project Valhalla. JEP 401 says a record is a good candidate for a value class
([Project Valhalla](jdk-directions.md#project-valhalla-values-without-identity)).

**Evolving a record.** Add new components to the end of the record. Never change the order or remove components. If a
reader is older than the writer, set `EvolutionPolicy.LENIENT` to skip slots it does not know. The default is `STRICT`,
which fails, so you notice if the shapes do not match. `LENIENT` only skips unknown slots. Unknown enum constants are
handled by `UnknownConstantPolicy` ([Enum constants](enum-constants.md)).

**Wire constraints.** Use secure defaults when reading bytes from outside your process. If a valid payload hits a limit,
raise that limit. Use `UNCHECKED` only for bytes your own process wrote. This is because the nesting depth of the JSON
reader is then limited only by the thread stack.

**Checksum and type verification.** Checksums only work with `framed()`. Using `withChecksum(ChecksumAlgorithm.SHA_256)`
digests the logical stream (slot ids and values), so the digest is the same for both binary and JSON. It is checked when
reading. `usingTypeVerification()` works in both modes. It writes each record's descriptor name and signature to the
wire as a `"__type"` field and checks it when reading. Use this if a reader might get a document of the wrong type.

The descriptor model follows the JDK design note "Towards Better Serialization". You can read more here:
[Towards Better Serialization](jdk-directions.md#towards-better-serialization-declared-not-reflected).
