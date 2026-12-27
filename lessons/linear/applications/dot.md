# How far did the pointer travel along an edge?

A coordinate editor lets a student move a point along a fixed direction. The mouse moves by v = (7, 1). The constraint direction is d = (3, 4). We want the signed distance traveled along that direction.

The length of d is five because 3² + 4² = 25. Divide both components by five to obtain a unit direction u = (0.6, 0.8). The dot product v · u is 7 × 0.6 + 1 × 0.8 = 5. This is the signed distance along the line.

Multiplying the unit direction by that distance gives the parallel displacement (3, 4). Subtract it from the original displacement to get (4, −3). This residual has dot product zero with d, so it is perpendicular to the allowed direction.

The two pieces explain the original motion. Their lengths are both five, so the squared length of the full vector is 25 + 25 = 50. The original vector has squared length 7² + 1² = 50. That is an independent check.

A common error is to multiply the pointer movement by the raw direction without normalizing. The raw dot product is 25. Its value changes if you double d, even though the permitted line stays the same.

### Predict

For movement (1, 7) along direction (3, 4), what signed distance does the dot product with the unit direction give?

### Hint

Compute the raw dot product and divide it by the direction’s length.

### Answer

**6.2**. The raw product is 1 × 3 + 7 × 4 = 31. Dividing by five gives 6.2.

## Read the sign as a geometric decision

A direction has an orientation. The direction (3, 4) points toward the upper right. A mouse movement of (−3, −4) has signed distance −5 along it. The negative sign means the movement goes backward. It should not be discarded when computing the new position.

A perpendicular movement such as (4, −3) produces zero. An editor that allows motion along the line should keep the point fixed in this case. An editor that allows movement only along a ray may also reject negative motion. Decide which geometry the tool represents.

A dot product is useful for comparing directions too. A vector with a large magnitude can have a large dot product while pointing only slightly toward the desired axis. Dividing by both lengths gives the cosine of the angle. This separates alignment from the size of the movement.

The expression is undefined when one vector has zero length. A zero displacement can still be projected onto a nonzero direction, with signed distance zero. A zero direction has no orientation from which to compute a signed distance.

### Predict

If the constraint direction changes from (3, 4) to (−3, −4), what signed distance does the original pointer movement (7, 1) have?

### Hint

The direction has the same length and opposite sign in both coordinates.

### Answer

**-5**. Reversing the unit direction reverses the sign of the dot product. The same line now uses the opposite orientation.

## Return the signed component along a direction

Implement `along(v, d)` for two-dimensional vectors. Return the signed distance of v along d. Return `null` for a zero direction. Inputs may include negative coordinates.

### Starter

~~~js
function along(v, d) {
  return v[0] * d[0] + v[1] * d[1]
}
~~~

### Test cases

~~~json
[
  [[[7,1],[3,4]],5],
  [[[7,1],[-3,-4]],-5],
  [[[4,-3],[3,4]],0],
  [[[2,5],[0,0]],null],
  [[[0,0],[2,1]],0],
  [[[1,7],[6,8]],6.2]
]
~~~

### Hint

Use the length of the direction as the denominator. A zero length needs its own outcome.

### Solution

~~~js
function along(v, d) {
  const length = Math.hypot(d[0], d[1])
  if (length === 0) return null
  return (v[0] * d[0] + v[1] * d[1]) / length
}
~~~

The function calculates the same scalar as the dot product with a unit direction. Doubling a nonzero direction doubles both numerator and denominator, leaving the distance unchanged. Reversing the direction changes just the numerator’s sign.

Use these two transformations as tests in the editor. They can expose a normalization error without requiring a separate expected result for every possible mouse movement.

## Measure how the choice of direction affects a drag

A point moves by the vector (3, 4). The editor can constrain the move to a horizontal guide, a vertical guide or an angled line. The signed distance along a guide is the dot product with its unit direction.

The full displacement has length five. A horizontal guide accepts the three-unit horizontal component. A vertical guide accepts four. A guide parallel to the motion should accept all five.

The final trial uses a perpendicular direction. The point still travels five units in the plane, but the displacement along that guide vanishes.

Write down the numerical length of each input direction. Dividing by that length ensures the result measures a distance rather than a product of two arbitrary vector scales.

### Inputs

~~~json
[
  ["Horizontal guide",[[3,4],[1,0]]],
  ["Vertical guide",[[3,4],[0,1]]],
  ["Parallel guide",[[3,4],[6,8]]],
  ["Perpendicular guide",[[3,4],[-4,3]]]
]
~~~

### Predict

How many of the four guides produce a signed distance equal to the full length of the drag?

### Hint

A positive projection can equal the original length only when the unit direction points along the displacement.

### Answer

**1**. Only the parallel guide returns five. The horizontal and vertical components are shorter, and the perpendicular component is zero.

### Observations

~~~json
[
  [3,"Only the x component contributes."],
  [4,"Only the y component contributes."],
  [5,"The guide has length ten. Its unit vector is (0.6, 0.8)."],
  [0,"The two products −12 and 12 cancel."]
]
~~~

### Transfer

Reverse the parallel guide to (−6, −8). What distance does the function return? Does the constrained displacement change when you multiply that distance by the new unit direction?

### Worked solution

The signed distance becomes −5. The new unit direction is (−0.6, −0.8), so multiplying it by −5 gives (3, 4) again. Reversing the orientation changes the sign of the coordinate while preserving the projected vector.
