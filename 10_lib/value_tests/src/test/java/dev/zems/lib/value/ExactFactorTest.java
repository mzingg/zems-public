package dev.zems.lib.value;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.zems.lib.common.junit.ContractTest;
import java.math.BigInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.Timeout.ThreadMode;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

@ContractTest
@DisplayName("ExactFactor")
class ExactFactorTest {

  @Test
  void ofSplitsANumberIntoPowersOfTwoThreeAndFive() {
    assertThat(ExactFactor.of(86_400)).isEqualTo(new ExactFactor(7, 3, 2));
  }

  @ParameterizedTest
  @ValueSource(longs = { 0, -10, 7 })
  void ofRejectsANumberThatIsNoProductOfTwoThreeAndFive(long number) {
    assertThatThrownBy(() -> ExactFactor.of(number))
      .isInstanceOf(IllegalArgumentException.class)
      .hasMessage("Not a product of 2, 3 and 5: " + number);
  }

  @Test
  void isQuotientOfAWholeFactor() {
    ExactFactor sixty = ExactFactor.of(60);

    assertThat(sixty.isQuotientOf(BigInteger.valueOf(420), BigInteger.valueOf(7))).isTrue();
  }

  @Test
  void isQuotientOfAFraction() {
    ExactFactor fiveSixtieths = ExactFactor.of(5).times(ExactFactor.of(60).pow(-1));

    assertThat(fiveSixtieths.isQuotientOf(BigInteger.valueOf(7), BigInteger.valueOf(84))).isTrue();
    assertThat(fiveSixtieths.isQuotientOf(BigInteger.valueOf(84), BigInteger.valueOf(7))).isFalse();
  }

  @Test
  void isNotQuotientOfANearMiss() {
    ExactFactor sixtieth = ExactFactor.of(60).pow(-1);
    BigInteger dividend = BigInteger.TEN.pow(30);
    BigInteger divisor = dividend.multiply(BigInteger.valueOf(60));

    assertThat(sixtieth.isQuotientOf(dividend, divisor)).isTrue();
    assertThat(sixtieth.isQuotientOf(dividend, divisor.add(BigInteger.ONE))).isFalse();
  }

  @Test
  @Timeout(value = 10, threadMode = ThreadMode.SEPARATE_THREAD)
  void isNotQuotientOfSmallNumbersWithAHugeExponent() {
    ExactFactor huge = ExactFactor.TEN.pow(Integer.MAX_VALUE);

    assertThat(huge.isQuotientOf(BigInteger.TEN, BigInteger.ONE)).isFalse();
    assertThat(huge.pow(-1).isQuotientOf(BigInteger.ONE, BigInteger.TEN)).isFalse();
  }
}
