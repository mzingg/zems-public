package dev.zems.lib.value.valueio.descriptor;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/**
 * Per-slot overrides applied inside a {@link StructuredTypeDescriptor#withSlot} lambda, for example
 * {@code descriptor.withSlot("age", s -> s.aliases("years").defaultValue(0))}.
 */
public final class SlotConfigurer<T> {

  private List<String> aliases;
  private T defaultValue;
  private TypeDescriptor<T> descriptor;

  SlotConfigurer(SlotSpec<T> source) {
    this.aliases = source.aliases();
    this.defaultValue = source.defaultOrNull();
    this.descriptor = source.descriptor();
  }

  /**
   * Other names tried on read after the primary name, in order. Both formats read an ordinary slot by its id. An alias
   * therefore has an effect only in JSON and only if it is a reserved name, which starts with {@code $} or {@code __}.
   */
  public SlotConfigurer<T> aliases(String... aliases) {
    Objects.requireNonNull(aliases, "aliases must not be null");
    this.aliases = List.copyOf(Arrays.asList(aliases));
    return this;
  }

  /**
   * Makes the slot optional, read as {@code defaultValue} when the wire does not have it; {@code null} makes it
   * required.
   */
  public SlotConfigurer<T> defaultValue(T defaultValue) {
    this.defaultValue = defaultValue;
    return this;
  }

  public SlotConfigurer<T> descriptor(TypeDescriptor<T> descriptor) {
    this.descriptor = Objects.requireNonNull(descriptor, "descriptor must not be null");
    return this;
  }

  SlotSpec<T> applyTo(SlotSpec<T> source) {
    return new SlotSpec<>(
      source.id(),
      source.name(),
      aliases,
      descriptor,
      defaultValue,
      source.accessor(),
      source.kind()
    );
  }
}
