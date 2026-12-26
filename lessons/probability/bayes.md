# When a sensor raises a flag, how likely is a real fault?

A lab monitors 10000 devices. A warning system catches nine out of ten faults, and it rarely raises an alert on a working unit. A technician is surprised that most of the alerts still come from working devices. How can a system detect most faults and have that outcome at the same time?

## Count forward before reasoning backward

Assume exactly one percent of units have a fault during the observation period. This initial fraction is the **base rate**, or prior probability, for a randomly selected device. The sensor flags 90 percent of faulty units and 3 percent of working ones. Treat those percentages as exact rates in a hypothetical fleet.

Out of 10000 devices, 100 are faulty. Of those, 90 raise a flag. Among the 9900 working units, 297 also raise flags. The group we must inspect after an alert contains 90 + 297 = 387 devices. The fraction with a real fault is 90/387, about 23.3 percent.

The 90 percent detection rate answers “Given that the unit is faulty, how often is it flagged?” The technician’s question starts with a flag and asks for the probability of a fault. The overlap is the same ninety units. The appropriate denominator changes from one hundred faulty devices to all 387 flags.

## Derive the update from the joint event

Write F for a fault and A for an alert. The joint probability of a fault and an alert equals P(A given F) times P(F). The alert can also occur on a working device, so the total probability of an alert is the sum of the two disjoint routes.

~~~text
P(A) = P(A given F)P(F) + P(A given working)P(working)
P(F given A) = P(A given F)P(F) / P(A)
~~~

This is Bayes’ rule for the two possible underlying conditions. The alert raises the estimated chance of a fault from one percent to over twenty-three percent, a meaningful increase even though the posterior probability remains below one half.

If the same sensor moves to a pool where ten percent of devices are faulty and its conditional rates remain unchanged, the calculation becomes 0.09/(0.09 + 0.027) ≈ 76.9 percent. A performance figure measured in one fleet can be a poor answer to a question about alerts in another fleet. Check both the starting rate and whether the conditional sensor behavior transfers.

## Update after a second kind of observation

A smaller repair shop has 2000 devices. Exactly 100 are faulty. A diagnostics lamp turns on for 80 percent of the faulty devices and 10 percent of working devices. Determine the probabilities of a fault given that the lamp is on and given that it is off.

| True condition | Lamp on | Lamp off | Total |
| --- | --- | --- | --- |
| Faulty | 80 | 20 | 100 |
| Working | 190 | 1710 | 1900 |
| All devices | 270 | 1730 | 2000 |

When the lamp is on, the probability is 80/270 ≈ 29.6 percent. With the lamp off it is 20/1730 ≈ 1.16 percent. The initial probability was 5 percent. As a check, multiply each conditional probability by the fraction of devices in that lamp state and add. The result must return the original 100/2000.

## Two readings of the same stored alert

The dashboard and a mobile app display the same alert record. A reviewer tries to use the two displays as additional evidence.

1. Both screens show a flag for this device.
2. Treat the second display as a new conditionally independent sensor observation.
3. Multiply the two per-sensor detection probabilities to describe the pair of flags.

### Feedback

1. Seeing the same record in two views is possible. Examine the source of the information on each screen.
2. **First error.** Once the first flag is known, the copied record is determined. It adds no independent observation of the device.
3. Multiplying conditional rates requires a justified independence assumption in each underlying state. Two copies of the same signal have the same joint occurrence rate as the original signal.

## Require agreement between two independent instruments

Return to the original fleet with fault probability 0.01. Add a second sensor with detection probability 0.8 and false-alert probability 0.05. Assume the two readings are independent conditional on fault status, both for faulty and working devices. What is the probability of a real fault given that both alert? What fraction of actual faults now meet the two-alert rule? Explain the cost of the change.

### Hint

Compute the probability that both instruments flag a faulty unit and the corresponding probability for a working unit. Weight those by the prior probabilities before normalizing.

### Solution

Among faulty devices the probability of both alerts is 0.9 × 0.8 = 0.72. Among working devices it is 0.03 × 0.05 = 0.0015. Weighting gives 0.01 × 0.72 = 0.0072 for a real fault with two flags and 0.99 × 0.0015 = 0.001485 for a working unit with two flags.

The posterior is 0.0072/(0.0072 + 0.001485) ≈ 82.9 percent. The rule selects a much higher fraction of genuine faults among its alerts, while detecting 72 percent of actual faults compared with the first sensor’s 90 percent. Shared causes of false alarms would require measuring the joint rates directly.
