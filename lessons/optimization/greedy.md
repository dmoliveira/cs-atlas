# Can you pack the most talks into one room by making one decision at a time?

A student conference has one lecture room. Every proposal has a fixed start and finish time. The organizers want to accept as many talks as possible without overlap. The shortest talk looks attractive. The earliest start looks attractive too. Which local decision can you defend for every valid schedule, and where does that defense break if the organizers change the objective?

## Define compatibility and choose a rule

Treat each proposed talk as a half-open interval [start, finish) with finish strictly greater than start. Two talks can meet at an endpoint. There is no setup time and all talks have equal value. The job is to maximize the number accepted. These assumptions make it possible to compare choices by the room they leave for later talks.

Take the available talk with the earliest finishing time. Discard proposals that begin before it finishes and repeat. In code, sort a copy by finish time and scan once. Track the end of the last accepted talk. Use a fixed secondary order to make the chosen schedule reproducible when finish times tie.

~~~js
function schedule(talks) {
  const sorted = [...talks].sort((a, b) =>
    a.end - b.end || a.start - b.start)
  let free = -Infinity
  const chosen = []
  for (const talk of sorted) {
    if (talk.start < free) continue
    chosen.push(talk)
    free = talk.end
  }
  return chosen
}
~~~

~~~try
// Extend the first talk by one minute. Does the best schedule still contain three talks? Check the case where one ends exactly as another begins.
const talks = [[1, 2], [2, 4], [1, 5], [4, 6]]
console.log(schedule(talks.map(([start, end]) => ({start, end}))))
~~~

Sorting can take O(n log n) time with a suitable comparison sort, followed by a linear scan. The running time is easy to explain. Correctness requires a separate argument that committing to a talk never reduces the best achievable count.

## Exchange the first talk of an optimum

Suppose some talks are available. Take an optimal schedule O and order its talks chronologically. Call its first talk a and let g be the greedy choice. By definition, g finishes no later than a. Every later talk in O begins at or after the finish of a. Each therefore also begins at or after the finish of g.

Replace a with g. The result is feasible and contains exactly as many talks as O. If g already was a, there is nothing to change. A positive-duration g cannot be a later talk in O and also finish no later than its first talk. We have shown that at least one optimal schedule begins with the greedy choice.

Remove that first talk and restrict attention to the remaining compatible proposals. If the continuation were suboptimal for the smaller problem, replacing it by a better one would improve the original optimum. Apply the same exchange recursively until no talks remain. This proves optimality without claiming that every optimal schedule must have the same first talk.

## Compare candidates on one afternoon

Use hours counted from noon. Process the proposals already sorted by finish time. Track the current time when the room becomes free and give the precise reason for every rejection.

| Talk | Interval | Decision | Free from |
| --- | --- | --- | --- |
| A | [1, 3) | Accept first finish | 3 |
| B | [0, 4) | Starts before 3 | 3 |
| C | [3, 5) | Accept exact boundary | 5 |
| D | [4, 6) | Starts before 5 | 5 |
| E | [5, 7) | Accept exact boundary | 7 |
| F | [6, 8) | Starts before 7 | 7 |

The greedy schedule contains A, C and E. Starting with B can yield B, D and F, another optimum. This is a useful test for a grader. Check that the returned intervals are compatible and the count is optimal. Requiring one particular list of names could reject a different valid solution.

## The shortest talk first

Consider talks A = [0, 4), B = [4, 8) and C = [3, 5). A reviewer proposes choosing the shortest available talk first.

1. Among the three proposals, the shortest must also finish earliest.
2. C lasts two hours, while A and B each last four hours.
3. Replacing A with C in the schedule A then B keeps the second slot available.

### Feedback

1. **First error.** C lasts only two hours but ends at 5. A lasts four hours and ends at 4. The start times differ, so duration alone cannot order the finish times.
2. Those durations are correct. Place all three on one axis to see why lengths hide a conflict.
3. B starts at 4, an hour before C ends. The proposed exchange loses B. A then B fits two talks while selecting C leaves room for neither alternative.

## Test a change in the objective

Three proposals are X = [0, 2) worth 3 points, Y = [2, 4) worth 3 and Z = [0, 4) worth 10. Compute the greedy total and the true maximum value. Identify the failed line of the exchange proof. Propose a recurrence for the weighted version after sorting by finish time, defining any extra index you need.

### Hint

For each final candidate i, split optimal solutions into those that skip it and those that accept it. In the second class, only an earlier compatible prefix remains available.

### Solution

The greedy sequence X, Y scores six, while Z alone scores ten. Exchanging Z for X preserves the number of selected talks in that one-step exchange, but loses seven points. The original proof depended on equal value.

Number talks from one and let p(i) be the last earlier index whose finish is at most the start of i, or zero if none exists. With V(0) = 0, use V(i) = max(V(i − 1), value(i) + V(p(i))). Skipping and taking cover all feasible solutions. Finishing-time order makes the compatible earlier candidates a prefix, so the recurrence only reads entries already computed.
