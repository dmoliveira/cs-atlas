# What evidence would actually break a rule?

A campus catalog promises, “If a course has a laboratory, its listing includes a room number.” You discover a seminar with a room number but no laboratory. Has the catalog broken its promise? The answer depends on the direction of the implication. In engineering, exchanging two directions silently changes what a test or specification guarantees.

## Name the premise and the conclusion

Let P mean “the course has a laboratory” and Q mean “the listing includes a room number”. The implication `P → Q` rules out one combination, P true and Q false. It says what must happen whenever P holds. For courses without laboratories the promise places no restriction on the room field.

Q is a necessary condition for P under this rule. If P holds then Q must also hold. P is sufficient for Q because learning P is enough to conclude Q. Those words describe the logical relationship, without claiming that a laboratory physically causes a number to appear.

There is a subtle consequence when a catalog contains no labs. Every listing satisfies the implication because there is no listing that can violate it. A test might pass for this reason alone. If you also care that laboratories exist, add a separate requirement that at least one listing has P. Then supply examples in which P actually occurs.

## Reverse a rule carefully

The **converse** `Q → P` says every listing with a room number has a lab. The seminar in the opening question defeats that new claim. It leaves the original promise intact. To show two statements are equivalent, prove both directions or find an argument that treats them symmetrically.

The **contrapositive** `¬Q → ¬P` is a different reversal. Here ¬ means “it is false that”. A missing room number implies the course has no laboratory, assuming the original promise holds. To see why the two rules are equivalent, try to violate the contrapositive. You need a missing room number and a laboratory. That is exactly the forbidden combination for the original statement.

This supplies a proof technique. When starting from P gives little to work with, assume the conclusion fails and show that the premise must fail too. For example, to prove that an integer with an odd square must itself be odd, start with an even integer `n = 2k`. Its square is `4k² = 2(2k²)`, which is even. Every integer is even or odd, so an odd square rules out an even input.

## Audit four catalog entries

Turn the implication into a table before writing a program. Each row describes a possible combination of facts, independent of how often you expect to encounter it.

| Course | Laboratory | Room number | Promise |
| --- | --- | --- | --- |
| Electronics | Yes | Present | Kept because the required field exists. |
| Materials | Yes | Missing | Broken because the prerequisite holds and the field is absent. |
| Poetry | No | Present | Kept because the rule permits rooms for seminars. |
| History | No | Missing | Kept because the rule asks nothing of this entry. |

A useful validator searches directly for the second row with `hasLab && !hasRoom`. A validator for a compliant row can negate that entire condition. Equivalently it can check `!hasLab || hasRoom`. Compare both expressions on all four rows. They should disagree on every row because one reports failure and the other reports compliance.

## Can an alert prove the cause?

A monitor always raises an alert when a queue fills. It can also raise an alert for a disconnected sensor. An operator sees an alert and reasons as follows.

1. The full-queue rule guarantees that the queue is full whenever an alert appears.
2. Therefore this alert identifies a full queue.
3. Increasing queue capacity should address the cause.

### Feedback

1. **First error.** This reverses the implication. A disconnected sensor with an empty queue supplies a counterexample to the reversed rule.
2. The cause remains uncertain because two events can produce the same alert. The unsupported reversal occurred in the first step.
3. Capacity might help one cause and leave the other untouched. First check which input triggered the alert.

## Prove or refute a stronger specification

A document claims that an integer n is divisible by six exactly when it is divisible by both two and three. Prove each direction. Then replace the two divisors by two and four and the proposed combined divisor by eight. Decide whether the same argument survives.

### Hint

For the reverse direction of the first claim write n as three times an integer. What must be true of that integer if n is even?

### Solution

If `n = 6k`, then `n = 2(3k)` and `n = 3(2k)`, proving the forward direction. Conversely, divisibility by three gives `n = 3m`. If m were odd, multiplying it by the odd number three would give an odd n. Since n is even, m must equal `2j` for some integer j. Thus `n = 6j`.

Every multiple of eight is divisible by two and four. The reverse fails at n = 4. Four already contains the factor two, so meeting the two conditions does not force another factor of two. A single counterexample settles that direction even though many test cases, such as 8 and 16, pass.
