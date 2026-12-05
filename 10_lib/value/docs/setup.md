# Setup

The library runs on JDK 25 or newer and has no runtime dependencies.

Add the dependency:

```xml
<dependency>
  <groupId>dev.zems.lib</groupId>
  <artifactId>value</artifactId>
  <version>0.0.16</version>
</dependency>
```

In a named module, require it:

```java
requires dev.zems.lib.value;
```

For tests, add the test-support module; it brings AssertJ:

```xml
<dependency>
  <groupId>dev.zems.lib</groupId>
  <artifactId>value_test_support</artifactId>
  <version>0.0.16</version>
  <scope>test</scope>
</dependency>
```

In a named test module, require it:

```java
requires dev.zems.lib.value.junit;
```

It holds the test helpers (`ValueAssertions`, `RoundTripFormatHarness`), which
[Testing with ValueAssertions](testing.md) shows.

Continue with [Getting started](getting-started.md).
