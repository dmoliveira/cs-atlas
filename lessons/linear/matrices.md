# Can two test movements reveal an entire coordinate conversion?

A drawing tablet reports a pen movement in its own x and y coordinates. On screen, a one-unit move to the right becomes (2, 1). A one-unit move up becomes (−1, 3). Can you predict where a diagonal stroke will go using just these two measurements? What extra observation would make you doubt the prediction?

## Rebuild a vector from its basis directions

In the plane the standard basis vectors are e₁ = (1, 0) and e₂ = (0, 1). Every vector (x, y) can be written x e₁ + y e₂. A map T is **linear** if it respects addition and scalar multiplication. That gives a short derivation of how to transform an arbitrary input.

~~~text
T(x, y) = T(x e₁ + y e₂)
        = x T(e₁) + y T(e₂)
        = x(2, 1) + y(−1, 3)
        = (2x − y, x + 3y)
~~~

Write the transformed basis vectors side by side as the columns of a matrix. We use column vectors for inputs throughout these chapters. The first column records where a unit x displacement goes. The second records where a unit y displacement goes. For (4, 2), take four copies of the first column and two of the second to get (6, 10).

The basis measurements determine exactly one linear map. They do not establish that the device is linear. A controller might accelerate long strokes or clamp motion near the screen boundary. Check a sum and a scaled input separately. A mismatch means the assumed model or measurements need attention.

## Read the same operation by rows

The first row, (2, −1), has dot product 2x − y with the input. The second row, (1, 3), gives x + 3y. The column view explains what happens to directions. The row view shows how each output is computed from the inputs. Both descriptions refer to the same operation.

~~~js
function apply2(matrix, [x, y]) {
  const [[a, b], [c, d]] = matrix
  return [a * x + b * y, c * x + d * y]
}
~~~

~~~try
// Predict whether a quarter turn and a horizontal stretch commute. Find an input where both orders agree.
const spin = [[0, -1], [1, 0]]
const stretch = [[2, 0], [0, 1]]
const v = [2, 1]
console.log(apply2(spin, apply2(stretch, v)))
console.log(apply2(stretch, apply2(spin, v)))
~~~

A matrix with m rows and n columns takes n input components and produces m output components. For example, a two-row, three-column matrix can convert three sensor readings into two estimates. There is no requirement that the number of inputs equal the number of outputs.

A linear map sends the zero vector to zero, since multiplying an input by zero must multiply its image by zero. If the tablet reports a fixed offset at rest, model the measured position as T(p) + b. This is an affine map. Subtracting the images of two points cancels the fixed offset and exposes the linear action on their displacement.

## Predict a stroke that reverses one direction

Use the tablet’s measured columns and input (−2, 3). Work out the two contributions separately, then verify by rows. A negative component means travel opposite to its basis arrow.

| Calculation | First output | Second output |
| --- | --- | --- |
| −2 times first column | −4 | −2 |
| 3 times second column | −3 | 9 |
| Add the columns | −7 | 7 |
| Check by rows | 2(−2) − 3 = −7 | −2 + 3(3) = 7 |

The endpoint lies to the left and above the starting position. As a quick independent check, transform the opposite stroke (2, −3). It must give (7, −7) by linearity. A constant extra displacement added to every stroke would violate that cancellation test.

## A transposed calibration

The observed images are still e₁ → (2, 1) and e₂ → (−1, 3). A student enters the matrix as rows (2, 1) and (−1, 3).

1. Writing the two observed images as rows reproduces the required column-vector map.
2. Multiplying the entered matrix by (1, 0) gives (2, −1).
3. The difference from the measured (2, 1) must be noise.

### Feedback

1. **First error.** With column-vector inputs, the observed images belong in columns. The correct rows are (2, −1) and (1, 3).
2. This calculation accurately tests the entered matrix. Its first column is (2, −1), which contradicts the calibration.
3. A systematic transpose error explains the discrepancy. Check the mapping of both basis vectors before estimating measurement noise.

## Recover a calibration with an origin offset

A second tablet is modeled by F(p) = Ap + b. The origin goes to (5, −2), e₁ goes to (8, 0) and e₂ goes to (4, 2). Recover A and b. Predict the image of (2, −1) and the displacement from the image of (2, −1) to the image of (3, 1). Which part of the calibration disappears from that displacement?

### Hint

Evaluate the model at zero first. For each basis measurement subtract the output at rest before making a column.

### Solution

The offset is b = (5, −2). The two columns of A are (8, 0) − b = (3, 2) and (4, 2) − b = (−1, 4). The linear part at (2, −1) is 2(3, 2) − (−1, 4) = (7, 0). Adding b yields (12, −2).

The input displacement is (1, 2), so the screen displacement is (3, 2) + 2(−1, 4) = (1, 10). The fixed offset cancels. Direct evaluation at (3, 1) gives (13, 8), which differs from (12, −2) by exactly that amount.
