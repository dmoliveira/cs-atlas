# Can a reader miss a completed write when five replicas hold the record?

A shared timetable is stored on five replicas. A publisher reports success after three machines acknowledge a new room assignment. A reader then asks three machines for the schedule. Must at least one reply come from a replica that acknowledged the update? If it does, what additional rules let the reader choose the right value?

## Turn the protocol into a counting argument

Call the fixed replica set size N. A completed write has acknowledgments from a set A of W distinct replicas. A read collects responses from a set B of R distinct replicas. The sets are drawn from the same membership list. The union cannot contain more than N members.

~~~text
size(A ∩ B) = W + R − size(A ∪ B)
size(A ∩ B) ≥ W + R − N
~~~

Together with the fact that sizes cannot be negative, the guaranteed overlap is max(0, W + R − N). If W + R > N, every such pair of sets intersects. If the sum is at most N, a writer can use one set and a reader can choose entirely different replicas. An overlap may still happen, but the sizes alone cannot require it.

With five replicas and three acknowledgments each way, the guaranteed overlap is one. For write set {A, B, C} and read set {C, D, E}, only C participates in both. A reader that returns the first two responses could hear only from D and E. The guarantee concerns the responses actually used.

## State what the intersection can tell you

For a simple one-writer exercise, assume each committed update has a strictly increasing version, no write is in progress during the read, acknowledgments require durable storage, replicas never replace a newer version with an older one and all returned versions correspond to completed updates. If a read sees at least one replica from the latest write, choosing the greatest returned version supplies that update.

Change any of the assumptions and the conclusion needs more work. A writer can fail after reaching only one replica. Another writer might propose a different value at the same version. Membership could change between operations. Set overlap by itself cannot establish how to handle incomplete operations, order competing writers or certify which values are committed.

Larger response sets can also make operations wait for more machines. A five-machine deployment requiring four acknowledgments can complete that step with one unreachable machine but cannot tolerate two missing responses. The corresponding read size may be smaller. Describe both the consistency argument and the conditions under which clients can obtain a result.

## Compare several sizes on the same five replicas

Let N = 5. Assume every available replica responds eventually and unavailable replicas send no response. Determine the minimum overlap of a completed write and a read. Then count how many unavailable machines each separate operation can tolerate.

| W | R | Guaranteed overlap | Write tolerates | Read tolerates |
| --- | --- | --- | --- | --- |
| 2 | 3 | 0 | 3 | 2 |
| 3 | 3 | 1 | 2 | 2 |
| 4 | 2 | 1 | 1 | 3 |
| 4 | 3 | 2 | 1 | 2 |
| 5 | 1 | 1 | 0 | 4 |

The second and third rows both guarantee at least one common replica but distribute availability differently. If writes also need pairwise intersection with other writes, test 2W > N separately. Even that additional intersection requires a protocol for deciding between proposals. It does not turn independent writers into a single ordered source automatically.

## A majority taken over old values

Replicas A, B and C acknowledge version 8. D and E still store version 7. A reader obtains responses from C, D and E under the single-writer assumptions.

1. The read set intersects the completed write set in C.
2. Since a majority of the read replies carry version 7, a majority vote on their contents must return the newest value.
3. The reader should display version 7.

### Feedback

1. C belongs to both sets. The counting guarantee has been met exactly.
2. **First error.** The intersection can be a single replica. A majority of the replies may still be stale. Under the given assumptions choose the greatest committed version.
3. Version 8 is present in C’s response. Returning 7 would ignore the only evidence of the latest completed update in this read.

## Design a seven-replica policy with asymmetric requirements

With seven fixed replicas, reads must remain possible with four machines unavailable and writes with two unavailable. Require every completed read set to intersect every completed write set, and every two write sets to intersect. Find all positive integer choices of R and W satisfying these requirements. Can you also guarantee two shared replicas between each read and write?

### Hint

Translate availability into upper bounds on the set sizes. Compare the largest possible sum with the minimum needed for nonempty intersection.

### Solution

Four unavailable machines leave at most three replies for a read, so R ≤ 3. Two unavailable leave at most five acknowledgments for a write, so W ≤ 5. Intersection requires R + W ≥ 8. The largest possible sum is already eight, forcing R = 3 and W = 5.

Two write sets then intersect in at least 10 − 7 = 3 replicas. A read and write share at least 3 + 5 − 7 = 1. A guarantee of two would require a sum of at least nine, impossible under the given availability limits. This is a numerical constraint on the set sizes independent of how versions are compared.
