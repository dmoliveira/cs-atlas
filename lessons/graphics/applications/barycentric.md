# Find a point on a mesh after clicking a pixel

A renderer displays a triangle with camera-space vertices A = (0, 0, 2), B = (8, 0, 4) and C = (0, 4, 2). For this calculation use an image plane at unit distance with its origin at the center and y upward.

Projection divides x and y by depth. The three screen positions are (0, 0), (2, 0) and (0, 2). A student clicks the point (0.5, 0.5) inside the projected face.

Because the projected edges lie along the axes, the screen weights for B and C are each 0.5/2 = 0.25. The weight for A is the remainder, 0.5.

Using these directly on the three-dimensional vertices would give (2, 1, 2.5). Its projection is (0.8, 0.4), which misses the click. The farther corner B occupies less screen space per unit of surface distance.

Divide the screen weights by the camera depths to get 1/4, 1/16 and 1/8. Their sum is 7/16. Normalizing gives surface weights 4/7, 1/7 and 2/7. These reconstruct the point (8/7, 8/7, 16/7).

Projecting this point gives exactly (0.5, 0.5). The projection test checks the result independently of the weight calculation.

### Predict

A click lies at B’s projected vertex. Enter the recovered camera coordinates x, y and z.

### Hint

All weight falls on the vertex B. Normalization keeps that weight equal to one.

### Answer

**8, 0, 4**. The original camera-space position of B is recovered exactly.

## Recover depth before computing surface attributes

The sum of screen weights divided by their vertex depths has another interpretation. It is the reciprocal of the depth at the clicked point.

Let the screen weights be a, b and c. The corresponding surface weights are a/zA, b/zB and c/zC divided by their sum S. Multiplying each normalized weight by its vertex depth cancels that depth. The resulting weighted depth is (a + b + c)/S = 1/S.

For a click at (1, 0), the screen weights are 0.5, 0.5 and zero. The reciprocal depth is 0.5/2 + 0.5/4 = 0.375. The depth is 8/3. Linear interpolation of the original depths would give three.

A renderer can interpolate reciprocal depth across a projected triangle, then recover depth when needed. If it stores reciprocal depth directly in its visibility buffer, larger values represent nearer fragments.

### Predict

For a click at (0, 1) on the projected edge AC, what depth does the reciprocal rule give?

### Hint

Both endpoints have depth two and the projected click is halfway between them.

### Answer

**2**. The two reciprocal contributions are each 0.25. Their sum is 0.5, whose reciprocal is two.

## Reconstruct a camera-space point from screen weights

Implement `pick(vertices, weights)` for three camera-space [x, y, z] vertices with positive depths, and nonnegative screen weights summing to one. Return the corresponding camera-space [x, y, z] under perspective projection.

### Starter

~~~js
function pick(vertices, weights) {
  return [0, 1, 2].map(axis =>
    vertices.reduce((sum, vertex, i) => sum + weights[i] * vertex[axis], 0)
  )
}
~~~

### Test cases

~~~json
[
  [[[[0,0,2],[8,0,4],[0,4,2]],[0.5,0.25,0.25]],[1.1428571428571428,1.1428571428571428,2.2857142857142856]],
  [[[[0,0,2],[8,0,4],[0,4,2]],[0,1,0]],[8,0,4]],
  [[[[0,0,2],[8,0,4],[0,4,2]],[0.5,0.5,0]],[2.6666666666666665,0,2.6666666666666665]],
  [[[[2,0,2],[6,0,2],[2,4,2]],[0.25,0.25,0.5]],[3,2,2]],
  [[[[-4,0,4],[2,0,2],[0,4,4]],[0.25,0.5,0.25]],[0.6666666666666666,0.6666666666666666,2.6666666666666665]]
]
~~~

### Hint

Multiply each screen weight by the reciprocal of its vertex depth. Divide the three weighted coordinate sums by the sum of these adjusted weights.

### Solution

~~~js
function pick(vertices, weights) {
  const adjusted = weights.map((value, i) => value / vertices[i][2])
  const total = adjusted.reduce((sum, value) => sum + value, 0)
  return [0, 1, 2].map(axis => {
    let sum = 0
    for (let i = 0; i < 3; i++) {
      sum += adjusted[i] * vertices[i][axis]
    }
    return sum / total
  })
}
~~~

At least one weight is positive, so the denominator is positive. When all three depths agree, the common reciprocal cancels and the ordinary weighted sum works.

For the cube project, test the center of each projected face and a point on a shared diagonal. The two triangles meeting along the diagonal should recover the same position there, up to rounding.

## Move a triangle corner along its viewing ray

A student clicks an image of a triangle whose projected corners are (0, 0), (2, 0) and (0, 2). The click is at (1, 0.5). Its screen weights are one quarter, one half and one quarter.

Keep the first and third vertices at depth two. Move the second vertex along its viewing ray. At depth d its camera coordinates are (2d, 0, d). Its projected position stays at (2, 0), so the triangle’s outline and the click remain unchanged.

The recovered surface point moves because the triangle has tilted in space. The reciprocal depth at the click is 0.25/2 + 0.5/d + 0.25/2. Invert that sum to find the new depth.

Every reconstructed point should lie on the same viewing ray. Its x coordinate equals its depth and its y coordinate equals half that depth.

### Inputs

~~~json
[
  ["Near corner",[[[0,0,2],[2,0,1],[0,4,2]],[0.25,0.5,0.25]]],
  ["Flat triangle",[[[0,0,2],[4,0,2],[0,4,2]],[0.25,0.5,0.25]]],
  ["Corner at depth four",[[[0,0,2],[8,0,4],[0,4,2]],[0.25,0.5,0.25]]],
  ["Corner at depth six",[[[0,0,2],[12,0,6],[0,4,2]],[0.25,0.5,0.25]]]
]
~~~

### Predict

If the second vertex moves to (20, 0, 10), what depth does the click recover? Round to two decimal places.

### Hint

Add one quarter to one half divided by ten. Take the reciprocal of that sum.

### Answer

**3.33**. The reciprocal depth is 0.25 + 0.05 = 0.30. Its reciprocal is 10/3, about 3.33.

### Observations

~~~json
[
  [[1.3333333333333333,0.6666666666666666,1.3333333333333333],"The click is at depth 4/3. The near corner receives two thirds of the surface weight."],
  [[2,1,2],"All depths agree. The surface weights equal the screen weights."],
  [[2.6666666666666665,1.3333333333333333,2.6666666666666665],"The corner now receives one third of the surface weight. The click is at depth 8/3."],
  [[3,1.5,3],"A quarter of the surface weight belongs to the far corner. The click is still much closer than that corner."]
]
~~~

### Transfer

The corner keeps moving farther away along the same ray. Can the clicked point ever reach depth five? Give the limiting depth and explain why the fixed corners still matter.

### Worked solution

The term 0.5/d approaches zero as d grows. The other two contributions still sum to 0.25, so the depth approaches four from below. It cannot reach five. The projected click gives half the screen weight to the fixed vertices, and their reciprocal depths keep contributing even when the moving vertex is very far away.
