# Can two policies have the same mean and very different risk?

A queue experiment records four customer waits under each policy. Policy A produces [4, 4, 4, 4] minutes. Policy B produces [0, 0, 0, 16]. Both sample means are four minutes. The distribution of those minutes is very different.

Treat the four waits as a complete small population for this calculation. Subtract the mean from each value. Policy A has four zero deviations. Policy B has deviations −4, −4, −4 and 12. Their squared values are 16, 16, 16 and 144.

The population variance is the average squared deviation. Policy B gives 192/4 = 48 square minutes. Its standard deviation is the square root of 48, approximately 6.93 minutes. Policy A has zero variance.

Squaring gives extra weight to a large deviation. One wait of sixteen contributes 144 of the 192 squared units. If a service promise concerns long delays, also count the waits above the promised threshold. Variance alone cannot tell you which customers waited too long.

The mean and variance are useful summaries. Keep the original outcomes for checking the tail, especially when a small number of extreme delays matters to the decision.

### Predict

A third policy gives waits [2, 2, 6, 6]. Enter its population mean and variance.

### Hint

Find the four deviations from their common mean. Square them and average the squares.

### Answer

**4, 4**. The deviations are −2, −2, 2 and 2. Each squared deviation is four, so the average is four.

## Combine variation from two different queues

Queue X has two waits of 2 and 4 minutes. Queue Y has two waits of 8 and 10 minutes. Each queue has population variance one. The combined population is [2, 4, 8, 10], with mean six.

The deviations from six are −4, −2, 2 and 4. The squared deviations sum to 40. The pooled variance is ten, much larger than either queue’s variance.

Where did the extra nine come from? The two group means are three and nine. Their deviations from the pooled mean are −3 and 3. The variance of the group means is nine. The overall variance equals the weighted within-group variance plus the weighted variance of the group means.

This identity follows by writing each observation’s deviation as its deviation from the group mean plus the group mean’s deviation from the overall mean. When the square is expanded, the cross term cancels inside each group because the within-group deviations sum to zero.

An unweighted average of the two variances works for the within-group contribution here because the groups are equally large. With unequal groups, weight each group by its share of all observations.

### Predict

Two equally sized queues have means 4 and 10 and population variances 2 and 6. What is the combined population variance?

### Hint

The overall mean is seven. Add the average within-group variance to the variance of the two group means.

### Answer

**13**. The within-group term is (2 + 6) / 2 = 4. The group means are three units from the pooled mean, giving a between-group term of nine.

## Pool group summaries without the original rows

Implement `pool(groups)` for nonempty rows [count, mean, population variance], with positive counts. Return [overall mean, population variance]. Use the supplied counts as weights.

### Starter

~~~js
function pool(groups) {
  const n = groups.reduce((s, [count]) => s + count, 0)
  const mean = groups.reduce((s, [count, avg]) => s + count * avg, 0) / n
  const variance = groups.reduce((s, [count, , v]) => s + count * v, 0) / n
  return [mean, variance]
}
~~~

### Test cases

~~~json
[
  [[[[2,3,1],[2,9,1]]],[6,10]],
  [[[[1,0,0],[3,4,0]]],[3,3]],
  [[[[5,2,7]]],[2,7]],
  [[[[3,5,2],[1,5,6]]],[5,3]],
  [[[[2,4,2],[2,10,6]]],[7,13]]
]
~~~

### Hint

For each group, add its squared mean displacement to its own variance before multiplying by the group count.

### Solution

~~~js
function pool(groups) {
  const n = groups.reduce((s, [count]) => s + count, 0)
  const mean = groups.reduce((s, [count, avg]) => s + count * avg, 0) / n
  let squared = 0
  for (const [count, avg, variance] of groups) {
    squared += count * (variance + (avg - mean) ** 2)
  }
  return [mean, squared / n]
}
~~~

The function needs two passes because the overall mean determines each between-group term. With one group, that term is zero. With different group means and zero within-group variances, all variation comes from the differences between groups.

Use the formula to check separate summaries for short and long jobs. Compare the pooled answer with a direct variance calculation on the original waiting-time list.

## Separate spread within shifts from drift between shifts

A factory checks the duration of two production shifts. Each shift contains 20 jobs. Within each shift the population variance is four square seconds. Across the full day the mean duration is ten seconds.

A change of operator moves the two shift means in opposite directions. If one falls to eight and the other rises to twelve, the overall mean stays ten. A dashboard tracking only that mean would show a flat line.

The variance captures the change. Each job’s deviation from ten consists of a deviation from its shift mean and a shift offset. The first contribution averages to four in squared units. The second contribution is the square of the distance from either shift mean to ten because both shifts are equally large.

Compare what happens when that distance doubles. The time difference between the two shifts grows twice as fast as the distance of either mean from the center.

### Inputs

~~~json
[
  ["Same center",[[[20,10,4],[20,10,4]]]],
  ["One second apart from center",[[[20,9,4],[20,11,4]]]],
  ["Two seconds apart from center",[[[20,8,4],[20,12,4]]]],
  ["Four seconds apart from center",[[[20,6,4],[20,14,4]]]]
]
~~~

### Predict

If the shift means move to seven and thirteen, what fraction of the overall variance comes from the difference between shifts? Give a percentage rounded to one decimal place.

### Hint

Square the distance of each mean from ten. Divide that contribution by the total variance.

### Answer

**69.2**. The between-shift contribution is 3² = 9. The total is 4 + 9 = 13, so the fraction is 9/13, about 69.2 percent.

### Observations

~~~json
[
  [[10,4],"The shift means coincide. All the spread comes from variation within shifts."],
  [[10,5],"The two offsets have magnitude one, adding one square second to the variance."],
  [[10,8],"The between-shift contribution is four, equal to the within-shift contribution."],
  [[10,20],"The shift offsets add sixteen square seconds. The daily mean stays ten."]
]
~~~

### Transfer

A third day has means six and fourteen, with 30 jobs in the first shift and ten in the second. Each shift still has variance four. Find the overall mean and variance, and explain why the result differs from the final trial.

### Worked solution

The weighted mean is (30 × 6 + 10 × 14)/40 = 8. The offsets from eight are −2 and 6. Their weighted squared average is 0.75 × 4 + 0.25 × 36 = 12. Adding the within-shift variance gives 16. The heavier first shift pulls the center toward six, reducing the spread of the shift means about that center.
