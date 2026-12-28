# Errors as Values

Every parser and factory returns a `Value<T>`. If the input is bad, it returns an `ErrorValue<T>`. This value holds the
cause of the error. This way, you handle errors when you _use_ the value, not when you first parse it:

```java
Value<LocalDate> when = Value.localDateOf("2026-13-99");   // ErrorValue<LocalDate>
when.isError();                                            // true
when.error().isPresent();                                  // true — the Throwable travels with the value
when.asLocalDate();                                        // Optional.empty
```

## Null is a state you spell

A typed factory asserts a specific type. A null reference there is a bug by the caller. This becomes an `ErrorValue`.
The generic entry boxes different kinds of data. There, a null reference is legitimate data. `ofNullable` always treats
null as the null state:

```java
Value<String> text = Value.of((String) null);        // ErrorValue — the typed overload asserts a String
Value<Object> data = Value.of((Object) null);        // NullValue — the generic entry boxes anything
Value<String> maybe = Value.ofNullable((String) null); // NullValue — null is possible and means "null"
```

## Building an error yourself

Use `Value.errorOf` and `Value.errorMessage` to create errors. Both methods name the expected type. This helps a
consumer know what kind of data the slot was supposed to hold:

```java
Value<Integer> failed = Value.errorOf(new IllegalStateException("quota exceeded"), Integer.class);
Value<Integer> refused = Value.errorMessage("quota exceeded", Integer.class);
refused.errorMessage();                              // Optional["quota exceeded"]
failed.equals(refused);                              // true — equality is by throwable class, message and expected type
```

## Unsupported: the request, not the value

An `UnsupportedValue` means the request cannot be served. For example, no conversion exists for the type pair, or the
value does not have the operation. Trying again with different data will not help. It is not an error: `error()` is
empty, `onError` never runs, but `recover` still works:

```java
Value<Integer> cannot = Value.of(UUID.randomUUID()).convertTo(Integer.class);
cannot.isUnsupported();                              // true
cannot.isError();                                    // false
cannot.error();                                      // Optional.empty
cannot.recover(0);                                   // Value.of(0) — recover applies to it as to an error
```

## Choosing

**`ErrorValue` or `UnsupportedValue`.** An `ErrorValue` means _this value_ was refused. This happens if the text is bad,
a conversion would lose data, or a lookup failed. Another value might still work. An `UnsupportedValue` means _the
request_ cannot be served. In this case, take a different path.

To make an `ErrorValue`, use `Value.errorOf(throwable, Type.class)` if you have the cause. Use
`Value.errorMessage(text, Type.class)` if you only have a text message. To make an `UnsupportedValue`, use
`Value.unsupported(reason, Type.class)`. All three methods will throw an `IllegalArgumentException` if the input is null
or blank. A missing reason is a bug in the code, not a problem with the data.

**Which null.** Use `Value.ofNullable(x)` if null is possible and means "null". `Value.of((Object) null)` also results
in null, but only through the generic entry. The typed overloads will turn a null reference into an `ErrorValue` because
the static type promised a value would be there.

You can learn how to recover from both states in [Transform and recover](transform-and-recover.md).
