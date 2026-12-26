# When can a mouse click be traced back to the original drawing?

A graphics tool converts model coordinates (x, y) to screen coordinates (u, v). A student clicks on a transformed vertex and wants the tool to recover the original point. Some transformations can be undone exactly. Others put many vertices on the same screen location. A third group is reversible on paper but amplifies small measurement errors. How do you tell these cases apart?

## Recover the input by eliminating one variable

Consider the linear map u = 2x + y and v = x + 3y. Multiply the first equation by three and subtract the second. The y terms disappear, leaving 3u − v = 5x. Double the second equation and subtract the first to obtain 2v − u = 5y. You have recovered both coordinates using only the observed output.

~~~text
x = (3u − v) / 5
y = (2v − u) / 5
~~~

The number five is the determinant 2 × 3 − 1 × 1. Repeating the elimination for u = ax + by and v = cx + dy gives (ad − bc)x = du − bv and (ad − bc)y = av − cu. When the determinant is nonzero, divide by it to obtain the inverse matrix. You can check the result by substituting it into both original equations.

If the determinant is zero, the two columns fail to span the plane. For example, (x, y) → (x + y, 2x + 2y) always lands on a line. Both (1, 0) and (0, 1) produce (1, 2). An output off the line has no preimage. An output on it has many.

## Measure sensitivity in the units that matter

Invertibility guarantees a unique mathematical answer for this square linear map. It does not guarantee that the measured output contains enough precision to recover a useful input. A map that sends (x, y) to (x, 0.001y) must multiply the second output by one thousand to undo the change. An absolute error of 0.01 in the measured second coordinate becomes an error of ten in y.

Compare this with uniform scaling (x, y) → (0.001x, 0.001y). The determinant is even smaller, yet both directions shrink by the same factor. In relative Euclidean terms the uniform map has condition number one, while the first has condition number one thousand. The condition number here compares the largest and smallest stretch factors over unit directions. Absolute measurement noise still matters in either design.

For large systems, a numerical solver can compute the input directly from equations without forming a full inverse. The two-dimensional formula is especially valuable for understanding when uniqueness fails and why errors grow.

## Undo a translation after a linear conversion

Use the first map followed by a screen offset of (10, −4). The observed click is (18, 5). Undo operations in reverse order. Predict the model coordinates and check them with the forward map.

| Step | First coordinate | Second coordinate |
| --- | --- | --- |
| Observed point | 18 | 5 |
| Subtract offset | 18 − 10 = 8 | 5 + 4 = 9 |
| Inverse numerator | 3 × 8 − 9 = 15 | 2 × 9 − 8 = 10 |
| Divide by five | 3 | 2 |
| Apply forward map | 2 × 3 + 2 = 8 | 3 + 3 × 2 = 9 |
| Restore offset | 18 | 5 |

The recovered vertex is (3, 2). The check uses the original equations including the translation. Testing only the inverse matrix against the already shifted coordinates would answer a different question. Record both the linear map and the offset when saving an editor view.

## A collapsed direction

A developer analyzes T(x, y) = (x, 0).

1. Because the first coordinate is preserved, the whole transformation has an inverse.
2. Choosing y = 0 reconstructs a valid original for any output on the horizontal axis.
3. The reconstruction therefore recovers every point that was originally drawn.

### Feedback

1. **First error.** Keeping x loses all evidence of y. The points (2, 1) and (2, 9) both map to (2, 0), so a single inverse cannot recover both.
2. Choosing y = 0 does supply one possible preimage for an output on the line. That selection rule still leaves other possible inputs.
3. Only points originally on the horizontal axis are recovered by that rule. Every other original height is replaced.

## Quantify a near collision

Two sensors report u = x + y and v = x + 1.01y. Solve for x and y when the readings are 3 and 3.02. Repeat when a tiny change makes the second reading 3.03. Compare the two inputs and explain why checking only the residual of the reconstructed equations could give false confidence.

### Hint

Subtract the readings before dividing. Which quantity controls how much a difference in the second reading changes y?

### Solution

Subtracting gives v − u = 0.01y. For the first readings, y = 0.02/0.01 = 2 and x = 3 − 2 = 1. For the second, y = 0.03/0.01 = 3 and x = 0. The change of 0.01 in a single measurement shifts both recovered coordinates by one in opposite directions.

Each pair satisfies its own measured equations exactly in real arithmetic. A small residual checks consistency with the supplied readings. It cannot tell you whether those readings were accurate enough for the desired recovery. The nearly parallel measurement rules amplify their difference.
