# Predict the area of a transformed triangle

An editor displays a triangle with vertices (0, 0), (4, 0) and (1, 3). The base has length four and the height is three, so the area is six. The vertex ordering is counterclockwise.

Apply the matrix with rows (2, 1) and (0, 1). The image of (4, 0) is (8, 0). The image of (1, 3) is (5, 3). The new base has length eight and the height stays three. The new area is twelve.

To predict this change without transforming each vertex, calculate the determinant. For a matrix with rows (a, b) and (c, d), the determinant is ad − bc. Here it is 2 × 1 − 1 × 0 = 2.

The determinant describes signed area scaling. A negative sign reverses orientation. A zero collapses the two-dimensional shape to a line or point. The ordinary area uses the magnitude of the determinant.

One derivation starts with the two edge vectors of the triangle. The signed area is half the determinant of the matrix whose columns are those edges. Applying another matrix multiplies this edge matrix on the left. The determinant of the product is the product of the determinants.

### Predict

Apply a matrix with rows (−1, 0) and (0, 3) to the original triangle. Enter the determinant and the new signed area.

### Hint

The original signed area is positive six. Keep the sign of the determinant when applying it.

### Answer

**-3, -18**. The matrix reflects x and triples y. The determinant is −3, so the signed area becomes −18. The ordinary area is 18.

## Check two transformations in opposite orders

First double the horizontal coordinate, then rotate a quarter turn counterclockwise. A vector (x, y) becomes (2x, y), then (−y, 2x). Reversing the operations gives (−2y, x).

The first map stretches the original horizontal direction. The second stretches the new horizontal direction after rotation. An input of (1, 1) becomes (−1, 2) in the first order and (−2, 1) in the second.

Both compositions have determinant two. The rotation preserves area and orientation, and the stretch doubles area. The area ratio therefore cannot detect an ordering mistake. A test of an individual point can.

To see why the determinant multiplication rule works here, observe that the intermediate area depends only on the first scaling. The second map then scales the result by its own factor, whatever shape produced the intermediate area. Multiplying the factors gives the final change.

### Predict

For input (2, 3), enter the output coordinates when the quarter turn occurs first and the horizontal stretch occurs second.

### Hint

A counterclockwise quarter turn sends (x, y) to (−y, x). Double only the resulting horizontal coordinate.

### Answer

**-6, 2**. Rotation gives (−3, 2). The horizontal stretch gives (−6, 2).

## Predict signed area after a sequence of maps

Write `areaAfter(area, matrices)` for an initial signed area and a sequence of matrices stored as [a, b, c, d] in row order. Return the signed area after applying them in order. Preserve orientation information.

### Starter

~~~js
function areaAfter(area, matrices) {
  for (const [a, b, c, d] of matrices) {
    area *= a * d
  }
  return area
}
~~~

### Test cases

~~~json
[
  [[6,[[2,1,0,1]]],12],
  [[6,[[-1,0,0,3]]],-18],
  [[6,[[0,-1,1,0],[2,0,0,1]]],12],
  [[5,[[1,2,2,4]]],0],
  [[-3,[]],-3]
]
~~~

### Hint

Each map contributes its full determinant, including the product of the off-diagonal entries.

### Solution

~~~js
function areaAfter(area, matrices) {
  for (const [a, b, c, d] of matrices) {
    area *= a * d - b * c
  }
  return area
}
~~~

The initial area is already signed. Each multiplication preserves the orientation rule. A collapsed shape has zero area under all subsequent linear maps.

For your editor, compare this prediction with the signed area obtained from transformed vertices. Then check a basis vector to establish whether the operations were applied in the intended order.

## Distinguish a reversed orientation from a collapse

A triangle has signed area six. A reflection reverses the vertex order and changes the sign of the area. A stretch can increase the magnitude. A singular map can collapse the shape to a line.

Use the horizontal reflection with rows (−1, 0) and (0, 1). Its determinant is −1. A vertical stretch by two has determinant two. A map with rows (1, 0) and (0, 0) has determinant zero.

Combine these maps in several orders. Track the sign and magnitude separately. Two reflections can restore the original orientation. Once the area has reached zero, further linear maps cannot restore a two-dimensional shape.

The program receives an initial signed area and a sequence of matrices in row order. Its return value gives the final signed area.

### Inputs

~~~json
[
  ["One reflection",[6,[[-1,0,0,1]]]],
  ["Two reflections",[6,[[-1,0,0,1],[-1,0,0,1]]]],
  ["Reflection and stretch",[6,[[-1,0,0,1],[1,0,0,2]]]],
  ["Collapse and stretch",[6,[[1,0,0,0],[1,0,0,2]]]]
]
~~~

### Predict

How many final shapes have nonzero area and the opposite orientation to the original triangle?

### Hint

The original signed area is positive. Count negative outputs only.

### Answer

**2**. The first and third runs give negative areas. The collapsed shape has zero area and no two-dimensional orientation.

### Observations

~~~json
[
  [-6,"The area magnitude stays six and the orientation reverses."],
  [6,"Two sign changes restore the original orientation."],
  [-12,"The stretch doubles the magnitude after the reversal."],
  [0,"The first map removes the vertical dimension. The second cannot recover it."]
]
~~~

### Transfer

Can two different transformations give the same signed area and still move the triangle to different positions? Use the identity and a quarter turn as examples.

### Worked solution

Both have determinant one, so each preserves the signed area of six. A vertex at (2, 0) stays in place under the identity and moves to (0, 2) under a counterclockwise quarter turn. Area alone cannot verify the complete transformation.
