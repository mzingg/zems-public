# Versions

A version carries its dialect: SemVer 2.0.0, JDK version strings (`Runtime.Version`), or JPMS module versions
(`ModuleDescriptor.Version`). It uses the rules of that dialect to parse, sort, and compare versions. Precedence is a
separate question from equality. Two different dialects never compare:

```java
Value<Version> need = Value.versionOf("1.0.0", VersionDialect.SEMVER);
Value<Version> have = Value.versionOf("1.4.0-rc.1+build.7", VersionDialect.SEMVER);
Value<Version> rc = Value.versionOf("1.0.0-rc.1", VersionDialect.SEMVER);

Versions.atLeast(have, need);   // Value.of(true) — SemVer precedence, build metadata ignored
Versions.atLeast(rc, need);     // Value.of(false) — a pre-release sorts before its release

Value.versionOf("1.4", VersionDialect.SEMVER); // ErrorValue "Invalid SemVer version '1.4': expected MAJOR.MINOR.PATCH"
Value.versionOf("1.4", VersionDialect.MODULE); // a version — JPMS accepts it, and 1.4 equals 1.4.0 there

Versions.atLeast(have, Value.versionOf("1.0", VersionDialect.MODULE));
// UnsupportedValue "Cannot compare a SemVer version with a JPMS module version: dialects differ"

have.unbox().toString();                                              // "semver:1.4.0-rc.1+build.7" — the qualified form
Value.qualifiedVersionOf("semver:1.4.0-rc.1+build.7").equals(have);   // true — the string alone parses back
```

## Choosing

**Which dialect.** Use `SEMVER` for anything you publish and compare using SemVer 2.0.0 rules. In this mode, a
pre-release sorts before its release, and build metadata is ignored. Use `JDK` for `java.version`-shaped strings, where
the JDK's own `Runtime.Version` rules hold. Use `MODULE` for JPMS module versions, where `1.4` is the same as `1.4.0`.
The set of dialects is closed. A plain string does not name a dialect, so there is no `versionOf(String)` without one.

**`equals` or `Versions.atLeast`.** `equals` checks if two versions are the same under their dialect.
`Versions.atLeast(have, need)` and `Versions.comparePrecedence(left, right)` check their order. They return a `Value`:
`Value.of(true)`, `Value.of(false)`, or an `UnsupportedValue` if the dialects are different. An `UnsupportedValue` means
the question has no answer, not a wrong one.

**Qualified or bare text.** The qualified form `semver:1.4.0` is the result of `Version.toString()`. This is the wire
form and is what `Value.qualifiedVersionOf(String)` parses. Use this when the text must carry its own dialect. Bare text
like `1.4.0` is what `convertTo(String.class)` produces and what `versionOf(text, dialect)` reads. Use this when you
already know the dialect from the context.
