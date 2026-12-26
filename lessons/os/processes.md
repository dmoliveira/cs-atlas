# If two workers each add one, why might the answer be one?

A thumbnail generator divides a batch of photos between two workers. Each finishes one photo and increments a completed counter. The dashboard reports one. That result could come from independent counters in two processes or from overlapping updates to a single counter. How would you distinguish these explanations before changing any code?

## Draw the boundary around the data

A **process** is an execution environment with an address space and resources such as open files. A thread is a flow of execution with its own position in the program, register state and usually a stack. Threads in the same process normally share access to the process’s data. Separate processes can arrange to share a region, but ordinary private variables belong to their own address spaces.

Draw a box for each process and a dot for every stored counter. Connect each worker to the dot it reads. If two independent processes each start with a private zero, each can correctly report one after finishing a photo. Reading either one alone answers a local question. A global total requires combining the reports or directing both events to an owner of the total.

Identical source code does not guarantee identical storage. Even identical numeric virtual addresses can translate to different physical frames. Conversely, two processes can intentionally map one shared region at different virtual addresses. A diagram of the actual ownership and communication paths gives better evidence than a comparison of printed addresses.

## Decompose a shared increment

Imagine two workers operating on a shared integer in a model where each read or write is indivisible, but a full increment consists of three operations. Read the current number into a local register. Compute its successor. Store the result into the shared position. Switching workers between any of these operations is allowed.

~~~text
Worker A               Worker B
localA = count         localB = count
localA = localA + 1    localB = localB + 1
count = localA         count = localB
~~~

Each worker can perform its own arithmetic correctly while the pair loses an update. The program needs a rule that protects the complete read-modify-write operation. A lock held across the whole change, a suitable atomic increment, or a single owner processing completion messages can supply that rule. The concrete implementation depends on the language’s concurrency rules.

A useful comparison is to run each worker with its own subtotal, then combine both after they finish. This avoids a contested update for every photo. It also changes when the dashboard can show a consistent total. The right design depends on whether the display needs live results or just a final report.

## Find the lost write

Both workers share one counter initialized to zero. Trace the operations in the order shown. The local columns refer to values held privately by each worker. A dash indicates that the worker has not yet loaded its register.

| Event | A local | B local | Shared count |
| --- | --- | --- | --- |
| A reads | 0 | – | 0 |
| B reads | 0 | 0 | 0 |
| A adds | 1 | 0 | 0 |
| A stores | 1 | 0 | 1 |
| B adds | 1 | 1 | 1 |
| B stores | 1 | 1 | 1 |

Find the last moment at which B could have obtained the new one from A. Its only read happened before A stored. Moving B’s entire three-step operation after A’s would produce two. The existence of one successful order is insufficient for a guarantee over every allowed order.

## A lock around too little work

A developer adds a lock only around each final store. The two workers may still both read zero and calculate one before reaching that lock.

1. Each worker reads zero and prepares to write one.
2. The lock makes the workers perform their stores one at a time.
3. Two serialized stores guarantee that the final counter equals two.

### Feedback

1. The model allows both loads before either store. Each worker can retain a private copy of the incremented value.
2. A worker must release the lock before the other can enter the protected store. Neither is required to load the value again.
3. **First error.** The writes can be 1 followed by 1. The lock must protect the read, increment and store together, or the implementation must perform one atomic increment.

## Combine progress reports that may be repeated

Two independent workers A and B each process a fixed partition of unique photos. They send cumulative counts for a single batch. The dashboard receives A2, B1, A2, A4, B3, B2 in that order. Messages may arrive late or twice. Give an update rule that shows the best confirmed total after every message. Explain the assumption that would fail when the next batch begins.

### Hint

Keep one entry per worker. A cumulative count within a batch can stay the same or increase, even when reports arrive out of sequence.

### Solution

Initialize both entries to zero. For each worker, retain the maximum of its stored count and its incoming count. Display the sum of the entries. The totals are 2, 3, 3, 5, 7 and 7. The repeated A2 adds nothing and the late B2 cannot erase B3.

This works because the partitions do not overlap, each count is cumulative and the number finished never decreases within a batch. A new batch may start again at zero. Include a batch identifier and keep separate state per batch so delayed reports from yesterday cannot inflate today’s total.
