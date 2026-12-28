# Setup

This library needs JDK 25 or a newer version. It has no runtime dependencies.

Add the dependency:

```xml
<dependency>
  <groupId>dev.zems.lib</groupId>
  <artifactId>value</artifactId>
  <version>0.1.0</version>
</dependency>
```

If you use a named module, require the library:

```java
requires dev.zems.lib.value;
```

Add the test-support module for testing. It brings AssertJ:

```xml
<dependency>
  <groupId>dev.zems.lib</groupId>
  <artifactId>value_test_support</artifactId>
  <version>0.1.0</version>
  <scope>test</scope>
</dependency>
```

In a named test module, require the test-support module:

```java
requires dev.zems.lib.value.junit;
```

This module has the test tools (`ValueAssertions`, `RoundTripFormatHarness`). You can learn how to use them in
[Testing with ValueAssertions](testing.md).

Before you update to a newer version, read the [release notes](https://github.com/mzingg/zems-public/releases).

Go to [Getting started](getting-started.md) to begin.
