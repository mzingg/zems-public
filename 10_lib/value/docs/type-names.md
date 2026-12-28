# Type Names as Data

A type name is its own value. It is only the qualified name, never a `Class`. Nothing ever resolves it. A name read off
the wire is just as safe as any other string:

```java
Value<TypeName> type = Value.typeOf(UUID.class);        // extracts "java.util.UUID" and keeps only that
Value<TypeName> same = Value.typeOf("java.util.UUID");  // parsed — what a wire read yields
type.equals(same);                                      // true — the value is the name, nothing more

type.asTypeName();                                      // Optional["java.util.UUID"]
type.isTypeName();                                      // true
Value.of("java.util.UUID").isTypeName();                // false — the same characters as ordinary text

Value.typeOf("not a name!");                            // ErrorValue — the factories never throw
```

## Binding a name to a class

A name only connects to a class if the caller provides a specific set of classes. You do this by calling
`Converter.convert(source, BoundTypes.of(base, members...), typeSlot)` when you convert data. The structure converts to
the bound class that its type slot names. If a name is not in that set, it is refused. No class is ever loaded because
data named it. This set is only an argument at the call site. There is no registry, no `ServiceLoader`, and no static
state.

## Choosing

**`typeOf(Class)` or `typeOf(String)`.** Use `typeOf(Class)` if you already have the class and want to save its name as
data (for example, to put it in a type slot). Use `typeOf(String)` if the name arrives as text from the wire or from
configuration. If the name is malformed, it becomes an `ErrorValue`.

**Binding.** Do not look up a name yourself. Pass `BoundTypes.of(base, members...)` to the converter when you convert
the structure. This tells the converter exactly which classes are allowed. The system matches names using
`Class.getName()`, never the simple name. See [Converting values](converting-values.md) to learn about the converter.
