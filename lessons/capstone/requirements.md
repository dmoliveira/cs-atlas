# What would make the campus shuttle team reject a faster planner?

A campus team is building a route planner and a simulator for proposed timetable changes. A prototype looks quick in a demonstration, yet one search returns a route through a closed stop. Another student cannot reach the transfer filter with a keyboard. Before the team spends a week optimizing the prototype, agree on what would count as an acceptable release.

## Translate a goal into a decision someone can repeat

Begin with a person and an observable outcome. A student leaving a lecture needs a usable route to the library in time for the next class. Several systems sit between the student and that outcome. The interface can display a result quickly while the timetable sends a shuttle too late. Measure **response time** in milliseconds and **rider wait** in minutes. Give each its own acceptance test.

For a classroom trial, freeze a map and a file of 100 origin, destination and departure-time triples. Include unreachable destinations with expected explanations. Name the device, browser, version, network conditions and whether the map is already loaded. Start timing at submission. End at the first frame with the correct result available to inspect. Specify how the test observes that frame. A timer wrapped around the route algorithm omits time spent updating the display.

Require at least 95 of those 100 requests to show a correct result in 200 ms or less. Count a timeout as a miss. Add a separate rule that no displayed itinerary may use a closed link. Otherwise four dangerously misleading results could hide inside a passing speed score. Keep the raw rows so someone else can evaluate a different threshold.

## Design a test that could overturn the decision

An **acceptance criterion** becomes useful when a teammate can construct a case that fails it. Start with tiny examples where you know the answer independently of the implementation. On the workshop map, Gate to Quad takes four minutes, Quad to Hall three and Gate directly to Hall nine. With the two shorter edges open, a minimum-travel-time search should report seven minutes via Quad. Close the second edge. The answer must change to nine.

For the keyboard test, start at the top of the page. Set both stops, limit transfers, run the query, select a result and return to the search. Require visible focus and successful operation of each control using the keyboard alone. Record the first unreachable action. Completing this task checks a specific interaction path. Other access needs and other pages still need their own evidence.

Keep a small record for each condition. Give it an identifier, setup, measurement, pass rule and example failure. Link that record to the test output and the release decision. If you change the map or the rule, version the record so old results keep their meaning.

## Review a fictional candidate release

Assume all 100 searches return a result. Among them 94 are correct and faster than 200 ms, one is correct at exactly 200 ms, four are correct and slower, and one fast answer crosses a closed link. The team also runs the keyboard task. Decide which checks pass independently.

| Check | Observed | Rule | Verdict |
| --- | --- | --- | --- |
| Under 200 ms and correct | 94 | Include ties next | Pending |
| Timely correct total | 94 + 1 | At least 95 | Pass |
| Closed links in results | 1 | Zero | Fail |
| Keyboard task | Filter unreachable | All steps possible | Fail |
| Release decision | Two failures | All required | Hold |

A useful bug report includes the exact query and map revision that produced the closed-link route. A separate report gives the focus sequence that skipped the filter. Fix both, rerun the entire suite and compare the raw rows. A repair can change response times as well as correctness.

## A tempting shortcut in the timing report

A second run contains 94 timely correct answers, four slow correct answers and two timeouts.

1. Remove the timeouts because the program never produced a finish timestamp for them.
2. The remaining fraction of timely results is 94/98, just over 95%.
3. Report that the release satisfies the frozen performance requirement.

### Feedback

1. **First error.** The requirement counts every submitted request. A missing result cannot be a timely correct answer. Keep both timed-out rows with their status.
2. That arithmetic describes completed requests. For the specified experiment the denominator is 100 and the qualifying count is 94.
3. Only 94 of the required 95 timely answers arrived. Changing the denominator after the run changes the decision.

## Specify a rider benefit that an average cannot hide

For the workshop pilot, require an average saving of at least one minute and no individual increase greater than two minutes. Use the same five riders in each run. Baseline waits are 8, 14, 12, 6 and 10 minutes. Candidate waits are 6, 9, 13, 6 and 8. Evaluate both conditions. Construct another candidate with the same mean that fails the individual rule. Describe how to handle an unmatched rider.

### Hint

Subtract each candidate wait from the corresponding baseline. Preserve the candidate total while transferring some waiting time from one rider to another.

### Solution

Savings are 2, 5, −1, 0 and 2 minutes. Their sum is eight, so the mean is 1.6. The largest increase is one minute. Both checks pass on these five observations.

Move two minutes of waiting from the first candidate rider to the third. Candidate waits become 4, 9, 15, 6 and 8. The total stays at 42 and the mean saving stays at 1.6. The third rider now waits three minutes longer, so the individual limit fails. Join runs by a unique rider identifier. Mark a missing or duplicate observation as an incomplete comparison and investigate the cause before issuing a pass.
