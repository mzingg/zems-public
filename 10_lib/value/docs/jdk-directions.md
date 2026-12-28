# JDK Directions and the Position of This Library

The value library follows three OpenJDK directions. This way, their features can be adopted as they land: Project
Valhalla, the "Towards Better Serialization" design note, and the Simple JSON API. None of these are in JDK 25, which is
the lowest version this library supports. This page explains what each direction gives you on JDK 25 today. It also
explains what changes for your code when the JDK feature arrives.

- [Project Valhalla](#project-valhalla-values-without-identity) — JEP 401 · value objects · Preview in JDK 28
- [Better Serialization](#towards-better-serialization-declared-not-reflected) — Design note · 2019 · No JEP yet
- [Simple JSON API](#simple-json-api-a-mirror-of-its-surface) — JEP 540 · jdk.incubator.json · Incubator in JDK 28

JDK status checked on 2026-10-24.

## Project Valhalla: values without identity

[Project Valhalla](https://openjdk.org/projects/valhalla/) adds value objects to Java. These objects do not have an
identity. You can only tell them apart by their field values. [JEP 401](https://openjdk.org/jeps/401) brings them to JDK
28 as a preview feature. You must use `--enable-preview` to use them in JDK 28. They do not exist in JDK 25.

**On JDK 25.** The library's own value types are immutable and carry no identity semantics. They are records or final
classes with only final fields. Records are the on-ramp. Data that flows through the library should be a record whenever
possible. JEP 401 says a record is a good candidate for a value class.

**When value classes land.** With JEP 401, you can add the `value` modifier to a final class with only final fields.
This change is binary-compatible. The library intends to adopt it without changing its API once the feature is final and
reaches the library's minimum JDK version. This is a design intent, not a guarantee. It holds as long as the feature
keeps the rules JEP 401 describes today.

**What your code avoids to stay ready.** For a value object, JEP 401 changes three things that work today:

- `==` compares field values, not references. Compare values with `equals` or `isEquivalentTo`, never with `==`.
- You cannot synchronise on a value object. The code will fail to compile if the static type is a value class. It will
  throw an `IdentityException` at run time otherwise. Never use a value as a lock.
- `System.identityHashCode` uses the field values. Do not use identity hash codes or an `IdentityHashMap` to tell values
  apart. Do not use a value as a key in a `WeakHashMap` or as the target of a weak reference. JEP 401 rules both out for
  value objects.

## Towards Better Serialization: declared, not reflected

["Towards Better Serialization"](https://openjdk.org/projects/amber/design-notes/towards-better-serialization) is an
exploratory design note by Brian Goetz (2019). It is not a JEP and not a plan for a release. It suggests that a class
should declare its own serial form. It proposes using `@Serializer` and `@Deserializer` members and an `open` modifier.
It also suggests that the serial form should be separate from the byte encoding.

**On JDK 25.** The library already works this way. A type defines its wire shape in a `TypeDescriptor`. These are read
and write functions kept in a `public static final TypeDescriptor<T> DESCRIPTOR` field. Records and enums get this
without any extra code. The descriptor never reflects over fields. The same descriptor works for both binary and JSON
formats.

**If the proposal becomes a feature.** The `DESCRIPTOR` convention maps onto the proposed `@Serializer`/`@Deserializer`
annotations and the `open` modifier. The library intends to follow. However, there is no JEP yet, so there are no
promises about the shape or the timing.

## Simple JSON API: a mirror of its surface

[JEP 540](https://openjdk.org/jeps/540) adds a small JSON API to the JDK. It includes `JsonValue` and its types:
`JsonObject`, `JsonArray`, `JsonString`, `JsonNumber`, `JsonBoolean`, and `JsonNull`. You use `Json.parse` to read them.
It will arrive in JDK 28 as the incubator module `jdk.incubator.json`.

**On JDK 25.** The library's JSON engine mirrors that surface under the same type names. JSON documents can therefore be
used as values now, with the same API you will see in the JDK.

**When the JDK's API is final.** The library intends to replace its engine with the JDK's own API once that API is final
and reaches the library's minimum JDK version. The intent is that you will only need to change your imports of engine
types. You will change them from the library's package to the JDK's package, but your actual code should stay the same.
Whether this works depends on the final design of the JDK's API.
