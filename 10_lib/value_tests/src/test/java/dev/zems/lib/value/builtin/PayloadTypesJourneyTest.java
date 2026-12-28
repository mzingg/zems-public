package dev.zems.lib.value.builtin;

import static dev.zems.lib.value.junit.ValueAssertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.zems.lib.common.junit.JourneyTest;
import dev.zems.lib.value.Quantity;
import dev.zems.lib.value.TypeName;
import dev.zems.lib.value.Units;
import dev.zems.lib.value.Value;
import dev.zems.lib.value.Version;
import dev.zems.lib.value.VersionDialect;
import dev.zems.lib.value.junit.RoundTripFormatHarness;
import dev.zems.lib.value.valueio.descriptor.BuiltinTypeDescriptors;
import dev.zems.lib.value.valueio.descriptor.TypeDescriptor;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Currency;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

@DisplayName("Payload types — Quantity, Version and TypeName are created only through Value")
class PayloadTypesJourneyTest {

  private static final Currency EUR = Currency.getInstance("EUR");
  private static final String QUANTITY_NAME = "dev.zems.lib.value.Quantity";
  private static final String VERSION_NAME = "dev.zems.lib.value.Version";
  private static final String TYPE_NAME_NAME = "dev.zems.lib.value.TypeName";

  static Stream<RoundTripFormatHarness.Format> formats() {
    return RoundTripFormatHarness.all();
  }

  static Stream<WrittenCase> writtenCases() {
    return RoundTripFormatHarness.all().flatMap(format ->
      Stream.of(
        written(
          format,
          Value.measurableOf("4.50 EUR/kg"),
          BuiltinTypeDescriptors.QUANTITY,
          QUANTITY_NAME,
          "4.50 EUR/kg"
        ),
        written(
          format,
          Value.qualifiedVersionOf("semver:1.0.0"),
          BuiltinTypeDescriptors.VERSION,
          VERSION_NAME,
          "semver:1.0.0"
        ),
        written(
          format,
          Value.qualifiedVersionOf("semver:1.0.0"),
          BuiltinTypeDescriptors.VERSION_SEMVER,
          VERSION_NAME + ":semver",
          "semver:1.0.0"
        ),
        written(
          format,
          Value.qualifiedVersionOf("jdk:25.0.4.1+1"),
          BuiltinTypeDescriptors.VERSION_JDK,
          VERSION_NAME + ":jdk",
          "jdk:25.0.4.1+1"
        ),
        written(
          format,
          Value.qualifiedVersionOf("jpms:1.0"),
          BuiltinTypeDescriptors.VERSION_MODULE,
          VERSION_NAME + ":jpms",
          "jpms:1.0"
        ),
        written(
          format,
          Value.typeOf("java.util.Map$Entry"),
          BuiltinTypeDescriptors.TYPE_NAME,
          TYPE_NAME_NAME,
          "java.util.Map$Entry"
        )
      )
    );
  }

  static Stream<BadTextCase> badTextCases() {
    return RoundTripFormatHarness.all().flatMap(format ->
      Stream.of(
        bad(format, BuiltinTypeDescriptors.TYPE_NAME, TYPE_NAME_NAME, "", "Invalid type name: "),
        bad(format, BuiltinTypeDescriptors.TYPE_NAME, TYPE_NAME_NAME, "   ", "Invalid type name:    "),
        bad(format, BuiltinTypeDescriptors.TYPE_NAME, TYPE_NAME_NAME, "a b", "Invalid type name: a b"),
        bad(format, BuiltinTypeDescriptors.VERSION, VERSION_NAME, "", "Version text must not be null or empty"),
        bad(
          format,
          BuiltinTypeDescriptors.VERSION,
          VERSION_NAME,
          "npm:1",
          "Invalid qualified version 'npm:1': expected <symbol>:<version> with symbol semver, jdk or jpms"
        ),
        bad(
          format,
          BuiltinTypeDescriptors.VERSION,
          VERSION_NAME,
          "semver:1.0",
          "Invalid SemVer version '1.0': expected MAJOR.MINOR.PATCH"
        ),
        bad(
          format,
          BuiltinTypeDescriptors.VERSION_SEMVER,
          VERSION_NAME + ":semver",
          "semver:1.0",
          "Invalid SemVer version '1.0': expected MAJOR.MINOR.PATCH"
        ),
        bad(
          format,
          BuiltinTypeDescriptors.QUANTITY,
          QUANTITY_NAME,
          "5 furlong",
          "Invalid quantity '5 furlong': unknown unit symbol 'furlong'"
        )
      )
    );
  }

  @Test
  @JourneyTest(speakingId = "payload-types-behind-value", acceptance = "quantity")
  @DisplayName("Quantity offers no public way in, and Value.measurableOf creates the same quantity")
  void quantityIsCreatedOnlyThroughValue() {
    assertThat(Quantity.class.getConstructors()).isEmpty();
    assertThat(publicStaticMethodNames(Quantity.class)).isEmpty();
    assertThat(Value.measurableOf("4.50 EUR/kg")).isEqualTo(
      Value.of(new BigDecimal("4.50"), Units.currency(EUR).divide(Units.KILOGRAM))
    );
  }

  @Test
  @JourneyTest(speakingId = "payload-types-behind-value", acceptance = "version")
  @DisplayName("Version offers no public way in, and both Value factories create the same version")
  void versionIsCreatedOnlyThroughValue() {
    assertThat(Version.class.getConstructors()).isEmpty();
    assertThat(publicStaticMethodNames(Version.class)).isEmpty();
    Value<Version> fromText = Value.versionOf("1.0.0", VersionDialect.SEMVER);
    assertThat(fromText).isEqualTo(Value.qualifiedVersionOf("semver:1.0.0"));
    assertThat(fromText.unbox().toString()).isEqualTo("semver:1.0.0");
  }

  @Test
  @JourneyTest(speakingId = "payload-types-behind-value", acceptance = "typename")
  @DisplayName("TypeName has no public static method, and Value.typeOf creates equal type names")
  void typeNamesAreCreatedThroughValue() {
    assertThat(publicStaticMethodNames(TypeName.class)).isEmpty();

    TypeName fromText = Value.typeOf("java.util.Map$Entry").unbox();
    TypeName fromClass = Value.typeOf(Map.Entry.class).unbox();

    assertThat(fromText).isEqualTo(fromClass).hasSameHashCodeAs(fromClass);
    assertThat(fromText.name()).isEqualTo("java.util.Map$Entry");
    assertThat(fromText.toString()).isEqualTo("java.util.Map$Entry");
  }

  @Test
  @JourneyTest(speakingId = "payload-types-behind-value", acceptance = "parts")
  @DisplayName("code outside the value package reads the parts of each payload")
  void thePartsStayReadable() {
    Quantity quantity = Value.measurableOf("5 m").unbox();
    Version version = Value.qualifiedVersionOf("semver:1.0.0").unbox();
    TypeName typeName = Value.typeOf(String.class).unbox();

    assertThat(quantity.magnitude()).isEqualTo(new BigDecimal("5"));
    assertThat(quantity.unit()).isEqualTo(Units.METRE);
    assertThat(version.dialect()).isEqualTo(VersionDialect.SEMVER);
    assertThat(version.text()).isEqualTo("1.0.0");
    assertThat(typeName.name()).isEqualTo("java.lang.String");
  }

  @ParameterizedTest(name = "{0}")
  @MethodSource("writtenCases")
  @JourneyTest(speakingId = "payload-types-behind-value", acceptance = "wire")
  @DisplayName("each payload is written as the same bytes as its text")
  void thePayloadIsWrittenAsItsText(WrittenCase written) {
    assertThat(written.payloadBytes()).isEqualTo(written.textBytes());
  }

  @ParameterizedTest(name = "{0}")
  @MethodSource("badTextCases")
  @JourneyTest(speakingId = "payload-types-behind-value", acceptance = "wire")
  @DisplayName("bad text in a record component, a raw position, throws IllegalArgumentException")
  void badTextInARawPositionThrows(BadTextCase badText) {
    byte[] wire = badText.format().write(Value.of(new Holder<>(badText.text())), holderOf(textNamed(badText.name())));
    var reading = holderOf(badText.descriptor());

    assertThatThrownBy(() -> badText.format().read(wire, reading))
      .isExactlyInstanceOf(IllegalArgumentException.class)
      .hasMessage(badText.message());
  }

  @ParameterizedTest(name = "{0}")
  @MethodSource("formats")
  @JourneyTest(speakingId = "payload-types-behind-value", acceptance = "wire")
  @DisplayName("a bad quantity text in a list is an ErrorValue for that element")
  void aBadQuantityInAListIsAnErrorValue(RoundTripFormatHarness.Format format) {
    byte[] wire = format.write(
      Value.listOf("5 m", "5 furlong"),
      TypeDescriptor.ofList("quantities", textNamed(QUANTITY_NAME))
    );

    Value<List<Value<Quantity>>> read = format.read(
      wire,
      TypeDescriptor.ofList("quantities", BuiltinTypeDescriptors.QUANTITY)
    );

    assertThat(read.unbox()).hasSize(2);
    assertThat(read.unbox().getFirst()).isEqualTo(Value.of(5, Units.METRE));
    assertThat(read.unbox().getLast())
      .isError()
      .hasErrorMessage("Invalid quantity '5 furlong': unknown unit symbol 'furlong'")
      .hasExpectedTypeName(QUANTITY_NAME);
  }

  private static List<String> publicStaticMethodNames(Class<?> type) {
    return Arrays.stream(type.getMethods())
      .filter(method -> Modifier.isStatic(method.getModifiers()))
      .map(Method::getName)
      .toList();
  }

  private static <T> WrittenCase written(
    RoundTripFormatHarness.Format format,
    Value<T> value,
    TypeDescriptor<T> descriptor,
    String name,
    String text
  ) {
    return new WrittenCase(
      format.name() + " " + name,
      format.write(value, descriptor),
      format.write(Value.of(text), textNamed(name))
    );
  }

  private static BadTextCase bad(
    RoundTripFormatHarness.Format format,
    TypeDescriptor<?> descriptor,
    String name,
    String text,
    String message
  ) {
    return new BadTextCase(format, descriptor, name, text, message);
  }

  private static TypeDescriptor<String> textNamed(String descriptorName) {
    return TypeDescriptor.of(
      descriptorName,
      String.class,
      reader -> reader.readString(0, "value"),
      (writer, text) -> writer.writeString(0, "value", text)
    );
  }

  @SuppressWarnings("unchecked")
  private static <W> TypeDescriptor<Holder<W>> holderOf(TypeDescriptor<W> component) {
    Class<Holder<W>> holderClass = (Class<Holder<W>>) (Class<?>) Holder.class;
    return TypeDescriptor.of(
      "holder",
      holderClass,
      reader -> new Holder<>(reader.readRecord(0, "component", component)),
      (writer, holder) -> writer.writeRecord(0, "component", component, holder.component())
    );
  }

  record Holder<W>(W component) {}

  record WrittenCase(String label, byte[] payloadBytes, byte[] textBytes) {
    @Override
    public String toString() {
      return label;
    }
  }

  record BadTextCase(
    RoundTripFormatHarness.Format format,
    TypeDescriptor<?> descriptor,
    String name,
    String text,
    String message
  ) {
    @Override
    public String toString() {
      return format.name() + " " + name + " '" + text + "'";
    }
  }
}
