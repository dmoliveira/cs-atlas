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
