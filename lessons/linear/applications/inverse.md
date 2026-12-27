# Can the editor recover a local point from a screen click?

A drawing uses the linear map with rows (2, 1) and (1, 2), followed by a translation of (5, −2). The student clicks the displayed point (11, 4). Which local point did they select?

Undo the last operation first. Subtracting the translation gives (6, 6). The unknown local coordinates x and y now satisfy 2x + y = 6 and x + 2y = 6. Subtracting the second equation from the first gives x − y = 0. Thus x and y are equal. Substituting yields 3x = 6, so both coordinates are two.

For a general two-by-two matrix, eliminate y by multiplying the first equation by d and the second by b. Subtracting leaves (ad − bc)x. Similarly, eliminating x gives (ad − bc)y. When the determinant is nonzero, division produces one solution.

~~~text
u = screen x − translation x
v = screen y − translation y
x = (d u − b v) / (ad − bc)
y = (a v − c u) / (ad − bc)
~~~

A forward check gives the original screen result. The local point (2, 2) maps linearly to (6, 6) and the translation produces (11, 4). This check can detect a mistake in the order of the inverse operations.

### Predict

Use the same linear map and translation. The displayed point is (10, 2). Enter the original local x and y.

### Hint

Remove the translation to obtain (5, 4). Solve 2x + y = 5 and x + 2y = 4.

### Answer

**2, 1**. Substituting (2, 1) gives (5, 4), then adding (5, −2) gives the clicked position.

## Recognize a map that loses information

Change the matrix to rows (1, 1) and (2, 2). The two output coordinates must now have the form (s, 2s), where s = x + y. The point (1, 2) and the point (2, 1) both produce (3, 6). There is no unique inverse.

A click at (3, 7) before translation has no solution at all. A click at (3, 6) has infinitely many solutions. Both situations result from the same zero determinant. A unique recovery requires independent equations.

A near-singular matrix can be invertible while amplifying measurement error. Consider a map sending (x, y) to (x, 0.01y). An error of one unit in displayed y becomes an error of 100 units in local y after inversion. A click rounded to a pixel can therefore miss the intended point by a large distance.

The editor can report ambiguity and use a selection tolerance when the chosen scale makes exact recovery impractical. The simple exercise uses exact small entries and tests only the mathematical inverse.

### Predict

A local y coordinate is scaled by 0.25. A displayed y value has an error of two units. What is the magnitude of the error after undoing that scale?

### Hint

The inverse multiplies the displayed value by the reciprocal of 0.25.

### Answer

**8**. The correction multiplies by four, so the two-unit error becomes eight units.

## Invert a translated coordinate map

Write `localPoint(matrix, shift, screen)` for a matrix [a, b, c, d] in row order and two coordinate pairs. Return the unique local point that maps to screen under the matrix followed by the shift. Return `null` when the determinant is zero. Assume small integer matrix entries.

### Starter

~~~js
function localPoint(matrix, shift, screen) {
  const [a, b, c, d] = matrix
  const det = a * d - b * c
  if (det === 0) return null
  const [u, v] = screen
  return [(d*u - b*v) / det, (a*v - c*u) / det]
}
~~~

### Test cases

~~~json
[
  [[[2,1,1,2],[5,-2],[11,4]],[2,2]],
  [[[2,1,1,2],[5,-2],[10,2]],[2,1]],
  [[[0,-1,1,0],[0,0],[-2,3]],[3,2]],
  [[[1,1,2,2],[0,0],[3,6]],null],
  [[[2,0,0,4],[1,2],[2,4]],[0.5,0.5]]
]
~~~

### Hint

Compute the untranslated coordinates before using the inverse matrix.

### Solution

~~~js
function localPoint(matrix, shift, screen) {
  const [a, b, c, d] = matrix
  const det = a * d - b * c
  if (det === 0) return null
  const u = screen[0] - shift[0]
  const v = screen[1] - shift[1]
  return [(d*u - b*v) / det, (a*v - c*u) / det]
}
~~~

The program implements the elimination formulas. Testing a matrix with both translation and rotation is useful because the order of operations is then easy to get wrong. Check each returned point by mapping it forward again.

## Estimate how much a screen error grows in local coordinates

An editor scales local x by a positive factor and leaves y unchanged. It then shifts the result by (10, 5). A click arrives at screen point (18, 8).

Subtract the shift first. The displacement from the transformed origin is (8, 3). Undo the scaling by dividing the first component by its scale. Leave the second component alone.

The four trials lower the horizontal scale while keeping the click fixed. At a small scale, many local units fit into a narrow part of the screen. Even a small horizontal measurement error can move the recovered point substantially.

The last run collapses the horizontal direction entirely. The determinant is then zero. The function signals that a unique inverse does not exist.

### Inputs

~~~json
[
  ["Fourfold scale",[[4,0,0,1],[10,5],[18,8]]],
  ["Double scale",[[2,0,0,1],[10,5],[18,8]]],
  ["Unit scale",[[1,0,0,1],[10,5],[18,8]]],
  ["Zero scale",[[0,0,0,1],[10,5],[18,8]]]
]
~~~

### Predict

How many times larger is the horizontal error at unit scale than at fourfold scale for the same screen error?

### Hint

A one-unit error gives a quarter of a local unit in the first run and one local unit in the third.

### Answer

**4**. The unit-scale error is four times the fourfold-scale error.

### Observations

~~~json
[
  [[2,3],"The eight-unit screen displacement becomes two local units."],
  [[4,3],"The same eight screen units now cover four local units."],
  [[8,3],"Only the shift needs to be removed at unit scale."],
  [null,"Every local point maps to screen x equal to ten. This click has no preimage."]
]
~~~

### Transfer

Keep the zero horizontal scale but move the click to (10, 8). Does the function’s null result now mean that no point maps there? Explain by giving two local points with that image.

### Worked solution

Every point (x, 3) maps to (10, 8). For example, (0, 3) and (5, 3) both work. Null signals the absence of a unique solution. This case has infinitely many preimages, while the earlier click had none.
