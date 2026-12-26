# Did the printer accept the job before the connection failed?

A student submits a poster to a print queue. The network connection closes before the confirmation appears. The job may have been lost on the way to the server, or it may already be waiting behind another job. Sending another request could recover the missing poster or create a second copy. What would let a retry mean “finish my earlier request” instead of “print another poster”?

## Separate the request from its effect

Imagine three events. The client sends a request, the server commits a new queue entry and the client receives the result. A timeout can occur without the first event reaching the server, during processing, or after the commit when the reply is delayed. From the client’s perspective all three can look identical. A local deadline limits how long the client waits. It does not determine what the server did.

An operation is **idempotent** with respect to an effect when performing the same operation more than once leaves that effect as if it occurred once. Setting a display to a particular brightness can have this property. Adding one new print job generally does not. Repeating a set operation can also interact with other changes, so define what concurrent updates are allowed and which observable effects matter.

A timestamped log entry, a notification and a physical print are different effects. Ensuring one queue entry does not by itself ensure exactly one piece of paper emerges from a device. Put the guarantee at a precise boundary where the implementation can enforce and verify it.

## Remember one logical request across attempts

Let the client assign a stable operation id when the student presses Print. Keep that id for every attempt to finish this intent. A later independent press for another copy receives a new id even if the document is identical. Scope the id to the submitting account and associate it with the original request details.

On the server, look for a committed result for that operation. If it exists and the details match, return the saved job id. If the same id accompanies different details, report a conflict. For a new operation, create the queue entry and record the operation’s result together in one transaction. A unique constraint and proper concurrency handling must prevent two overlapping attempts from both creating jobs.

The record needs a lifetime. If retries are accepted for seven days but the remembered results disappear after an hour, a late attempt can recreate an old effect. Align retention with the actual retry contract. Also define how a caller can retrieve the status of an operation that is still in progress.

## Replay a lost reply and a deliberate second copy

The queue starts empty. The student wants one poster under operation K, then deliberately requests another under operation L. The first response is lost after the server commits. Each row describes the server’s durable state after the event.

| Event | Stored operation results | Queue entries | Client observation |
| --- | --- | --- | --- |
| K commits | K → 41 | 41 | Waiting |
| Reply lost | K → 41 | 41 | Timeout |
| Retry K | K → 41 | 41 | Job 41 |
| Send L | K → 41, L → 42 | 41, 42 | Job 42 |
| Retry L | K → 41, L → 42 | 41, 42 | Job 42 |

There are four submitted attempts but only two independent intentions. Deduplicating solely by document contents would suppress the desired second copy. Assigning a fresh operation id to every retry would allow an extra entry after the lost response. The identifier belongs to the intended action.

## A memory table with a dangerous gap

A developer proposes two separate durable writes. First add the print job and commit it. Then store the operation id and job id in a second transaction.

1. Because both writes eventually use durable storage, no crash can leave a job without its operation record.
2. A retry that does not find the operation record must therefore be new.
3. In that case, creating a fresh job is always safe.

### Feedback

1. **First error.** A crash between commits leaves the job durable and its operation record absent. Combine the writes atomically or make the operation id part of the uniquely constrained job itself.
2. An absent record is ambiguous under the proposed split. It could mean that only the first transaction finished.
3. A retry after that partial commit can insert a second copy. Test recovery at every boundary between durable effects.

## Bound a retry schedule under failure

A client starts an attempt at time zero. Each attempt times out after two seconds. After failures, it waits one, two and four seconds respectively before the next attempt, with at most four attempts total. Calculate every start time and the final deadline. If the server commits the first attempt at 1.8 seconds but every reply is lost, what can the client safely tell the student? Describe one reason to vary the waiting times across clients.

### Hint

Measure each waiting interval from the end of the previous attempt. Distinguish a limit on further transmissions from knowledge of the remote result.

### Solution

The first attempt ends at 2 and the next starts at 3. It ends at 5, so the third begins at 7. That ends at 9, making the fourth start at 13 and finish at 15 seconds. All four should carry the same operation id.

After the final timeout the client can say that submission could not be confirmed and offer a status lookup for the original request. Declaring that nothing printed would exceed the evidence. Small randomized variations in the waiting intervals can spread retries from many clients across time after a shared interruption. A retry limit still matters when the service cannot recover quickly.
