# Rehearse a route-selection task with two interfaces

A team is testing whether a transfer count beside each result helps students pick a suitable shuttle. The old interface shows the count only after opening details. The new one shows it beside the arrival time.

Use two fictional tasks with known answers. In task A the student must reach Library before 09:00 with at most one transfer. In task B the student must reach Lab before 10:00 without changing vehicles. Keep the number of results and the position of the correct answer comparable.

A student who completes task A on the old interface might remember the right answer when repeating it on the new one. To reduce this practice effect, give each participant different tasks on the two interfaces and rotate the order.

~~~text
Rehearsal    First attempt    Second attempt
   1          Old with A       New with B
   2          Old with B       New with A
   3          New with A       Old with B
   4          New with B       Old with A
~~~

Across these four sequences, each interface appears first twice and each task appears first twice. Each interface is tested with each task twice. This is a balanced rehearsal plan, although the two tasks may still differ in difficulty.

Before recording outcomes, agree on what a correct selection looks like and when the timer stops. Use invented logs to test those rules before asking anyone to try the prototype.

### Predict

If each of the four sequences is run by three participants, how many first attempts use the new interface?

### Hint

Two of the four sequences begin with the new interface.

### Answer

**6**. Three participants in each of the two new-first sequences give six first attempts.

## Interpret paired outcomes without hiding regressions

Suppose four fictional participants produce these unassisted results. A one means the participant selected a valid itinerary in time without a hint.

~~~text
Participant    Old    New
     A          0      1
     B          0      1
     C          1      0
     D          1      1
~~~

The old interface succeeds twice, the new one three times. Two participants improve, one regresses and one succeeds with both. The regression deserves inspection because it could reveal a new problem with the layout.

Read the trace before attributing a cause. If participant C selects a route with two transfers after looking at the new label, check whether the label was visible, understood and associated with the right row. An observed choice alone cannot identify the explanation.

Keep the study report focused on what happened in the rehearsal. Use the traces to design a follow-up task that can test a specific suspected failure.

### Predict

If participant B instead fails on both interfaces, how many participants improve and how many regress? Enter improvements first.

### Hint

An improvement changes zero to one. A regression changes one to zero.

### Answer

**1, 1**. Only A improves and only C regresses. B and D keep their original outcomes.

## Score a paired rehearsal using a fixed protocol

Implement `rehearsal(pairs, limit)` for pairs of old and new attempts from the same participant. Each attempt is [validSelection, seconds, hintUsed] or null for a stopped attempt. A success requires a valid selection within the inclusive time limit and no hint. Return [improved, regressed, unchanged, incomplete pairs]. Exclude stopped pairs from the first three counts.

### Starter

~~~js
function rehearsal(pairs, limit) {
  return [0, 0, pairs.length, 0]
}
~~~

### Test cases

~~~json
[
  [[[[[false,40,false],[true,60,false]],[[true,50,false],[false,30,false]],[[true,90,false],[true,90,false]]],90],[1,1,1,0]],
  [[[[[true,20,true],[true,30,false]]],60],[1,0,0,0]],
  [[[[[true,60,false],[true,61,false]]],60],[0,1,0,0]],
  [[[[null,[true,40,false]],[[false,20,false],null]],60],[0,0,0,2]],
  [[[[[false,10,false],[true,20,true]]],30],[0,0,1,0]],
  [[[],60],[0,0,0,0]]
]
~~~

### Hint

Handle stopped attempts before applying the success rule. For a complete pair, compare the two Boolean results.

### Solution

~~~js
function rehearsal(pairs, limit) {
  function success([valid, seconds, hint]) {
    return valid && seconds <= limit && !hint
  }
  let improved = 0
  let regressed = 0
  let unchanged = 0
  let incomplete = 0
  for (const [oldAttempt, newAttempt] of pairs) {
    if (oldAttempt === null || newAttempt === null) {
      incomplete++
      continue
    }
    const before = success(oldAttempt)
    const after = success(newAttempt)
    if (before === after) unchanged++
    else if (after) improved++
    else regressed++
  }
  return [improved, regressed, unchanged, incomplete]
}
~~~

Each pair belongs to one category, so the four totals must sum to the number of participants. A correct selection after assistance remains useful evidence about the task, but it does not meet the specified unassisted criterion.

For the project report, include the prompt, the counterbalanced order and the outcome definitions. Add a short trace explaining one usability problem and a concrete change that your next rehearsal can evaluate.

## Check whether a usability conclusion depends on the time limit

Six fictional participants try an old route selector and a new one. Each record contains validity, elapsed seconds and hint use. One participant stops before completing an attempt. The team scores only complete pairs for improvement and regression.

A successful attempt must select a valid route within the limit without a hint. Change the limit while keeping the attempts fixed. Some participants move from two failures to an improvement and later to two successes.

A participant who uses a hint still fails the unassisted criterion even under a generous time limit. An invalid selection also remains a failure. These outcomes are useful to distinguish from a slow but otherwise valid attempt.

Read the unchanged count carefully. It combines participants who succeeded twice with participants who failed twice. Inspect the original pairs before describing a high unchanged count as evidence of easy use.

### Inputs

~~~json
[
  ["Thirty seconds",[[[[true,45,false],[true,25,false]],[[true,20,false],[true,50,false]],[[true,65,false],[true,35,false]],[[true,25,true],[true,60,false]],[[false,20,false],[true,20,true]],[null,[true,30,false]]],30]],
  ["Forty seconds",[[[[true,45,false],[true,25,false]],[[true,20,false],[true,50,false]],[[true,65,false],[true,35,false]],[[true,25,true],[true,60,false]],[[false,20,false],[true,20,true]],[null,[true,30,false]]],40]],
  ["Fifty seconds",[[[[true,45,false],[true,25,false]],[[true,20,false],[true,50,false]],[[true,65,false],[true,35,false]],[[true,25,true],[true,60,false]],[[false,20,false],[true,20,true]],[null,[true,30,false]]],50]],
  ["Sixty seconds",[[[[true,45,false],[true,25,false]],[[true,20,false],[true,50,false]],[[true,65,false],[true,35,false]],[[true,25,true],[true,60,false]],[[false,20,false],[true,20,true]],[null,[true,30,false]]],60]]
]
~~~

### Predict

At the sixty-second limit, how many of the five participants with complete pairs succeed on both interfaces?

### Hint

Inspect the first two pairs and check whether any other participant has two valid, timely, unassisted attempts.

### Answer

**2**. The first and second participants meet every criterion twice. The third is too slow on the old interface, the fourth uses an old-interface hint and the fifth has no unassisted success.

### Observations

~~~json
[
  [[1,1,3,1],"The first participant improves and the second regresses. The other three complete pairs contain no successful attempts."],
  [[2,1,2,1],"The third participant now succeeds on the new interface. The second still needs fifty seconds on it."],
  [[1,0,4,1],"The first two participants now succeed twice. The third improves, and the fourth and fifth still fail twice."],
  [[2,0,3,1],"The fourth participant succeeds without a hint at exactly sixty seconds. The stopped pair remains incomplete."]
]
~~~

### Transfer

At the fifty-second limit, report the success rates on each interface among complete pairs. Then explain why counting the stopped pair’s new attempt as an improvement would be misleading.

### Worked solution

The old interface has two successes out of five, or 40 percent. The new interface has three out of five, or 60 percent. The stopped participant made a valid new selection in thirty seconds, but there is no completed old attempt to compare with it. Record that pair separately and report the missing outcome beside the rates.
