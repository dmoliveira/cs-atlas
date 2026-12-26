# Why are three possible totals not three equally likely outcomes?

Two independent devices each send either zero or one packet during a time slot. Each device sends with probability one half. The monitor displays only the total, zero, one or two. A student assigns probability one third to each display. How can a monitor with only three labels hide four different ways the experiment can unfold?

## Choose an outcome fine enough for the question

A **sample space** describes the possible outcomes of an experiment. An event is a set of those outcomes. For two devices A and B, write an ordered pair indicating which sent a packet. The outcomes 00, 01, 10 and 11 are distinct even though two give the same total.

Each device is equally likely to send or stay silent. Independence means the choice of the second device retains its probabilities after learning the first choice. The probability of any one pair is therefore one half times one half, or one quarter. The event “exactly one packet” contains two disjoint outcomes, 01 and 10. Add their probabilities to get one half.

You can also choose a sample space consisting of the three totals. The important step is to assign the correct probability mass to each. Zero gets one quarter, one gets one half and two gets one quarter. Grouping outcomes is useful when a device identity no longer matters. Keep the underlying probabilities when doing so.

## Identify the assumptions behind simple counting

Counting favorable outcomes and dividing by the total count works when the elementary outcomes are equally likely. If A sends with probability 0.8 and B with probability 0.3, independently, the four ordered possibilities still exist. Their weights change. Exactly one packet now has probability 0.8 × 0.7 + 0.2 × 0.3 = 0.62.

Even equal individual probabilities do not establish independence. Suppose the two devices obey the same controller, which flips one fair coin. Both send on heads and both stay quiet on tails. Each sends half the time, yet the probability of exactly one transmission is zero. A shared cause has removed two possibilities from the support of the distribution.

A useful consistency check is to sum the probabilities of disjoint cases that cover the experiment. Their total must be one. A second check uses the complement. In the independent unequal example, at least one packet arrives with probability 1 − 0.2 × 0.7 = 0.86. That agrees with exactly one plus both, 0.62 + 0.24.

## Count collisions in a tiny time schedule

Two labeled devices independently select one of three slots with equal probability. A collision means both choose the same slot. Group the nine equally likely ordered pairs by the absolute difference between slot numbers.

| Separation | Ordered pairs | Count | Probability |
| --- | --- | --- | --- |
| 0 | 11, 22, 33 | 3 | 3/9 |
| 1 | 12, 21, 23, 32 | 4 | 4/9 |
| 2 | 13, 31 | 2 | 2/9 |
| Any | All cases | 9 | 1 |

A collision has probability one third. You can get the same answer by fixing the first device’s choice and asking how often the second chooses that same slot. The separation labels are once again unevenly weighted, even though both devices choose their slots uniformly.

## The unordered pair shortcut

A developer discards device identity and lists the six unordered pairs 11, 12, 13, 22, 23 and 33.

1. Each unordered pair has a probability of one sixth because the list has six entries.
2. Three of those entries are collisions.
3. The probability of a collision is one half.

### Feedback

1. **First error.** The pair 12 can arise from ordered choices 12 and 21, while 11 has only one realization. The unordered entries need different weights.
2. The three diagonal entries correctly identify the collision event. Their combined probability depends on the original sampling mechanism.
3. Each diagonal entry weighs one ninth. Adding them yields one third, consistent with the independent choice of the second device.

## Estimate the first crowded slot

Three labeled devices independently choose one of four slots, each slot equally likely. Find the probability that at least two choose the same slot. Separate that event into exactly one matching pair and all three matching. Verify the answer by counting the complement first. Would the same calculation apply if a coordinator assigns three different slots without replacement?

### Hint

There are four choices for each independent device. To avoid a repeat, the second device has fewer available choices than the first and the third fewer still.

### Solution

There are 4³ = 64 equally likely ordered triples. With no collision there are 4 × 3 × 2 = 24 possibilities. Thus 40 of 64 contain a collision, probability 5/8.

All three match in four triples. For exactly one matching pair, choose which device is separate in three ways, choose the shared slot in four ways and the separate slot in three ways. This gives 36 triples. Adding the four all-equal triples reproduces forty. A coordinator assigning distinct slots without replacement changes the experiment. Only collision-free triples are possible, so the probability of a collision becomes zero.
