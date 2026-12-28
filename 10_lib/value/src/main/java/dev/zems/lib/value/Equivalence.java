package dev.zems.lib.value;

import dev.zems.lib.value.builtin.ListValue;
import dev.zems.lib.value.builtin.MeasurableValue;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.TemporalAccessor;
import java.util.ArrayDeque;
import java.util.List;

/** The rules behind {@link Value#isEquivalentTo}, one per group of types. */
final class Equivalence {

  private Equivalence() {}

  static boolean isEquivalent(Value<?> one, Value<?> other) {
    // Queues instead of recursion: a deeply nested list must not overflow the call stack.
    var ones = new ArrayDeque<Value<?>>();
    var others = new ArrayDeque<Value<?>>();
    ones.add(one);
    others.add(other);
    while (!ones.isEmpty()) {
      Value<?> left = ones.remove();
      Value<?> right = others.remove();
      if (left instanceof ListValue<?> lefts && right instanceof ListValue<?> rights) {
        // ECJ refuses to compare the two elements() results without these typed locals.
        List<? extends Value<?>> leftElements = lefts.elements();
        List<? extends Value<?>> rightElements = rights.elements();
        if (leftElements.size() != rightElements.size()) {
          return false;
        }
        // Skipping a shared backing list keeps repeated sublists from doubling the queues on every level.
        if (leftElements != rightElements) {
          ones.addAll(leftElements);
          others.addAll(rightElements);
        }
      } else if (!isEquivalentSingle(left, right)) {
        return false;
      }
    }
    return true;
  }

  private static boolean isEquivalentSingle(Value<?> left, Value<?> right) {
    if (left instanceof MeasurableValue(Quantity mine) && right instanceof MeasurableValue(Quantity theirs)) {
      return mine.isSameAmountAs(theirs);
    }
    if (isAnyNumber(left) && isAnyNumber(right)) {
      return isSameNumber(left, right);
    }
    if (isMoment(left) && isMoment(right)) {
      return momentOf(left).equals(momentOf(right));
    }
    return left.equals(right);
  }

  private static boolean isAnyNumber(Value<?> value) {
    return value.isNumber() || value.isBigInteger() || value.isBigDecimal();
  }

  private static boolean isSameNumber(Value<?> left, Value<?> right) {
    Value<BigDecimal> mine = left.convertTo(BigDecimal.class);
    Value<BigDecimal> theirs = right.convertTo(BigDecimal.class);
    if (mine.isPresent() && theirs.isPresent()) {
      return mine.unbox().compareTo(theirs.unbox()) == 0;
    }
    // Only NaN and the infinities have no BigDecimal; as Double, NaN equals NaN.
    return mine.isAbsent() && theirs.isAbsent() && left.convertTo(Double.class).equals(right.convertTo(Double.class));
  }

  private static boolean isMoment(Value<?> value) {
    return value.isTimeInstant() || value.isOffsetDateTime() || value.isZonedDateTime();
  }

  private static Instant momentOf(Value<?> value) {
    return Instant.from((TemporalAccessor) value.unbox());
  }
}
