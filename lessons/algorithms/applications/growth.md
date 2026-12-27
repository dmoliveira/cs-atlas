# Is it worth sorting before the first search?

An archive stores 32 readings in arrival order. A technician wants to know whether one particular timestamp appears. A linear search inspects the readings in order until it finds a match. A binary search can discard half the remaining candidates at a time, provided the readings are already sorted.

Make the comparison fair by counting the same operation in each algorithm. One inspection means reading a record’s key and comparing it with the target. A missing key forces a linear search to inspect all 32. A binary search using the lower middle of a closed interval needs at most six inspections on 32 keys.

To see where six comes from, follow the largest surviving interval. After each unsuccessful comparison its size can be at most half the previous size, rounded down. The sequence of sizes is 32, 16, 8, 4, 2, 1 and 0. There are six comparisons before the interval is empty.

If the archive is unsorted, the technician must account for preprocessing. Suppose building a sorted index costs 160 inspections and every query takes the worst-case number above. A single query costs at most 166 with the index and 32 by scanning. Ten such queries cost at most 220 with the index and 320 by scanning.

This is an explicit cost model. It assumes that one comparison during indexing costs as much as one during a lookup. A real implementation might spend additional time moving records or loading pages from storage. The model gives a prediction to test, and the assumptions explain where a measurement could differ.

### Predict

With those costs, what is the smallest whole number of worst-case queries for which building the index and then searching uses strictly fewer inspections?

### Hint

Each query saves 32 − 6 inspections after the index exists. Find the first number of queries whose combined savings exceed 160.

### Answer

**7**. Six queries save 156, which falls short. Seven save 182. The indexed plan costs 202 versus 224 for scanning.

## Compare growth under a different workload

Suppose the first record is the most popular one. Every query now succeeds at the first inspection of a linear scan. For these queries a worst-case comparison between algorithms says little about the actual outcome.

Use a workload containing three matches at the front and one missing key. A linear scan spends 1 + 1 + 1 + 32 = 35 inspections. If the sorted index places the popular key at its root comparison, the same four queries take at most 1 + 1 + 1 + 6 = 9 after preprocessing.

The largest improvement can come from the misses. If the archive is searched repeatedly for absent records, the linear scan pays the length every time. A binary search pays roughly the logarithm of the length. Doubling the archive doubles the scan cost but adds at most one inspection to the binary worst case.

The comparison also depends on how often the archive changes. If a single update forces a full index rebuild, split the workload into periods between rebuilds. The savings from earlier periods cannot justify a future rebuild with only one query.

When reporting a benchmark, include the number of queries, the fraction that miss, the distribution of successful positions and whether index construction was timed. Two studies that specify these quantities can disagree about the winner for a good reason.

### Predict

An index costs 80 inspections. Each search needs six inspections with the index and 26 without it. After four queries, has the indexed plan used strictly fewer inspections?

### Hint

Include the setup cost before comparing the two plans.

### Answer

**no**. The indexed total is 80 + 4 × 6 = 104. The scan also uses 4 × 26 = 104. The fifth query would make the indexed plan strictly cheaper.

## Calculate the first profitable query count

Implement `breakEven(setup, scan, indexed)` for nonnegative integer inspection counts. Return the smallest positive number of repeated queries for which setup plus indexed work is strictly below scan work. Return `null` if no such count exists.

### Starter

~~~js
function breakEven(setup, scan, indexed) {
  if (indexed >= scan) return null
  return Math.ceil(setup / (scan - indexed))
}
~~~

### Test cases

~~~json
[
  [[160,32,6],7],
  [[80,26,6],5],
  [[0,10,2],1],
  [[9,3,3],null],
  [[120,4,7],null],
  [[21,9,3],4]
]
~~~

### Hint

Solve the strict inequality for the query count. The next integer above an exact quotient is needed even when the quotient is already whole.

### Solution

~~~js
function breakEven(setup, scan, indexed) {
  const saving = scan - indexed
  if (saving <= 0) return null
  return Math.floor(setup / saving) + 1
}
~~~

A positive saving is necessary. Once it exists, q queries save q times that amount. The greatest q that cannot cover setup strictly is the floor of setup divided by saving. Adding one gives the first profitable count.

With zero setup the first query already wins. With equal search costs the two plans may tie forever. Include both cases when you report the crossover in your search project.

## Measure how one saved inspection changes the crossover

A search service would spend 48 key inspections building a sorted index. A scan costs twelve inspections per query. The engineering team can choose among several lookup implementations with different costs after indexing.

For each query, subtract indexed work from scan work. If this saving is positive, the index eventually pays for itself. A saving of six offsets the setup exactly after eight queries. The ninth is the first strict improvement.

Now reduce the saving to one inspection per query. That small difference takes much longer to recover the setup cost. A zero or negative saving means that increasing the number of searches cannot make the indexed version cheaper.

The trial output gives the first profitable query count. A null result says the crossover never occurs in this model. Compare the program’s answers with the two total costs at the preceding and reported counts.

### Inputs

~~~json
[
  ["Eight saved",[48,12,4]],
  ["Six saved",[48,12,6]],
  ["One saved",[48,12,11]],
  ["No saving",[48,12,12]]
]
~~~

### Predict

How many indexed versions are already strictly cheaper after ten queries?

### Hint

Compare ten with each finite crossover. A version remains cheaper after the crossover because its per-query saving is positive.

### Answer

**2**. Only the first two versions have crossed their thresholds. At ten queries their totals are 88 and 108 inspections against 120 for scanning.

### Observations

~~~json
[
  [7,"At six queries the two totals tie. The seventh creates a saving."],
  [9,"The setup exactly consumes the first eight savings."],
  [49,"Forty-eight queries just recover the setup. One more is needed."],
  [null,"The indexed plan keeps its fixed disadvantage at every query count."]
]
~~~

### Transfer

Suppose the first version must rebuild its index after every six queries because the data change. Does a workload of sixty queries make indexing cheaper? Explain the difference between this case and a single static archive.

### Worked solution

Every six-query period costs 48 + 6 × 4 = 72 inspections with the index and 6 × 12 = 72 without it. Ten periods still tie at 720. A static archive pays setup once and would cost only 288 inspections for the same sixty queries.
