# What would you pay to know which road is blocked?

A campus shuttle can take a bridge or a longer road around the lake. Most mornings the bridge is faster. On some mornings a delivery blocks the exit. A live camera at the depot could reveal the blockage before the driver leaves, but checking it takes time. How many minutes is that information worth?

## Choose a rule for comparing uncertain outcomes

Write the outcome of each action for each possible world. Suppose the bridge takes eight minutes when clear and twenty when blocked. The lake road always takes twelve. Assume a one in four chance of a blockage, and that choosing a route does not affect that chance.

Imagine repeating this decision on four equally weighted representative mornings, three clear and one blocked. Picking the bridge every time costs 8 + 8 + 8 + 20 = 44 minutes. Picking the lake road costs 48. Dividing by four gives expected costs of eleven and twelve minutes. An **expected cost** averages costs under the stated probability model. A driver who always takes the bridge will never actually finish in eleven minutes in this model.

The objective matters. Suppose a student must arrive within fifteen minutes to catch a connection. The bridge misses that deadline with probability 0.25, the longer road with probability zero. A rule requiring at most a 5% chance of missing the connection excludes the bridge. If the consequence of a miss is a further forty minutes of waiting, including that cost changes the expected bridge time to 11 + 0.25 × 40 = 21 minutes.

## Let a decision depend on what is observed

A **policy** tells you which action to take for each observation available at decision time. With a perfect camera you can use the bridge on clear mornings and the lake road on blocked mornings. Before counting the time spent checking, the expected trip takes 0.75 × 8 + 0.25 × 12 = 9 minutes.

Under the original mean-time objective, the best fixed choice costs eleven minutes. Perfect information is worth at most two minutes on average. A ninety-second check saves half a minute overall. A three-minute check costs a minute more than the best fixed plan. This comparison assumes the scene stays the same while checking and that the two roads remain available afterwards.

Notice the order of operations. Without a signal you must average the costs of each action before choosing one. With perfect information you may choose the cheaper action within each world and then average those chosen costs. Letting a simulator inspect the hidden outcome before choosing a fixed route accidentally gives it a free camera.

## Interpret a noisy warning light

Replace the camera with a light. In a representative set of 100 mornings the following joint counts apply. The light is on for 20 blocked mornings and 15 clear mornings. Work out the best policy using only the light. All times exclude the cost of reading it.

| Observation | Clear | Blocked | Bridge minutes in total | Lake minutes in total |
| --- | --- | --- | --- | --- |
| Light on | 15 | 20 | 120 + 400 = 520 | 35 × 12 = 420 |
| Light off | 60 | 5 | 480 + 100 = 580 | 65 × 12 = 780 |
| Always choose bridge | 75 | 25 | 1100 | — |
| Act on the light | 75 | 25 | 580 when off | 420 when on |

The signal policy costs (580 + 420) / 100 = 10 minutes on average. Its one-minute improvement lies between zero and the two-minute benefit of perfect information. Only the five blocked mornings with the light off cause late arrivals under a fifteen-minute deadline and instantaneous observation.

## A warning with the wrong denominator

A teammate estimates the probability of blockage after seeing the light turn on.

1. Once the light is known to be on, use the 25 blocked mornings as the reference group.
2. On 20 of the 25 blocked mornings, the light was on.
3. With the light on, the expected bridge time is 0.8 × 20 + 0.2 × 8 = 17.6 minutes.

### Feedback

1. **First error.** Condition on what the driver observes. The 35 mornings with a light are the reference group, including 15 false alarms.
2. This counts the true detections. Dividing 20 by 25 answers how often the light turns on when blocked. The inverse question needs the same numerator and a different denominator.
3. That arithmetic uses the earlier reversed probability. Weight the times by the observed-light group to get (20 × 20 + 15 × 8)/35 = 520/35 minutes, about 14.86.

## Find the point at which a signal changes your route

A replacement sensor reports a probability p of blockage for each trip. Derive the cutoff for taking the bridge if expected travel time is the only objective. The sensor reports 0.1 on 70% of mornings and 0.6 on the rest. Its readings are calibrated, so each group experiences its stated blockage rate. Should you spend 45 seconds checking it?

### Hint

Write expected bridge time as a linear function of p. Recover the unconditional blockage rate from the two groups so you can compare with the best choice before seeing any reading.

### Solution

Expected bridge time is 8(1 − p) + 20p = 8 + 12p. It beats twelve minutes for p below one third, with a tie at one third. Use the bridge in the low group and take the lake road in the high group.

The overall blockage probability is 0.7 × 0.1 + 0.3 × 0.6 = 0.25. The best fixed route still costs eleven minutes on average. With the sensor, travel costs 0.7 × 9.2 + 0.3 × 12 = 10.04 minutes. Add 0.75 minutes for the check to get 10.79 minutes, saving 0.21 minutes or 12.6 seconds per trip. A small delay in receiving a reading could erase this gain.
