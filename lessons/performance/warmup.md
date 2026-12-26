# Should the slowest run be removed from the benchmark?

The first export of a class schedule takes 420 milliseconds. The next four take about 60. A developer wants to discard the first run before publishing a speedup. The course coordinator points out that many students export exactly once. Which result would predict their experience, and how can the benchmark address both first use and repeated use?

## Define the starting state as part of the workload

A **cold start** includes work associated with the initial conditions of a run. An editor may need to load a document, build an index, allocate a buffer or prepare an execution path. A subsequent operation may reuse some of that state. A warm measurement describes a workload where the relevant preparation has already occurred.

Cold and warm are relative to particular resources. Starting a new process can reset its own memory while files remain cached by the operating system. Reloading a page can reconstruct application state while leaving downloaded assets available locally. Say precisely what was recreated, what was reused and when the clock started.

For a session with exactly n exports, suppose the first costs C and each later one costs W. The total is C + (n − 1)W. Dividing by n gives W + (C − W)/n. That model predicts the average cost per export for a session of that length. It also makes clear why the same preparation cost can dominate a short interaction and fade into a long session.

## Compare versions under matched conditions

Run both versions on the same input documents, check that their outputs agree and keep the raw timings with version identifiers. Pair the observations by document and starting state. If the machine gradually becomes busier, testing all of one implementation before the other can confound version and time. Vary the execution order across repetitions while preserving the intended reset between trials.

For repeated operations, plot timing against run number before summarizing. A steady plateau may be followed by a second transition, a periodic pause or slow drift. A fixed warm-up policy is easiest to defend when selected on pilot data and then applied consistently to fresh measurements. Choosing the cutoff after seeing which version wins can bias the result.

For one-shot user tasks, collect several independent first-use runs under the same documented conditions. For sustained throughput, use sufficiently long sessions to include ordinary maintenance work. Report both populations if both matter. Excluding startup from one statistic does not remove its cost for the people who encounter it.

## Identify the crossover between two designs

Version A takes 420 ms for its first export and 60 ms for each later export. Version B takes 180 ms initially and 90 ms afterward. Ignore timing variation for the table and compare total elapsed time per session.

| Exports | A total | B total | Faster session |
| --- | --- | --- | --- |
| 1 | 420 ms | 180 ms | B |
| 3 | 540 ms | 360 ms | B |
| 5 | 660 ms | 540 ms | B |
| 9 | 900 ms | 900 ms | Tie |
| 10 | 960 ms | 990 ms | A |
| 20 | 1560 ms | 1890 ms | A |

A begins with a disadvantage of 240 milliseconds. Each subsequent export saves thirty, so eight additional exports recover the initial difference. The first strictly faster A session contains ten exports. Looking only at the warm timings would recommend A for a learner making a single export, where B finishes 240 milliseconds earlier.

## The convenient exclusion

A reviewer measures old version runs of [300, 80, 80] and new version runs of [450, 70, 70] milliseconds. The first observation in each list is a cold start.

1. The warm means are 80 and 70 ms, so the new version is faster for repeated warm exports.
2. The new version also saves time over the entire three-export session.
3. A release note can claim every user saves ten milliseconds per export.

### Feedback

1. Both warm samples show a ten-millisecond saving under that starting state. Keep the scope of this claim explicit.
2. **First error.** The totals are 460 and 590 ms. Two warm savings cannot recover the 150 ms increase in startup time.
3. The first use became slower and the outcome depends on session length. Report cold and warm observations separately with the tested workload.

## Choose a version for a mixture of sessions

Use versions A and B from the main table. In a cohort of 100 sessions, 80 contain one export and 20 contain twenty exports. Calculate aggregate processing time for each version, mean time per export across all exports and mean first-export time. Would your decision change if the objective were only the warm cost?

### Hint

Collect the one-export and twenty-export totals separately before adding them. Count total exports across the cohort. Each session contributes exactly one cold observation.

### Solution

A uses 80 × 420 + 20 × 1560 = 64800 ms. B uses 80 × 180 + 20 × 1890 = 52200 ms. The cohort contains 80 + 400 = 480 exports. Dividing gives 135 ms per export for A and 108.75 ms for B. The first-export times average 420 and 180 ms respectively under this fixed model.

B has the lower aggregate time and quicker first use for this cohort. Looking only at warm costs changes the choice to A, at 60 versus 90 ms. Record session lengths when estimating the effect of an optimization on a real user population.
