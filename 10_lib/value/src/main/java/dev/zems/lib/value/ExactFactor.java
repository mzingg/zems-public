package dev.zems.lib.value;

import java.math.BigInteger;

/** A positive rational number of the form 2^twos * 3^threes * 5^fives, so its cost never depends on its size. */
record ExactFactor(long twos, long threes, long fives) {
  static final ExactFactor ONE = new ExactFactor(0, 0, 0);
  static final ExactFactor TEN = of(10);

  private static final BigInteger THREE = BigInteger.valueOf(3);
  private static final BigInteger FIVE = BigInteger.valueOf(5);

  static ExactFactor of(long number) {
    if (number <= 0) {
      throw notAProduct(number);
    }
    long rest = number;
    int twos = 0;
    for (; rest % 2 == 0; rest /= 2) {
      twos++;
    }
    int threes = 0;
    for (; rest % 3 == 0; rest /= 3) {
      threes++;
    }
    int fives = 0;
    for (; rest % 5 == 0; rest /= 5) {
      fives++;
    }
    if (rest != 1) {
      throw notAProduct(number);
    }
    return new ExactFactor(twos, threes, fives);
  }

  ExactFactor times(ExactFactor other) {
    return new ExactFactor(twos + other.twos, threes + other.threes, fives + other.fives);
  }

  ExactFactor pow(long exponent) {
    return new ExactFactor(twos * exponent, threes * exponent, fives * exponent);
  }

  /** Whether {@code dividend / divisor}, both positive, is exactly this factor. */
  boolean isQuotientOf(BigInteger dividend, BigInteger divisor) {
    ExactFactor above = positivePart();
    ExactFactor below = pow(-1).positivePart();
    return (
      above.canDivide(dividend) &&
      below.canDivide(divisor) &&
      divisor.multiply(above.toInteger()).equals(dividend.multiply(below.toInteger()))
    );
  }

  private ExactFactor positivePart() {
    return new ExactFactor(Math.max(twos, 0), Math.max(threes, 0), Math.max(fives, 0));
  }

  // A factor with more bits than the number cannot divide it; answering here keeps huge powers from being built.
  private boolean canDivide(BigInteger number) {
    return twos + threes + 2 * fives <= number.bitLength();
  }

  private BigInteger toInteger() {
    return THREE.pow((int) threes)
      .multiply(FIVE.pow((int) fives))
      .shiftLeft((int) twos);
  }

  private static IllegalArgumentException notAProduct(long number) {
    return new IllegalArgumentException("Not a product of 2, 3 and 5: " + number);
  }
}
