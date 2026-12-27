# Choose a replica policy for a queue dashboard

Five replicas hold the latest completed job number. A write waits for three acknowledgments. A dashboard reads three arbitrary replies and takes the largest committed version. Assume one writer, increasing versions and no ongoing writes while the dashboard reads.

The latest update has reached A, B and C. D and E are one version behind. A read that reaches C, D and E still finds the update. If only D and E respond, the dashboard lacks that guarantee.

Suppose two replicas are unavailable. Both reads and writes can still reach three if all remaining replicas respond. If a third fails, only two replies are available. The protocol must report that its requirements were unmet.

A team wants faster dashboard reads. They propose a read size of two. Raising the write size to four restores overlap because 4 + 2 exceeds five. Every possible pair of replicas now includes at least one member of a completed write.

The cost appears during failure. With two unavailable replicas the dashboard can still read, but the writer cannot collect four acknowledgments. A workload with many readers may still benefit from this choice if occasional write delays are acceptable.

### Predict

For five replicas, read size two and write size four, how many unavailable replicas can reads tolerate and how many can writes tolerate? Enter reads first.

### Hint

Subtract the required number of replies from five for each operation.

### Answer

**3, 1**. Reads can proceed with two available replicas. Writes need four.

## Count stale reads when overlap is optional

Keep the write size at three and reduce the read size to two. Assume every unordered pair is equally likely to respond, the write has reached exactly three replicas, and the other two still hold the previous version.

There are ten pairs. Exactly one pair, D and E, misses the write entirely. The stale-read probability is 1/10 under this sampling model.

For a larger example, suppose five replicas carry the newest value out of eight total. Of the 28 pairs, three can be formed entirely from the three older replicas. The stale-read probability is 3/28.

These calculations depend on how the read set is chosen. If the dashboard always contacts the two geographically closest replicas first, and those replicas happen to lag, the risk could be much higher. A probability based on uniform selection cannot substitute for a guaranteed intersection.

### Predict

Seven replicas hold a record. Four have the latest version. How many distinct two-replica read sets can miss it completely?

### Hint

Choose two members from the three older replicas.

### Answer

**3**. The three older replicas form three distinct unordered pairs.

## Find the smallest read size that meets both goals

Write `readSize(n, writes, failures)` for n positive replicas, a write size between one and n, and a maximum number of unavailable replicas from zero to n. Return the smallest positive read size that always intersects a completed write and allows both reads and writes with that many replicas unavailable. Return null if impossible.

### Starter

~~~js
function readSize(n, writes, failures) {
  return n - writes + 1
}
~~~

### Test cases

~~~json
[
  [[5,3,2],3],
  [[5,4,2],null],
  [[5,4,1],2],
  [[7,3,3],null],
  [[7,4,3],4],
  [[1,1,0],1],
  [[1,1,1],null]
]
~~~

### Hint

The minimum size for intersection is one more than the number of replicas outside the write set. Both operations must fit within the remaining live population.

### Solution

~~~js
function readSize(n, writes, failures) {
  const live = n - failures
  const reads = n - writes + 1
  return writes <= live && reads <= live ? reads : null
}
~~~

A smaller read could fit entirely outside the write set. The returned size rules that out. When that minimum exceeds the live population, increasing it cannot help. The same live population must be sufficient for the fixed write requirement.

Try each possible write size for seven replicas. The feasible values change with the failure target. Record the assumptions under which the largest returned committed version represents the latest completed write.

## Allocate replicas between reads and writes

A service stores each record on eight replicas. Up to two may be unavailable. A completed write has reached the chosen number of replicas. Each read must include at least one replica from that write, regardless of which available replicas respond first.

The worst allowed failure leaves six live replicas. A write can use at most six, and the read size must be at most six as well. Together the two sizes must exceed eight to force a shared replica.

Try four write sizes. For each, the smallest safe read size is the number outside the write set plus one. Increasing the write size by one lets the service read from one fewer replica.

These are counts of participating replicas. A service that allows concurrent updates still needs a rule for deciding which version to return when the read finds several different values.

### Inputs

~~~json
[
  ["Write to three",[8,3,2]],
  ["Write to four",[8,4,2]],
  ["Write to five",[8,5,2]],
  ["Write to six",[8,6,2]]
]
~~~

### Predict

Under the same failure bound, what is the largest write size that still lets a read finish with only two responses? Enter zero if none works.

### Hint

For a read of size two, the write size would have to exceed six. Compare this with the number of live replicas.

### Answer

**0**. A write to seven or eight would force overlap with two responses, but either could require an unavailable replica. No size satisfies both conditions.

### Observations

~~~json
[
  [6,"Five replicas may lack the completed write. Reading from six forces the sixth to overlap the write set."],
  [5,"The read needs five responses because a set of four could avoid the four writers entirely."],
  [4,"There are at most three replicas outside the write set. Four responses force overlap."],
  [3,"A write uses all six available replicas in the worst case. A read still needs three to cover arbitrary choices of replicas."]
]
~~~

### Transfer

The service now needs to tolerate three unavailable replicas. It expects four times as many reads as writes and charges one unit per participating replica. Which write and read sizes minimize the cost of four reads and one write while preserving overlap?

### Worked solution

Only five replicas may be available. The feasible minimal pairs are four writes with five reads, or five writes with four reads. The costs are 4 + 4 × 5 = 24 and 5 + 4 × 4 = 21. Choose five replicas for a write and four for a read. A larger read adds cost without improving the required guarantee.
