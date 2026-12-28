package dev.zems.lib.value;

import java.util.Objects;

/**
 * A symbolic Java type name, the payload of a {@link dev.zems.lib.value.builtin.TypeValue}. Construct through
 * {@link Value#typeOf(String)} or {@link Value#typeOf(Class)}: the canonical constructor is public only because records
 * require it.
 *
 * <p>
 * The canonical form is what {@link Class#getName()} yields for top-level classes, nested classes
 * ({@code Outer$Inner}) and primitives: dot-separated Java identifiers. Array and hidden class names have no such form.
 * The name is never resolved to a {@code Class}.
 */
public record TypeName(String name) {
  public TypeName {
    Objects.requireNonNull(name, "Type name must not be null");
    if (!isQualifiedName(name)) {
      throw new IllegalArgumentException("Invalid type name: " + name);
    }
  }

  static boolean isQualifiedName(String candidate) {
    if (candidate == null || candidate.isEmpty()) {
      return false;
    }
    int segmentLength = 0;
    for (int i = 0; i < candidate.length(); i++) {
      char c = candidate.charAt(i);
      if (c == '.') {
        if (segmentLength == 0) {
          return false;
        }
        segmentLength = 0;
        continue;
      }
      boolean wellFormed = segmentLength == 0 ? Character.isJavaIdentifierStart(c) : Character.isJavaIdentifierPart(c);
      if (!wellFormed) {
        return false;
      }
      segmentLength++;
    }
    return segmentLength > 0;
  }

  /** The bare name, not the record form. */
  @Override
  public String toString() {
    return name;
  }
}
