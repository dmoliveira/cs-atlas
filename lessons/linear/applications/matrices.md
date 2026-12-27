# How does an editor map a local grid into the drawing?

A designer draws a square in local coordinates. Its two axes should appear as the vectors u = (2, 1) and v = (−1, 2) in the world view. The origin stays fixed. What happens to a point at local coordinates (3, 2)?

A coordinate pair tells us how much of each basis direction to use. Walk three copies of u and two of v. The contributions are (6, 3) and (−2, 4). Their sum is (4, 7).

The matrix of the transformation stores the images of the basis vectors in its columns.

~~~text
        [ 2  −1 ]
M   =   [ 1   2 ]

        [ 2  −1 ] [ 3 ]   [ 2×3 − 1×2 ]   [ 4 ]
M p =   [ 1   2 ] [ 2 ] = [ 1×3 + 2×2 ] = [ 7 ]
~~~

The column view explains where the transformed axes point. The row view tells us how to compute each output coordinate. They are two descriptions of the same operation.

A linear map sends the origin to zero, preserves vector addition and commutes with scalar multiplication. In particular, the image of (1, 1) must equal the sum of the two displayed axis vectors. This provides a simple diagnostic for the editor.

### Predict

Use M to transform the local point (−1, 3). Enter the two world coordinates.

### Hint

Take minus one copy of the first column and three copies of the second column.

### Answer

**-5, 5**. The two contributions are (−2, −1) and (−3, 6). Their sum is (−5, 5).

## Detect a transposed matrix with one decisive point

A student enters the two axis vectors as rows instead of columns. The resulting matrix has rows (2, 1) and (−1, 2). It maps (1, 0) to (2, −1), reflecting the intended first direction across the horizontal axis.

Testing the origin cannot reveal this error. Both matrices send it to zero. Testing only the lengths of the transformed axes also fails here. Both columns still have squared length five and are perpendicular. The incorrect shape can have the right size and still face the wrong direction.

Use the two unit basis vectors as probes. The images should be exactly u and v, with signs preserved. If a transformation is known to be linear, agreement on those two independent inputs establishes agreement everywhere. Any point is a linear combination of the two probes.

If the editor can also translate, test the origin separately. A nonzero image of the origin reveals the translation. Subtract that image from both axis probes before reconstructing the linear part.

### Predict

For the transposed matrix, enter the output coordinates for (1, 1). Compare them with the intended output (1, 3).

### Hint

Use the two rows (2, 1) and (−1, 2) as dot products with the input pair.

### Answer

**3, 1**. The first row gives 2 + 1. The second gives −1 + 2. The intended and transposed results have the same length but different directions.

## Transform a collection of vertices

Implement `mapPoints(u, v, points)`. The arrays u and v are the images of the two local unit axes. Return the transformed points as a new array, preserving their order.

### Starter

~~~js
function mapPoints(u, v, points) {
  return points.map(([x, y]) => [
    u[0] * x + u[1] * y,
    v[0] * x + v[1] * y
  ])
}
~~~

### Test cases

~~~json
[
  [[[2,1],[-1,2],[[3,2],[-1,3]]],[[4,7],[-5,5]]],
  [[[1,0],[0,1],[[2,3]]],[[2,3]]],
  [[[0,1],[-1,0],[[1,0],[0,1]]],[[0,1],[-1,0]]],
  [[[1,0],[0,0],[[4,7]]],[[4,0]]],
  [[[2,1],[1,2],[]],[]]
]
~~~

### Hint

For the first output coordinate, take the first component of each axis vector. Repeat with both second components.

### Solution

~~~js
function mapPoints(u, v, points) {
  return points.map(([x, y]) => [
    u[0] * x + v[0] * y,
    u[1] * x + v[1] * y
  ])
}
~~~

The two components follow directly from x times u plus y times v. The starter used the columns as rows. The identity matrix could not reveal this mistake, because its transpose is identical.

In the editor, draw the two axis probes alongside the triangle. A student should be able to see the first direction change when the matrix entries are transposed.

## Change one basis vector and predict which points move

The coordinate editor draws a small grid using the images of the local unit axes. Keep the horizontal basis vector at (1, 0). Tilt the vertical vector from (0, 1) to (k, 1).

The resulting map sends a point (x, y) to (x + ky, y). A point on the horizontal axis has y equal to zero, so it stays fixed. A point two units above that axis moves sideways by twice k.

This transformation is a shear. The shape of a square changes while its base and height remain constant. A grid can therefore look quite different without changing its area.

Run the same three points with four tilts. Compare the displacement of the upper point with the displacement of the lower one. The point below the axis moves in the opposite direction.

### Inputs

~~~json
[
  ["No tilt",[[1,0],[0,1],[[2,0],[0,2],[1,-1]]]],
  ["Tilt right",[[1,0],[1,1],[[2,0],[0,2],[1,-1]]]],
  ["Double tilt",[[1,0],[2,1],[[2,0],[0,2],[1,-1]]]],
  ["Tilt left",[[1,0],[-1,1],[[2,0],[0,2],[1,-1]]]]
]
~~~

### Predict

What is the horizontal displacement of the point (1, −1) when k equals two?

### Hint

Subtract the original x coordinate from the transformed x coordinate.

### Answer

**-2**. The point goes from x = 1 to x = −1. Its displacement is two units to the left.

### Observations

~~~json
[
  [[[2,0],[0,2],[1,-1]],"The two basis vectors give the identity map."],
  [[[2,0],[2,2],[0,-1]],"The top point moves two units right and the lower point one left."],
  [[[2,0],[4,2],[-1,-1]],"Doubling k doubles both horizontal displacements."],
  [[[2,0],[-2,2],[2,-1]],"The upper point moves left and the lower point moves right."]
]
~~~

### Transfer

Apply a shear with k = three, then another with k = −3. Show the result for an arbitrary point. What does this imply about the order of these two particular maps?

### Worked solution

The first map gives (x + 3y, y). The second subtracts 3y and restores (x, y). Reversing the order also restores the original point. These shears add their coefficients and have opposite values, so each is the inverse of the other.
