# JSON Documents

Use `Value.parseJson` for JSON that is data rather than a typed record graph, such as a thread dump, a GeoJSON file, or
a benchmark result. It turns strict RFC 8259 text into a `Value<JsonValue>`. This is one JSON document value, and you
read it like any other value. Nothing here throws on data. If there is a parse error, it returns an `ErrorValue` with
the line and column. A JSON `null` becomes `Value.nullValue()`. You can use `navigate()` to move through members and
elements. It carries the first failure, with its path and location, to the exit:

```java
Value<JsonValue> root = Value.parseJson("""
    {"service": "tree-browser", "ports": [8080, 8443], "tls": {"enabled": true}, "region": null}""");

root.navigate().get("service").convertTo(String.class);        // Value.of("tree-browser")
root.navigate().get("ports").get(1).convertTo(Integer.class);  // Value.of(8443)
root.navigate().get("tls").get("enabled").value();             // Value.jsonOf(true)
root.navigate().get("region").value();                         // Value.nullValue() — a JSON null is the null marker

root.navigate().get("ports").get(2).value();
// ErrorValue: $.ports: index 2 is out of range for an array of 2 elements (line 1, column 38)
root.navigate().get("tls").get("enabled").get("x").convertTo(Integer.class);
// ErrorValue<Integer>: $.tls.enabled: cannot step to member 'x' of a boolean (line 1, column 71)

Value.parseJson("{\"a\": 1,}");
// ErrorValue: cannot parse the JSON at line 1, column 9 ($): the object ends with a trailing comma, which JSON does
//   not allow; remove the comma
```

## Numbers keep their text

Numbers use `convertTo` like other values. The conversion is lossless for each value, and the digits decide this. It
answers at once, however large the exponent is:

```java
Navigator numbers = Value.parseJson("[123.0, 345.6, 1e999999999999, 3.14159265358979323846]").navigate();

numbers.get(0).convertTo(Integer.class);     // Value.of(123) — whole, so it converts
numbers.get(1).convertTo(Integer.class);
// ErrorValue: Cannot convert JsonNumber to Integer: 345.6 is not a whole number
numbers.get(1).convertTo(BigDecimal.class);  // 345.6 — every digit
numbers.get(2).convertTo(Long.class);
// ErrorValue, at once: Cannot convert JsonNumber to Long: 1e999999999999 overflows Long
numbers.get(3).convertTo(Double.class);      // Value.of(3.141592653589793) — the nearest double
numbers.get(3).value().toString();           // 3.14159265358979323846 — the text as written
```

## Building a document

Use the overloaded `Value.jsonOf` to build documents. It only accepts `Value<JsonValue>` members. A member that is not
JSON does not compile, and `jsonOf` never parses a `String`. For example, `jsonOf("1815")` creates the JSON string
`"1815"`. Built and parsed documents are compared by value. Numbers are compared numerically, and objects are compared
regardless of member order. They are output in member order. Use `JsonText` to get the indented version:

```java
var members = new LinkedHashMap<String, Value<JsonValue>>();
members.put("name", Value.jsonOf("Ada"));
members.put("born", Value.jsonOf(1815));
members.put("tags", Value.jsonOf(List.of(Value.jsonOf("math"), Value.jsonOf("engines"))));
Value<JsonValue> doc = Value.jsonOf(members);
Value.jsonOf(List.of(Value.jsonOf("math"), Value.of(42)));   // does not compile: a Value<Integer> is not a JSON member

doc.toString();                // {"name":"Ada","born":1815,"tags":["math","engines"]}
JsonText.indented(doc, "  ");  // Value<String>: the same document, one member per line, indented two spaces
doc.equals(Value.parseJson("{\"tags\":[\"math\",\"engines\"],\"born\":1815.0,\"name\":\"Ada\"}"));  // true
Value.jsonOf("1815").equals(Value.jsonOf(1815));  // false — "1815" is the JSON string, never parsed as a number
```

## The kind at compile time

Use `navigate()` to get into the structure. JSON is one record branch of the sealed `Value` family, and its component is
the engine value. If you need to know the kind at compile time, you can use a record pattern with a nested engine
pattern to reach any kind in one step. Use `unbox()` to get the engine value itself. Nothing is copied or wrapped at
each level:

```java
String kind = switch (doc) {
  case JsonDocumentValue(JsonObject _) -> "object";
  case JsonDocumentValue(JsonArray _) -> "array";
  case JsonDocumentValue _ -> "leaf";
  case NullValue<?> _ -> "null";
  default -> "broken";
};                                     // "object"

JsonValue engine = doc.unbox();        // the engine value, not a copy
engine.get("tags").get(0).asString();  // "math" — the engine's own accessors, which throw on a missing member or kind

Value.urlOf("https://zems.dev").navigate().get("host").value();  // UnsupportedValue: UrlValue is not navigable
```

## Choosing

**`Value.parseJson` or `ValueIo`.** Use `parseJson` when the JSON is data that you read by path and convert leaf by
leaf. This can be a file from another tool, or a payload whose shape you do not own. Use `ValueIo` when the JSON is the
wire form of your own records. A descriptor gives it its type, and it is read back as the record
([Marshalling with ValueIo](marshalling.md)). These are two different parsers with different jobs.

**`navigate()`, a record pattern, or `unbox()`.** Use `navigate()` to follow a path into the structure that may fail
anywhere. It carries the first failure to the exit, with path, line, and column. Nothing throws. Use a record pattern
(`case JsonDocumentValue(JsonObject o)`) if the kind must be known at compile time. Use `unbox()` when you pass the
engine value to code that uses this engine's own API. The accessors of the engine value throw if a member is missing or
the kind is wrong, like the JDK's will.

**Strings and numbers.** `jsonOf(String)` always makes a JSON string, so `jsonOf("1815")` will always be a string and
never a number. To make a number, use a `long`, `double`, `BigInteger`, or `BigDecimal`. To read a number, use
`convertTo` with the type you want. `Integer.class` refuses a fraction or an overflow. `BigDecimal.class` keeps every
digit. `Double.class` gives you the closest double value.

The engine mirrors the JDK's Simple JSON API. Check the direction page to see what the swap will mean for your imports:
[Simple JSON API](jdk-directions.md#simple-json-api-a-mirror-of-its-surface).
