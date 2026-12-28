# Collections

Collection factories take raw items or turn your domain objects into items. Then they wrap each item:

```java
record User(String name, int age) {}
var users = List.of(new User("Ada", 36), new User("Grace", 45));

Value<List<Value<String>>> names = Value.listOf(users, User::name);
Value<Map<String, Value<Integer>>> byName = Value.mapOf(users, User::name, User::age);
Value<List<Value<String>>> tags = Value.listOf("math", "engines");

names.unbox();                                 // List<Value<String>> — the elements stay boxed
byName.unbox().get("Ada");                     // Value.of(36)
```

A collection is one single value. Either the whole list is present, or the whole list is a marker. Each item also has
its own state, so a list can have an `ErrorValue` for one bad item and present values for the others.

## Unboxing

`unbox()` returns the backing collection, one level deep. The items inside stay wrapped. `ListValue.unboxElements()` and
`SetValue.unboxElements()` unwrap the items. `MapValue.unboxEntries()` unwraps the entry values. If a collection is
inside another collection, it stays wrapped. `unbox()` throws an `IllegalStateException` if the value itself is a state
marker. `unboxElements()` and `unboxEntries()` throw it if an element or an entry value is one.

```java
if (tags instanceof ListValue<String> list) {
  list.unboxElements();                        // ["math", "engines"]
}
```

`Value.of` refuses a raw collection. This keeps the two paths separate:

```java
Value.of(List.of("a", "b"));                   // throws IllegalArgumentException: use listOf
```

## Mixed element types

You cannot set a single type `E` for a collection with mixed item types. The typed factories add an explicit element
descriptor to the collection, usually `TypeDescriptor.oneOf(...)`. This lets the collection describe itself when it is
written without a descriptor:

```java
Value<List<Value<Object>>> mixed = Value.listOfTyped(
  TypeDescriptor.oneOf("scalar", BuiltinTypeDescriptors.STRING, BuiltinTypeDescriptors.INTEGER),
  Value.of("Ada"),
  Value.of(42));

var out = new StringWriter();
try (var w = ValueIo.framed().jsonWriter(out)) {
  w.write(mixed);                              // the descriptor is inferred from the value
}
```

## Equivalent keys and elements

`Map` and `Set` use `equals`, not `isEquivalentTo`, so `5 kg` and `5000 g` are two different keys. A set holds both as
two separate elements. Change your keys to one form, like one unit, before you store them:

```java
Value<Quantity> weight = Value.measurableOf("5 kg");
Value<Quantity> grams = Value.measurableOf("5000 g");

weight.isEquivalentTo(grams);                  // true
Map.of(weight, "parcel").get(grams);           // null — another key
Set.of(weight, grams).size();                  // 2
```

`isEquivalentTo` compares lists element by element. Therefore, `listOf(1, 2)` is equivalent to `listOf(1L, 2L)`.
However, two sets or two maps are only equivalent if they are equal.

## Choosing

**`listOf(raw...)` or `listOf(items, mapper)`.** Use the first one if you already have the elements. Use the second one
if you are pulling elements from domain objects. This way, no intermediate list is built. `setOf`, `mapOf`, and
`sortedMapOf` work the same way. `mapOf(items, keyFn, valueFn)` uses two mapper functions.

**The typed factories.** Use `listOfTyped`, `setOfTyped`, `mapOfTyped`, and `sortedMapOfTyped` if the element types are
different and the collection is written to the wire without an explicit descriptor. The element type connects to the
descriptor's type, which is usually `Object`. The elements will arrive as `Value<? extends E>`.

**`unbox()` or `unboxElements()`.** Use `unbox()` if the consumer handles the state for each element. Use
`unboxElements()` if you need every element to be present. A marker among the elements then fails loudly.

Writing a collection to the wire is explained in [Marshalling with ValueIo](marshalling.md).
