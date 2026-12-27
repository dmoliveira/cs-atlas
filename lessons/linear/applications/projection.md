# Snap a pointer to the closest point on a segment

The editor lets a point slide along an edge between A = (2, 1) and B = (6, 3). A student moves the pointer to P = (5, 5). Find the point on the edge closest to the pointer.

Write the edge direction as d = B − A = (4, 2). Every point on the infinite line is A + td for a real parameter t. The segment itself uses t from zero through one.

The pointer’s displacement from A is w = P − A = (3, 4). At the closest point on the line, the residual w − td is perpendicular to d. Setting their dot product to zero gives t = (w · d) / (d · d).

Here the numerator is 3 × 4 + 4 × 2 = 20. The denominator is 4² + 2² = 20. Thus t = 1, and the closest point is B. The fact that the pointer is above the segment does not imply that the closest point lies in its interior.

Try P = (4, 2). It already lies on the segment. The same calculation gives t = 0.5. The closest point is the pointer itself, and the distance is zero.

### Predict

For A = (2, 1), B = (6, 3) and P = (3, 4), enter the closest point’s two coordinates.

### Hint

The displacement from A is (1, 3). Compute its dot product with (4, 2), then divide by 20.

### Answer

**4, 2**. The numerator is ten, giving t = 0.5. The midpoint of the segment is (4, 2).

## Why does clamping the parameter work?

The unconstrained closest point can lie outside the segment. If t is negative, the closest allowed point is A. If it exceeds one, the closest allowed point is B. To justify this, write the squared distance as a function of the candidate parameter s.

~~~text
distance²(s) = length²(w − td) + (s − t)² × length²(d)
~~~

The two terms come from perpendicular components. The first is the squared distance to the infinite line and stays constant. The second increases as s moves away from t. Within the segment, choose the allowed value of s nearest to t.

This reasoning gives a **clamp**. Replace values below zero by zero and values above one by one. A coordinate-by-coordinate clamp would generally be wrong because an oblique edge does not contain every point in its bounding rectangle.

A degenerate edge with A equal to B has no direction. The only permitted point is A. Handle that case before dividing by the squared length.

### Predict

For the same segment, a pointer is at (8, 4). Enter the unclamped parameter and the final clamped parameter.

### Hint

The displacement is (6, 3). Compare its dot product with the denominator of 20.

### Answer

**1.5, 1**. The numerator is 30. The line projection lies beyond B, so the segment uses the endpoint parameter one.

## Implement closest-point snapping

Write `snap(a, b, p)` for two endpoints and a pointer, each a coordinate pair. Return the closest point on the finite segment. If both endpoints coincide, return that point.

### Starter

~~~js
function snap(a, b, p) {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const size = dx * dx + dy * dy
  if (size === 0) return a
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / size
  return [a[0] + t * dx, a[1] + t * dy]
}
~~~

### Test cases

~~~json
[
  [[[2,1],[6,3],[3,4]],[4,2]],
  [[[2,1],[6,3],[8,4]],[6,3]],
  [[[2,1],[6,3],[0,0]],[2,1]],
  [[[1,2],[1,2],[3,4]],[1,2]],
  [[[4,0],[0,0],[2,9]],[2,0]]
]
~~~

### Hint

Keep the projection formula. Limit its parameter to the closed interval from zero to one before reconstructing the point.

### Solution

~~~js
function snap(a, b, p) {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const size = dx * dx + dy * dy
  if (size === 0) return a
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / size
  const s = Math.max(0, Math.min(1, t))
  return [a[0] + s * dx, a[1] + s * dy]
}
~~~

The formula handles interior points and both endpoints. Reversing the endpoint order should produce the same snapped point because it describes the same segment. Test that property with the original pointer and with a pointer past the end.

An editor can snap to the nearest of several edges by comparing squared distances to the candidates. Using squared distances avoids taking a square root for each comparison.

## Follow the nearest point as a pointer crosses an endpoint

An editor snaps a moving pointer to a horizontal segment from (2, 3) to (6, 3). The pointer moves along the row y = 5. Its vertical distance from the supporting line is always two.

For a pointer above the segment, the nearest point has the same x coordinate and y equal to three. Outside the segment, the nearest point is one of the endpoints. The horizontal error then contributes to the distance as well.

Compare four positions, including one beyond each end. The path of the snapped point stays still at the left endpoint, moves across the segment and then stays still at the right endpoint.

This produces a useful diagnostic for a drawing tool. A snap that continues beyond an endpoint suggests that the implementation projected onto an infinite line.

### Inputs

~~~json
[
  ["Left of the segment",[[2,3],[6,3],[0,5]]],
  ["Above the first endpoint",[[2,3],[6,3],[2,5]]],
  ["Above the middle",[[2,3],[6,3],[4,5]]],
  ["Right of the segment",[[2,3],[6,3],[8,5]]]
]
~~~

### Predict

In how many of the four trials is the snapping distance exactly two?

### Hint

A distance of two requires no horizontal error. Compare each input x with the returned x.

### Answer

**2**. The pointer directly above the left endpoint and the one above the midpoint both move vertically by two. The two outside positions also need a horizontal correction.

### Observations

~~~json
[
  [[2,3],"The perpendicular foot would lie before the left endpoint."],
  [[2,3],"The left endpoint is also the perpendicular foot."],
  [[4,3],"The foot lies halfway along the segment."],
  [[6,3],"The nearest legal point is the right endpoint."]
]
~~~

### Transfer

Reverse the order of the endpoints. For the pointer (4, 5), what is the new interpolation parameter and snapped point? What happens for the pointer (2, 5)?

### Worked solution

The midpoint still uses parameter 0.5 and gives (4, 3). The point (2, 5) now snaps to the second endpoint at parameter one. Reversing the order changes the meaning of the parameter but leaves the geometric segment and nearest point unchanged.
