# Which of two equal scores should appear first?

Students submit designs to a contest. The results are sorted by penalty points, fewest first. For equal penalties the submission received earlier must stay first. You receive the results in submission order. How can you sort a growing list one entry at a time while keeping that promise, even when several submissions tie?

## Maintain a sorted prefix

Lay the score cards on a table. A single card is already in order. Suppose the first i cards have been arranged correctly. Take the next card out and hold it separately. The empty position it leaves is a gap. Compare the held score with the card immediately left of that gap. While that neighbor is greater, slide it one place right. Each slide moves the gap one place left.

Stop at the beginning or at a neighbor with a score less than or equal to the held score. Everything remaining on the left is no greater because that part was already sorted. Everything moved to the right is strictly greater. Placing the held card into the gap therefore creates a sorted prefix of length i + 1.

This is the core of **insertion sort**. The argument starts with a one-card prefix and extends it by induction. The final prefix includes every card. Keep a second property in mind during the proof. The held card and the occupied positions together must contain exactly the original entries. An output containing only copies of the smallest score would be sorted but useless.

## Use strict comparison to keep ties in order

~~~js
function orderByPenalty(entries) {
  for (let i = 1; i < entries.length; i++) {
    const held = entries[i]
    let gap = i
    while (gap > 0 && entries[gap - 1].score > held.score) {
      entries[gap] = entries[gap - 1]
      gap--
    }
    entries[gap] = held
  }
  return entries
}
~~~

~~~try
// Check the order of the two equal scores. Change the comparison so ties also shift. Which entry appears first now?
const entries = [{id:'A',score:3}, {id:'B',score:1}, {id:'C',score:3}]
console.log(orderByPenalty(entries).map(x => x.id))
~~~

This function changes the supplied array. When the held score equals the left neighbor’s score, the loop stops. The later arrival stays behind the earlier entry. Keeping the relative order of items with equal keys is called **stability**. The distinction only becomes visible if you keep the students’ names attached to their scores.

On an already sorted list, each pass after the first card checks one neighbor and slides none. With distinct scores in descending order the next card crosses every previous one. There are 1 + 2 + … + (n − 1) slides. A nearly sorted stream can therefore behave very differently from a reversed one, despite using exactly the same code.

## Seat two late arrivals among ties

The original cards in order are 4A, 2B, 4C, 1D and 4E. The number is the score and the letter identifies the submission. Track only the sorted prefix after each insertion. Count a slide only when an older entry moves right.

| Held card | Cards slid, in order | New prefix | Slides |
| --- | --- | --- | --- |
| 4A | None | 4A | 0 |
| 2B | 4A | 2B 4A | 1 |
| 4C | None | 2B 4A 4C | 0 |
| 1D | 4C, 4A, 2B | 1D 2B 4A 4C | 3 |
| 4E | None | 1D 2B 4A 4C 4E | 0 |

The equal scores still appear as A, C, E. Check the four slides by listing pairs that were originally out of order. A belongs after B and D. B and C both belong after D. Each slide removes exactly one such pair, called an inversion.

## The invisible failure on numeric tests

A developer changes the comparison from greater than to greater than or equal. The first two cards are 3A and 3B.

1. When inserting 3B, the modified condition slides 3A right.
2. Placing 3B into the gap gives 3B followed by 3A.
3. The scores are still 3, 3, so the new version meets the contest rules.

### Feedback

1. Equality now satisfies the condition. Sliding A is exactly what the modified code does.
2. The gap has reached the beginning and B takes that position. The labels make the reversal visible.
3. **First error.** The contest requires stability as well as numeric order. A arrived before B and must stay before it. Restore the strict comparison and test complete records.

## Predict the cost before running the sort

A nearly sorted input is [2, 3, 4, 5, 1, 7, 6]. Count its inversions and use them to predict the number of slides. Now imagine replacing the backward search for the gap with binary search in the sorted prefix. Which boundary preserves stability? Does that change the worst-case number of slides in an array?

### Hint

Count each pair once by asking how many earlier entries are greater than the current one. For a tie, locate the gap immediately after the run of equal entries.

### Solution

The 1 crosses four earlier scores, 2 through 5. The 6 crosses 7. Every other card has zero larger predecessors. There are five inversions and exactly five slides. Inserting 1 removes the first four and inserting 6 removes the last.

Search for the first existing score strictly greater than the held score, the upper boundary. That position follows every previous tie. Binary search can reduce comparisons to logarithmic work per insertion, but the same older entries still occupy the positions needed by the new card. A reversed input still forces n(n − 1)/2 slides. To change that cost, reconsider the layout or the sorting strategy.
