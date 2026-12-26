# Why are all three printers idle while every job is waiting?

A fabrication studio has one cutter, one printer and one scanner. Three jobs each reserve one device before requesting a second. The monitoring screen says all three devices are assigned, yet none is doing useful work. Adding another processor changes nothing. How can a diagram prove that the current jobs cannot make progress under their resource rules?

## Draw a graph of who must move first

For each waiting worker draw an arrow to the worker holding the resource it needs. This **wait-for graph** records current blocking relationships. Suppose A owns the cutter and requests the printer, B owns the printer and requests the scanner, and C owns the scanner and requests the cutter.

~~~text
A waits for B
B waits for C
C waits for A
~~~

Assume one instance of each device, exclusive ownership, no forced release and a rule that each worker retains what it holds until it acquires everything needed and finishes. A cannot finish before B releases. B cannot finish before C releases. C cannot finish before A releases. There is no first worker in that circle who can complete normally. This is deadlock.

The conclusion depends on the resource model. With several interchangeable printers, an available second printer or an independent owner about to release one can change the outcome. A graph that records only resource types may then be too coarse to prove deadlock. State how many instances exist and what other events could release a wait.

## Break circular wait with a global order

Give each exclusive device a unique rank. Require workers to request resources in strictly increasing rank order. For example, cutter has rank one, printer two and scanner three. A job needing both scanner and cutter must acquire the cutter first even if it plans to use the scanner first.

Suppose a wait cycle still existed. Each worker in that cycle holds a resource that its predecessor wants and waits for a higher-ranked resource held by its successor. Following the cycle would give a strictly increasing chain of ranks that returns to its starting value. That is impossible. This proof rules out circular waits among resources obeying the order.

The rule can reduce concurrency if a job needs to reserve a low-ranked device early. It also leaves separate questions of fairness. A worker can keep losing access to a popular device while others finish. That is starvation. Two workers can repeatedly release and retry together without completing. That is livelock. Distinguish these outcomes by observing which actions continue to occur.

## Replay a dangerous acquisition sequence

Label the cutter X, printer Y and scanner Z. The original jobs ask for XY, YZ and ZX. Track the owners after every request without imposing a rank order yet.

| Request | Owners of X, Y, Z | New wait edge | Status |
| --- | --- | --- | --- |
| A takes X | A, –, – | None | A can ask for Y |
| B takes Y | A, B, – | None | B can ask for Z |
| C takes Z | A, B, C | None | C can ask for X |
| A asks for Y | A, B, C | A → B | B can still act |
| B asks for Z | A, B, C | B → C | C can still act |
| C asks for X | A, B, C | C → A | Closed cycle |

The first two waits alone form a chain. The last request closes it. If C instead had needed only Z, it could finish and release Z. B could then finish and release Y for A. Monitoring every wait as a deadlock would flag many ordinary queues.

## A local ordering convention

Two teams each document a consistent acquisition order. Team one always requests cutter before printer. Team two always requests printer before cutter.

1. Every worker in each team follows that team’s order.
2. Consistency within each team proves that a cross-team waiting cycle is impossible.
3. The two conventions can remain independent even when they share the same devices.

### Feedback

1. Each local rule can be followed perfectly. The resource graph includes workers from both teams.
2. **First error.** One worker can hold the cutter while another holds the printer, with each requesting the other. The increasing-rank argument requires a common order across all participants.
3. Coordinate the rules for shared resources. Different conventions are harmless only when the interactions cannot create a cycle or another prevention mechanism applies.

## Handle a resource discovered late

A worker already holds a rank-three scanner. Inspecting the document reveals it also needs a rank-one cutter. Design a procedure that preserves the common ordering rule when the needed set is discovered dynamically. What state must be checked again after resources are released? Explain why a timeout with an immediate identical retry is an incomplete progress strategy.

### Hint

List what the worker can save locally before releasing the high-ranked device. Consider another job that edits the shared document during the gap.

### Solution

Save a document identifier, observed version and the discovered resource set. Release the scanner before requesting the cutter. Acquire cutter then scanner in increasing rank order. Recheck the document version and whether the required set is still valid. If the document changed, release safely and recompute the plan before committing any irreversible work.

A timeout can detect an excessive wait, but workers that release and retry in synchrony may recreate the conflict indefinitely. A coordinated queue or a fair arbitration policy can improve progress. The ordering proof covers deadlock for the ranked resources. Eventual access requires a separate scheduling assumption.
