# Transform and Recover

`Value` chains work like `Optional`, but they can treat an error differently from a missing value. This is because an
error is a state you can manage, not an exception in flight. One pipeline reads a port from text and handles every state
on the way:

```java
static int port(String raw) {
  return Value.ofNullable(raw)                 // null -> NullValue, never an ErrorValue by accident
    .map(Integer::parseInt)                    // a parse failure becomes an ErrorValue
    .filter(p -> p > 0 && p < 65_536)          // out of range -> undefined()
    .recover(8080)                             // error -> 8080
    .orElse(80);                               // null or undefined -> 80
}

port("8443");                                  // 8443
port(null);                                    // 80
port("abc");                                   // 8080
port("70000");                                 // 80
```

## The cause is preserved

`onError` sees the throwable and passes the value along. `recoverWith` uses that throwable to create the replacement:

```java
Value<Integer> limit = Value.of("many").convertTo(Integer.class);   // ErrorValue
int effective = limit
  .onError(t -> System.err.println("bad limit: " + t.getMessage()))
  .recoverWith(t -> Value.of(100))
  .orElse(0);                                                       // 100
```

## Fold out of the Value world

`fold` is total: it has a handler for a present value and one for an absent value. It is the way out to any result type.
The handler for an absent value gets the `Value` itself, so you can check `isError()` or `errorMessage()` to decide what
to do next:

```java
String label = Value.uuidOf("not-a-uuid").fold(
  payload -> "ok: " + payload,
  marker -> marker.isError() ? "error: " + marker.errorMessage().orElse("?") : "absent");
// "error: Invalid UUID string: not-a-uuid"
```

## Collections out of a mapper

`map` wraps its result with `Value.of`. This method refuses a raw `List`, `Set`, or `Map` with an
`IllegalArgumentException`. If a mapper returns a collection, you must use `flatMap` with a collection factory, or use
`fold`:

```java
Value<String> csv = Value.of("a,b");
Value<List<Value<String>>> parts = csv.flatMap(s -> Value.listOf(s.split(",")));   // a list of two values
csv.map(s -> List.of(s.split(",")));     // throws IllegalArgumentException: use listOf, not Value.of
```

## Choosing

**`map`, `flatMap` or `fold`.** Use `map` when your function returns a plain result. If the function throws a
`RuntimeException`, it becomes an `ErrorValue`. If it returns `null`, it becomes `Value.nullValue()`. Use `flatMap` when
your function returns its own `Value`, including one from a collection factory. `flatMap` guards nothing. The function
you provide owns the result, so it must return an error value instead of throwing an exception. Use `fold` when you want
to leave the `Value` type and return any other type, including collections.

**`recover` or `orElse`.** `recover(fallback)` replaces an `ErrorValue` or an `UnsupportedValue` with a new value. It
stays a `Value`, so the chain continues. Other states pass through unchanged. `recoverWith(fn)` does the same thing, but
a function creates the replacement from the cause. `orElse(other)` unwraps the value. It returns the payload if it is
present, or it returns `other` if there is any marker value. This ends the chain. In the pipeline at the top of this
page, `recover` catches the parse error, and `orElse` catches the `null` and the filtered value.

**`filter`.** If a present payload fails the predicate, it becomes `undefined()`. It does not become an error. This is
because "no acceptable value" is different from "refused input".

You can see the marker states these methods act on in [Explicit state](explicit-state.md).
