# Which task should a team speed up to ship a day earlier?

A campus exhibition needs a printed guide, an interactive kiosk and a final rehearsal. Two team members each offer to save one day on their own task. One offer moves the opening earlier and the other changes nothing. How can the team identify the work that controls the finish date and measure how much delay the other tasks can tolerate?

## Turn dependencies into an order of computation

Draw a directed edge from each prerequisite to each task that depends on it. This convention makes incoming edges the requirements of a task. A **directed acyclic graph**, or DAG, has no directed cycle. A topological order lists the vertices so every edge goes from an earlier task to a later one.

Count each task’s unmet prerequisites. Put every task with count zero into a ready collection. Repeatedly remove one ready task, append it to the order and decrease the count for each dependent. When a count reaches zero, add that dependent to the ready collection. Ties allow several valid orders. If tasks remain and none is ready, following the remaining prerequisite edges backward must eventually revisit a vertex, revealing a cycle somewhere among the unresolved work.

A topological list determines a safe order in which to calculate times. It does not require independent tasks to run one after another. Assume unlimited workers, fixed positive durations and no setup costs. Every ready task can start as soon as its final prerequisite finishes.

## Calculate early and late times

For a task v, define its earliest start ES as the maximum earliest finish among its prerequisites, or zero when there are none. Its earliest finish EF is ES plus its duration. In a topological pass every needed predecessor value is available. The project finish is the greatest EF among terminal tasks.

To find the latest safe start, work backward from that project finish. A terminal task’s latest finish LF equals the project finish. For an earlier task take the smallest latest start among its immediate successors. Its latest start LS equals LF minus its duration. The difference LS − ES is its total **slack** under this model.

A path whose durations sum to the project finish is a critical path. Every task on it has zero slack. A delay on such a task pushes completion later unless some other change compensates. Shortening a zero-slack task need not advance completion if another equally long route still fixes the finish. Inspect all critical paths before assigning additional effort.

## Plan an exhibition in parallel

Design A takes two days. After A, writing B takes four and kiosk code C takes three. Proofreading D takes one after B. Integration E takes two after both B and C. Rehearsal F takes one after D and E. Compute the forward pass first, then verify the backward values.

| Task | Earliest start | Earliest finish | Latest start | Slack |
| --- | --- | --- | --- | --- |
| A | 0 | 2 | 0 | 0 |
| B | 2 | 6 | 2 | 0 |
| C | 2 | 5 | 3 | 1 |
| D | 6 | 7 | 7 | 1 |
| E | 6 | 8 | 6 | 0 |
| F | 8 | 9 | 8 | 0 |

A → B → E → F lasts 2 + 4 + 2 + 1 = 9 days. Integration waits for B even though C finishes on day five. Saving a day on C alone cannot move E. Saving a day on B brings its finish to day five, allowing E to finish on day seven and F on day eight.

## The longest individual task

A reviewer claims B is the only task worth changing.

1. B is the longest single task in the original plan.
2. A, E and F each have shorter durations than B.
3. Shortening any task except B cannot reduce the project finish.

### Feedback

1. B takes four days, more than any other single task. The observation concerns individual durations.
2. Each of the named tasks is shorter and also lies on the original critical path.
3. **First error.** Reducing E from two days to one lets E and D finish at seven and F finish at eight. Path length and competing dependencies determine the effect.

## Find the new bottleneck after two improvements

First shorten B to three days and leave the other durations unchanged. Identify all critical paths. Now the team can shorten exactly one of B, C or E by another day. Which choice advances the finish, and by how much? Finally explain why these calculations might be too optimistic if the same person must perform both B and C.

### Hint

After the first change, compare the two arrival times at E. Recompute the maximum at every join. Keep the path through D in the calculation too.

### Solution

With B and C both finishing at five, E finishes at seven and D at six. F finishes at eight. The two critical paths are A → B → E → F and A → C → E → F. Shortening B or C alone leaves the other path at eight days.

Reducing E to one day lets it finish at six, alongside D. F then finishes at seven, saving one day. The calculation assumed that B and C could run simultaneously. A single person assigned to both creates an extra resource constraint. The longest dependency path is still a lower bound, but a feasible staffed schedule may take longer.
