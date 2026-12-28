package dev.zems.lib.value;

import static dev.zems.lib.value.junit.ValueAssertions.assertThat;

import dev.zems.lib.common.junit.JourneyTest;
import dev.zems.lib.value.valueio.descriptor.TypeDescriptor;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.Timeout.ThreadMode;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@DisplayName("Equivalence of values: the same meaning, however it is written")
class ValueEquivalenceJourneyTest {

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "api")
  @DisplayName("every value group against every other: same answer both ways, true for an equal copy")
  void everyValueGroupAnswersBothWaysWithoutThrowing() {
    List<Value<?>> values = samples();
    List<Value<?>> copies = samples();

    for (int i = 0; i < values.size(); i++) {
      for (int k = 0; k < copies.size(); k++) {
        if (i == k) {
          assertEquivalent(values.get(i), copies.get(k));
        } else {
          assertNotEquivalent(values.get(i), copies.get(k));
        }
      }
      assertThat(values.get(i)).isNotEquivalentTo(null);
    }
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "prefix")
  @DisplayName("5 kg is 5000 g, 1 KiB is 1024 B, 1 kN is 1000 N, and the sign counts")
  void resolvedPrefixesGiveTheSameAmount() {
    assertEquivalent(quantity("5 kg"), quantity("5000 g"));
    assertEquivalent(quantity("1 KiB"), quantity("1024 B"));
    assertEquivalent(quantity("1 kN"), quantity("1000 N"));
    assertEquivalent(quantity("-5 kg"), quantity("-5000 g"));
    assertNotEquivalent(quantity("-5 kg"), quantity("5000 g"));
    assertNotEquivalent(quantity("5 kg"), quantity("5001 g"));
  }

  @ParameterizedTest(name = "1 {0}{1} is {2} {1}")
  @CsvSource({
    "q, m, 1E-30",
    "r, m, 1E-27",
    "y, m, 1E-24",
    "z, m, 1E-21",
    "a, m, 1E-18",
    "f, m, 1E-15",
    "p, m, 1E-12",
    "n, m, 1E-9",
    "μ, m, 1E-6",
    "m, m, 1E-3",
    "c, m, 1E-2",
    "d, m, 1E-1",
    "da, m, 1E+1",
    "h, m, 1E+2",
    "k, m, 1E+3",
    "M, m, 1E+6",
    "G, m, 1E+9",
    "T, m, 1E+12",
    "P, m, 1E+15",
    "E, m, 1E+18",
    "Z, m, 1E+21",
    "Y, m, 1E+24",
    "R, m, 1E+27",
    "Q, m, 1E+30",
    "Ki, B, 1024",
    "Mi, B, 1048576",
    "Gi, B, 1073741824",
    "Ti, B, 1099511627776",
    "Pi, B, 1125899906842624",
    "Ei, B, 1152921504606846976",
    "Zi, B, 1180591620717411303424",
    "Yi, B, 1208925819614629174706176",
    "Ri, B, 1237940039285380274899124224",
    "Qi, B, 1267650600228229401496703205376",
  })
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "prefix")
  @DisplayName("every prefix is the written-out number")
  void everyPrefixIsTheWrittenOutNumber(String prefix, String unit, String number) {
    assertEquivalent(quantity("1 " + prefix + unit), quantity(number + " " + unit));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "multiple")
  @DisplayName("minute, hour, day, tonne, byte and litre are fixed multiples")
  void fixedMultiplesResolveToTheirBaseUnit() {
    assertEquivalent(quantity("1 min"), quantity("60 s"));
    assertEquivalent(quantity("1 h"), quantity("3600 s"));
    assertEquivalent(quantity("1 d"), quantity("86400 s"));
    assertEquivalent(quantity("1 t"), quantity("1000000 g"));
    assertEquivalent(quantity("1 B"), quantity("8 bit"));
    assertEquivalent(quantity("1 L"), quantity("1 dm^3"));
    assertEquivalent(quantity("1 h"), quantity("60 min"));
    assertEquivalent(quantity("1 mL"), quantity("1 cm^3"));
    assertNotEquivalent(quantity("1 d"), quantity("23 h"));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "compound")
  @DisplayName("each part of a compound unit is resolved with its exponent")
  void eachPartOfACompoundUnitIsResolved() {
    assertEquivalent(quantity("3.6 km/h"), quantity("1 m/s"));
    assertEquivalent(quantity("4.50 EUR/kg"), quantity("0.0045 EUR/g"));
    assertEquivalent(quantity("1 mm/m"), quantity("1 g/kg"));
    assertEquivalent(quantity("1 km^2"), quantity("1000000 m^2"));
    assertNotEquivalent(quantity("1 km^2"), quantity("1000 m^2"));
    assertNotEquivalent(quantity("1 m/s"), quantity("1 m*s"));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "distinct")
  @DisplayName("other named units and different currencies never match")
  void otherNamedUnitsStandForThemselves() {
    assertNotEquivalent(quantity("1 Hz"), quantity("1 Bq"));
    assertNotEquivalent(quantity("1 Gy"), quantity("1 Sv"));
    assertNotEquivalent(quantity("1 J"), quantity("1 N*m"));
    assertNotEquivalent(quantity("0 °C"), quantity("273.15 K"));
    assertNotEquivalent(quantity("1 EUR"), quantity("1 USD"));
    assertNotEquivalent(quantity("0 EUR"), quantity("0 USD"));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "zero")
  @DisplayName("zero quantities need units that resolve to the same unit")
  void zeroQuantitiesNeedTheSameResolvedUnit() {
    assertEquivalent(quantity("0 kg"), quantity("0 g"));
    assertEquivalent(quantity("0.00 h"), quantity("0 s"));
    assertNotEquivalent(quantity("0 m"), quantity("0 s"));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "number")
  @DisplayName("the eight number types compare as exact numbers")
  void theSameNumberInAnyOfTheEightTypesIsEquivalent() {
    List<Value<?>> fortyTwos = List.of(
      Value.of((byte) 42),
      Value.of((short) 42),
      Value.of(42),
      Value.of(42L),
      Value.bigIntegerOf(42L),
      Value.of(42.0f),
      Value.of(42.0d),
      Value.bigDecimalOf("42")
    );

    for (Value<?> one : fortyTwos) {
      for (Value<?> other : fortyTwos) {
        assertEquivalent(one, other);
      }
      assertNotEquivalent(one, Value.of(43));
    }
    assertEquivalent(Value.bigDecimalOf("1.0"), Value.bigDecimalOf("1.00"));
    assertEquivalent(Value.of(0.5d), Value.bigDecimalOf("0.5"));
    assertNotEquivalent(Value.of(0.1d), Value.bigDecimalOf("0.1"));
    assertNotEquivalent(Value.of(0.1f), Value.of(0.1d));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "nonfinite")
  @DisplayName("NaN matches NaN, infinities match by sign, 0.0 matches -0.0")
  void nanInfinitiesAndSignedZero() {
    assertEquivalent(Value.of(Double.NaN), Value.of(Double.NaN));
    assertEquivalent(Value.of(Float.NaN), Value.of(Double.NaN));
    assertEquivalent(Value.of(Float.POSITIVE_INFINITY), Value.of(Double.POSITIVE_INFINITY));
    assertEquivalent(Value.of(Float.NEGATIVE_INFINITY), Value.of(Double.NEGATIVE_INFINITY));
    assertNotEquivalent(Value.of(Double.POSITIVE_INFINITY), Value.of(Double.NEGATIVE_INFINITY));
    assertNotEquivalent(Value.of(Double.NaN), Value.of(Double.POSITIVE_INFINITY));
    assertNotEquivalent(Value.of(Double.NaN), Value.of(0));
    assertNotEquivalent(Value.bigDecimalOf("1E+400"), Value.of(Double.POSITIVE_INFINITY));
    assertEquivalent(Value.of(0.0d), Value.of(-0.0d));
    assertEquivalent(Value.of(0.0f), Value.of(-0.0d));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "moment")
  @DisplayName("Instant, OffsetDateTime and ZonedDateTime compare the moment; LocalDateTime does not")
  void theThreeMomentTypesCompareTheMoment() {
    List<Value<?>> sameMoment = List.of(
      Value.timeInstantOf("2031-04-01T10:00:00Z"),
      Value.offsetDateTimeOf("2031-04-01T12:00:00+02:00"),
      Value.zonedDateTimeOf("2031-04-01T12:00:00+02:00[Europe/Berlin]")
    );
    Value<LocalDateTime> local = Value.localDateTimeOf("2031-04-01T10:00:00");

    for (Value<?> one : sameMoment) {
      for (Value<?> other : sameMoment) {
        assertEquivalent(one, other);
      }
      assertNotEquivalent(one, Value.timeInstantOf("2031-04-01T10:00:01Z"));
      assertNotEquivalent(local, one);
    }
    assertEquivalent(local, Value.localDateTimeOf("2031-04-01T10:00:00"));
    assertNotEquivalent(local, Value.localDateTimeOf("2031-04-01T12:00:00"));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "list")
  @DisplayName("lists need the same length and equivalent elements in order, at any depth")
  void listsCompareElementByElement() {
    assertEquivalent(Value.listOf(1, 2), Value.listOf(1L, 2L));
    assertNotEquivalent(Value.listOf(1, 2), Value.listOf(2L, 1L));
    assertNotEquivalent(Value.listOf(1, 2), Value.listOf(1, 2, 3));
    assertEquivalent(
      Value.listOf(Value.listOf(quantity("5 kg")), Value.listOf(quantity("1 h"))),
      Value.listOf(Value.listOf(quantity("5000 g")), Value.listOf(quantity("60 min")))
    );
    assertNotEquivalent(Value.listOf(Value.listOf(1)), Value.listOf(Value.listOf(2)));
  }

  @Test
  @Timeout(value = 10, threadMode = ThreadMode.SEPARATE_THREAD)
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "list")
  @DisplayName("a list nested 100 000 deep is compared without a stack overflow")
  void aDeeplyNestedListDoesNotOverflowTheStack() {
    var one = nested(Value.of(1), 100_000);
    var other = nested(Value.of(1L), 100_000);

    assertEquivalent(one, other);
  }

  @Test
  @Timeout(value = 10, threadMode = ThreadMode.SEPARATE_THREAD)
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "list")
  @DisplayName("a list that holds one sublist twice on every level is equivalent to itself at once")
  void aListRepeatingOneSublistIsComparedAtOnce() {
    Value<?> repeated = Value.listOf(1);
    for (int level = 0; level < 100; level++) {
      repeated = Value.listOf(repeated, repeated);
    }

    assertThat(repeated).isEquivalentTo(repeated);
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "others")
  @DisplayName("sets, maps and sorted maps answer as equals does")
  void setsAndMapsUseEquals() {
    Value<Quantity> kilograms = quantity("5 kg");
    Value<Quantity> grams = quantity("5000 g");

    assertNotEquivalent(Value.setOf(kilograms), Value.setOf(grams));
    assertNotEquivalent(Value.mapOf(Map.entry("a", kilograms)), Value.mapOf(Map.entry("a", grams)));
    assertNotEquivalent(Value.sortedMapOf(Map.entry("a", kilograms)), Value.sortedMapOf(Map.entry("a", grams)));
    assertEquivalent(Value.setOf(kilograms), Value.setOf(quantity("5 kg")));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "others")
  @DisplayName("state markers, JSON, boxed values and a CoreValue answer as equals does")
  void markersDocumentsAndWrappedObjectsUseEquals() {
    assertEquivalent(Value.nullValue(), Value.nullValue());
    assertNotEquivalent(Value.nullValue(), Value.undefined());
    assertEquivalent(Value.errorMessage("boom", String.class), Value.errorMessage("boom", String.class));
    assertNotEquivalent(Value.errorMessage("boom", String.class), Value.errorMessage("bang", String.class));
    assertEquivalent(Value.jsonOf(42L), Value.jsonOf(42L));
    assertNotEquivalent(Value.jsonOf(42L), Value.of(42L));
    assertEquivalent(Value.of(new Parcel("a")), Value.of(new Parcel("a")));
    assertNotEquivalent(Value.of(new Parcel("a")), Value.of(new Parcel("b")));
    assertEquivalent(new Tag("a"), new Tag("a"));
    assertNotEquivalent(new Tag("a"), new Tag("b"));
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "others")
  @DisplayName("a boxed Date and Timestamp answer one-sided, as their equals does")
  void aOneSidedEqualsOfAWrappedObjectIsPassedOn() {
    Value<Date> date = Value.of(new Date(0));
    Value<Timestamp> timestamp = Value.of(new Timestamp(0));

    assertThat(date).isEquivalentTo(timestamp);
    assertThat(timestamp).isNotEquivalentTo(date);
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "exact")
  @DisplayName("a factor without a finite decimal is compared exactly")
  void theComparisonNeverRounds() {
    assertEquivalent(quantity("1 m/min"), quantity("60 m/h"));
    assertNotEquivalent(quantity("1 m/min"), quantity("0.0166666666666666667 m/s"));
    assertNotEquivalent(quantity("1 m/min"), quantity("0.0166666666666666666 m/s"));
  }

  @Test
  @Timeout(value = 10, threadMode = ThreadMode.SEPARATE_THREAD)
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "extreme")
  @DisplayName("the scale Integer.MIN_VALUE in km^2147483647 is compared at once")
  void aMagnitudeAtTheSmallestScaleInAHugeUnit() {
    Unit unit = quantity("1 km^2147483647").unbox().unit();
    Value<Quantity> one = Value.of(new BigDecimal(BigInteger.ONE, Integer.MIN_VALUE), unit);
    Value<Quantity> ten = Value.of(new BigDecimal(BigInteger.TEN, Integer.MIN_VALUE + 1), unit);

    assertEquivalent(one, ten);
  }

  @Test
  @Timeout(value = 10, threadMode = ThreadMode.SEPARATE_THREAD)
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "extreme")
  @DisplayName("min^2147483647 against s^2147483647 is answered at once")
  void aHugeUnitExponentIsNotWrittenOut() {
    assertNotEquivalent(quantity("1 min^2147483647"), quantity("1 s^2147483647"));
  }

  @Test
  @Timeout(value = 10, threadMode = ThreadMode.SEPARATE_THREAD)
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "extreme")
  @DisplayName("1E+2147483647 is compared at once")
  void aHugeDecimalExponentIsNotWrittenOut() {
    Value<BigDecimal> one = Value.bigDecimalOf(BigInteger.ONE, -Integer.MAX_VALUE);
    Value<BigDecimal> ten = Value.bigDecimalOf(BigInteger.TEN, -Integer.MAX_VALUE + 1);

    assertEquivalent(one, ten);
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "keys")
  @DisplayName("a Set holds 5 kg and 5000 g, and a Map does not find one under the other")
  void equalsAndHashedCollectionsStayStrict() {
    Value<Quantity> weight = quantity("5 kg");
    Value<Quantity> grams = quantity("5000 g");

    assertThat(weight).isNotEqualTo(grams);
    assertThat(Value.of(42)).isNotEqualTo(Value.of(42L));
    Assertions.assertThat(new HashSet<>(List.of(weight, grams))).hasSize(2);
    Assertions.assertThat(Map.of(weight, "parcel").get(grams)).isNull();
  }

  @Test
  @JourneyTest(speakingId = "value-equivalence-check", acceptance = "assertion")
  @DisplayName("the two assertions chain, and a failure shows both values as written")
  void theAssertionsChainAndNameBothValues() {
    Value<Quantity> weight = quantity("5 kg");
    Value<Quantity> grams = quantity("5000 g");
    Value<Quantity> less = quantity("4 kg");

    assertThat(weight).isEquivalentTo(grams).isNotEqualTo(grams).isNotEquivalentTo(less).isPresent();
    Assertions.assertThatThrownBy(() -> assertThat(weight).isEquivalentTo(less))
      .isInstanceOf(AssertionError.class)
      .hasMessage(
        String.format(
          "%nExpecting:%n  <MeasurableValue[quantity=5 kg]>%nto be equivalent to:%n  <MeasurableValue[quantity=4 kg]>"
        )
      );
    Assertions.assertThatThrownBy(() -> assertThat(weight).isNotEquivalentTo(grams))
      .isInstanceOf(AssertionError.class)
      .hasMessage(
        String.format(
          "%nExpecting:%n  <MeasurableValue[quantity=5 kg]>%nnot to be equivalent to:%n  <MeasurableValue[quantity=5000 g]>"
        )
      );
  }

  private static void assertEquivalent(Value<?> one, Value<?> other) {
    assertThat(one).isEquivalentTo(other);
    assertThat(other).isEquivalentTo(one);
  }

  private static void assertNotEquivalent(Value<?> one, Value<?> other) {
    assertThat(one).isNotEquivalentTo(other);
    assertThat(other).isNotEquivalentTo(one);
  }

  private static Value<Quantity> quantity(String text) {
    return Value.measurableOf(text);
  }

  private static Value<?> nested(Value<?> innermost, int depth) {
    Value<?> list = innermost;
    for (int level = 0; level < depth; level++) {
      list = Value.listOf(list);
    }
    return list;
  }

  private static List<Value<?>> samples() {
    return List.of(
      Value.measurableOf("5 kg"),
      Value.of(5),
      Value.of(Double.NaN),
      Value.of(Double.POSITIVE_INFINITY),
      Value.timeInstantOf("2031-04-01T10:00:00Z"),
      Value.localDateTimeOf("2031-04-01T10:00:00"),
      Value.listOf(5),
      Value.setOf(5),
      Value.mapOf(Map.entry("a", 5)),
      Value.of("5"),
      Value.of(true),
      Value.of(UUID.fromString("00000000-0000-0000-0000-000000000005")),
      Value.jsonOf(5L),
      Value.of(new Parcel("a")),
      new Tag("a"),
      Value.nullValue(),
      Value.undefined(),
      Value.unresolved(),
      Value.tombstone(),
      Value.errorMessage("boom", String.class),
      Value.unsupported("no conversion exists", String.class)
    );
  }

  record Parcel(String label) {}

  record Tag(String name) implements CoreValue<Tag> {
    @Override
    public TypeDescriptor<Tag> valueType() {
      return null;
    }
  }
}
