# How do two students share a bucket without sharing a grade?

A tutor wants to look up quiz scores by student number. There are only 27 students but their numbers reach into the thousands. Allocating a slot for every possible number seems wasteful. Reducing each number to a small bucket position saves space, but student 12 and student 52 might land together. What information keeps their records separate?

## Specify the map before choosing its storage

A **map** associates each present key with a value. Setting a previously unseen key creates a record. Setting the same key again replaces its value. Looking up a missing key needs a result that can be distinguished from a real score of zero. Deleting a key should leave the other records intact.

A small implementation can store a list of pairs and compare keys in order. That is simple, though a miss scans all the pairs. A table of buckets adds a preliminary step. Compute a bucket index from the key, then search only the pairs in that bucket. For nonnegative integer keys and m positive buckets, try the remainder after division by m.

~~~text
m = 4
bucket 0    (12, 81)   (52, 94)
bucket 1    (17, 72)
bucket 2    empty
bucket 3    (23, 0)
~~~

Equal keys must always lead to the same bucket for a fixed table. Different keys can also reach that bucket. This second event is a **collision**. Keeping a list of complete records at each position is called separate chaining. The final key comparison is what makes the result exact.

## Account for both the usual case and the worst one

Suppose there are n entries and m buckets. The average number of entries per bucket is n/m, the **load factor**. If the keys spread evenly and this ratio stays small, a lookup usually examines few records. A low average alone offers no guarantee for a particular student number. If every assigned number is divisible by four, the example table uses a single long list.

~~~js
function setScore(buckets, id, score) {
  const chain = buckets[id % buckets.length]
  const row = chain.find((entry) => entry.id === id)
  if (row) row.score = score
  else chain.push({ id, score })
}

const gradebook = Array.from({ length: 4 }, () => [])
setScore(gradebook, 12, 81)
setScore(gradebook, 52, 94)
setScore(gradebook, 12, 83)
~~~

~~~try
// Change the bucket count from four to six. Will the same two IDs still collide? Check whether the repeated ID gets a new row.
console.log(gradebook)
~~~

The initializer creates a fresh array for each bucket. Filling every position with one shared empty array would make all the bucket references point to a single list. The numbers in the example are already validated integers. An application that accepts text would also need a consistent rule for keys such as `"012"` and `"12"`.

## Audit a lookup, an update and a deletion

Start with five empty buckets. Track only bucket 2 and the total number of distinct keys. A lookup that finds no pair returns “missing”. Each row operates on the previous state.

| Operation | Bucket 2 after | Size | Result |
| --- | --- | --- | --- |
| Set 7 to 60 | 7→60 | 1 | New key |
| Set 12 to 0 | 7→60, 12→0 | 2 | Collision |
| Set 8 to 90 | 7→60, 12→0 | 3 | Bucket 3 changes |
| Set 7 to 65 | 7→65, 12→0 | 3 | Replacement |
| Remove 7 | 12→0 | 2 | Retain 12 |
| Look up 12 | 12→0 | 2 | Score zero |

Check the size by listing the remaining keys, 8 and 12. The zero belongs to an actual record. A program that returned “missing” whenever the score was false in a Boolean test would incorrectly erase this distinction. Test presence by finding a matching pair.

## A table that loses records when it grows

A table using remainders expands from four buckets to eight. The key 6 is present.

1. The old position for 6 is bucket 2.
2. Copying every old bucket to its original index in the larger array preserves lookup behavior.
3. Looking up 6 will still search the list at index 2.

### Feedback

1. Dividing 6 by 4 leaves remainder 2. This establishes the original location.
2. **First error.** The table size participates in the index calculation. Compute the new position of every key and move its record accordingly.
3. The new lookup uses 6 % 8 = 6. It will miss a record stranded at position 2.

## Choose a layout for patterned identifiers

A lab stores keys 3, 11, 19, 27, 35 and 43. Compare separate chaining with eight buckets and with seven buckets. For each layout, find the longest chain and the mean number of key comparisons for a successful lookup if every stored key is equally likely. Search each list from its front. Explain why adding a bucket can make this workload worse.

### Hint

Write the sequence of remainders for each candidate. In a list of length k, successful searches cost one through k comparisons depending on position.

### Solution

All six keys have remainder 3 with eight buckets. The longest chain has length six and successful searches cost (1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5 comparisons on average.

With seven buckets the remainders are 3, 4, 5, 6, 0 and 1. Every occupied bucket contains one entry, so both the longest chain and the mean comparison count are one. The step between successive identifiers is eight, exactly the larger table size. Changing the size changes how this pattern interacts with the index rule. These six measurements give a reason to test representative keys before predicting performance.
