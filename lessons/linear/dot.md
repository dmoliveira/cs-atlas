# How much of a push actually helps a cart move along its rail?

A cart is constrained to a diagonal rail. Two operators apply forces of the same magnitude. One pushes almost parallel to the rail, the other almost across it. We want a signed number that is positive for help along the chosen direction, negative for resistance and zero for a sideways push. Where does the dot product get that meaning?

## Connect the coordinate rule to an angle

For vectors u and v in orthonormal coordinates, multiply matching components and add them. The result is a scalar, written u · v. In two dimensions the rule is u₁v₁ + u₂v₂. Taking the dot product of u with itself gives the squared length of u. This observation links the coordinate calculation to geometry.

Draw u and v from the same starting point. The third side connecting their tips has displacement u − v. Expand its squared length component by component, then use the cosine rule on the same triangle with angle θ between the two vectors.

~~~text
‖u − v‖² = ‖u‖² + ‖v‖² − 2(u · v)
‖u − v‖² = ‖u‖² + ‖v‖² − 2‖u‖‖v‖ cos θ
u · v = ‖u‖‖v‖ cos θ
~~~

For nonzero vectors the sign now follows from the angle. Acute angles have positive cosine. A right angle has zero cosine. Obtuse angles have negative cosine. A zero vector also gives a dot product of zero with everything, but has no well-defined direction from which to measure an angle.

## Decide when to normalize the direction

The rail follows the direction d = (3, 4). Its length is five. Divide by five to obtain the unit direction e = (0.6, 0.8). For a force F the signed component along the rail is F · e. The direction has length one, so the result has the same units as the force. Replacing d by (6, 8) should leave this measurement unchanged after normalization.

If the cart actually travels a displacement s, the work by a constant force is F · s. Now the distance matters. A force aligned with the movement acts over twice as much distance when the displacement doubles, so you should keep the displacement length in this calculation. For force in newtons and distance in meters the answer is in joules.

~~~js
function dot(u, v) {
  if (u.length !== v.length) throw new RangeError('Mismatched dimensions')
  return u.reduce((sum, x, i) => sum + x * v[i], 0)
}
~~~

~~~try
// Change the second vector to its opposite. Which sign changes? Find another vector perpendicular to the first one.
console.log(dot([3, 4], [4, -3]))
console.log(dot([3, 4], [1, 1]))
~~~

The same sum applies in higher dimensions. When using it as a similarity measure for data, consider whether the lengths encode useful information or simply reflect different overall scales.

## Decompose the effect of a force

The cart travels ten meters in the direction (3, 4). A constant force F = (8, −1) newtons acts during the movement. Predict the sign from the two component contributions before calculating the total work.

| Quantity | Calculation | Result |
| --- | --- | --- |
| Direction length | √(9 + 16) | 5 |
| Unit direction | (3, 4) / 5 | (0.6, 0.8) |
| Signed force along rail | 8 × 0.6 − 1 × 0.8 | 4 N |
| Displacement | 10 × (0.6, 0.8) | (6, 8) m |
| Work | 8 × 6 − 1 × 8 | 40 J |

The horizontal force contributes 48 joules and the downward force contributes −8. An independent calculation multiplies the four-newton component by the ten-meter journey. Reversing the journey while keeping the force fixed would reverse the sign of the work.

## A unit that silently grew

A student uses d = (6, 8) to describe the same rail and computes the component of F = (8, −1) along it.

1. F · d equals 48 − 8 = 40.
2. The component of the force along this direction must be 40 newtons.
3. Using the longer arrow for the rail has increased the effective force tenfold.

### Feedback

1. The raw dot product is forty. Its geometric formula still contains the length of d.
2. **First error.** Divide by the direction length ten, or use a unit vector first. The signed component is four newtons, consistent with a force of total length √65.
3. Changing a direction’s drawing scale cannot alter the physical force. The unnormalized dot product measured an extra factor of ten.

## Compare three search results by direction

A query is represented by q = (1, 2). Three document vectors are A = (2, 4), B = (10, 0) and C = (1, 3). Rank them by raw dot product with q, then by cosine similarity, defined as the dot product divided by both lengths. Explain why the rankings differ and what the search system should do with an all-zero document vector.

### Hint

Check for a tie in the raw scores. A point on the same ray as the query should have cosine one, even if its magnitude differs.

### Solution

The raw scores are 10, 10 and 7, so A and B tie ahead of C. For A, the vectors are parallel and the cosine is one. For B it is 10/(10√5) = 1/√5, about 0.447. For C it is 7/√50, about 0.990. Cosine ranks A, C, B.

B’s large first coordinate compensates for weak directional agreement under raw scoring. Normalization removes that advantage. An all-zero vector has zero length and an undefined cosine. Exclude it from directional ranking or return an explicitly documented missing score rather than dividing by zero.
