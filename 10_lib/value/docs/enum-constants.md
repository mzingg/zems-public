# Enum Constants

An enum constant is its own value. Every enum has a wire shape without any extra code: the constant's name, never its
ordinal. You can therefore change the order of constants without breaking old data:

```java
enum Status { ACTIVE, ARCHIVED, @EnumAlias("INACTIVE") DISABLED }

Value<Status> status = Value.of(Status.ACTIVE);     // EnumValue<Status>
status.isEnum();                                    // true
status.asEnum(Status.class);                        // Optional[ACTIVE]
status.convertTo(String.class);                     // Value.of("ACTIVE") — the name, never toString()

var out = new StringWriter();
ValueIo.streaming().jsonWriteAll(out, Status.class, Stream.of(status));
out.toString();                                     // {"$payload":{"__slot0":"ACTIVE"}} and a line break
```

## Renaming a constant

If you rename a constant, you can keep it readable by using an alias for the old name. For example, if an old payload
carries `"INACTIVE"`, it will read as `Status.DISABLED`. The constant is always written under its current name:

```java
var old = new StringReader("{\"$payload\":{\"__slot0\":\"INACTIVE\"}}\n");
try (Stream<Value<Status>> in = ValueIo.streaming().jsonRecords(old, Status.class)) {
  in.toList();                                      // [Value.of(Status.DISABLED)]
}
```

## Unknown constants

If the reader sees a constant it does not know, it will throw an `IllegalStateException`. Or, you can make it become an
`ErrorValue<Status>` if you choose:

```java
TypeDescriptor<Status> tolerant = TypeDescriptor.of(Status.class)
    .withEvolutionPolicy(new EvolutionPolicy(UnknownSlotPolicy.FAIL, UnknownConstantPolicy.ERROR_VALUE));

var unknown = new StringReader("{\"$payload\":{\"__slot0\":\"DELETED\"}}\n");
try (Stream<Value<Status>> in = ValueIo.streaming().jsonRecords(unknown, tolerant)) {
  in.toList();                                      // [ErrorValue<Status>]
}
var again = new StringReader("{\"$payload\":{\"__slot0\":\"DELETED\"}}\n");
try (Stream<Value<Status>> in = ValueIo.streaming().jsonRecords(again, Status.class)) {
  in.toList();                                      // throws IllegalStateException
}
```

A record with an enum component gets its descriptor synthesised like any other record.

## Choosing

**Renaming.** To keep an old name, add `@EnumAlias("OLD_NAME")` to the constant. You can use many names. You do not need
to do anything to change the order of constants because the wire carries the name.

**Unknown constants.** By default, the reader throws an exception. This is because an unknown constant usually means the
reader is older than the writer and should be upgraded. Use `UnknownConstantPolicy.ERROR_VALUE` if you want the data
stream to keep moving and the consumer handles the error for that specific value. This only works for positions that
return a `Value`: top-level reads, elements in a list or set, or values in a map. It does not work for raw positions
(record components, map keys, or union payloads); those have no slot for an error value and always throw.
`EvolutionPolicy.LENIENT` does not help with constants. It only skips unknown slots, so an unknown constant will still
cause a failure.

The wire shape is declared, not reflected. You can read more about the model here:
[Towards Better Serialization](jdk-directions.md#towards-better-serialization-declared-not-reflected).
