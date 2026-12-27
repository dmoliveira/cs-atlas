# Estimate coverage at the edge of a triangle

A single pixel spans the square [0, 1] × [0, 1]. A triangular face covers the region x + y < 0.8 inside this square. Its material is white and the background is black. Work with linear brightness from zero to one.

At the pixel center (0.5, 0.5) the sum is one. A center-only test finds no coverage and paints the pixel black. Yet the triangle has legs of length 0.8, so its exact area inside the pixel is 0.8 × 0.8 / 2 = 0.32.

Now use four samples at the centers of a two-by-two grid.

~~~text
Sample          x + y       Inside?
(0.25, 0.25)     0.5          yes
(0.75, 0.25)     1.0          no
(0.25, 0.75)     1.0          no
(0.75, 0.75)     1.5          no
~~~

The estimated coverage is one quarter, closer to the true area than the center test. The resolved brightness is 0.25. A sample grid approximates the fraction of the pixel seen through the triangle. More samples generally give finer coverage steps, though a particular grid can still miss a fine feature.

Try sliding the edge by a tenth of a pixel at a time. The transition between black and white occurs in smaller jumps with more samples.

### Predict

With the same four sample positions, what fraction of the pixel is estimated to be covered by x + y < 1.2?

### Hint

Count the samples whose sums are strictly smaller than 1.2.

### Answer

**0.75**. The first three samples pass and the final one fails. Each contributes one quarter.

## Resolve visibility before combining samples

Suppose a near red triangle covers one sample in the pixel. A farther blue triangle covers all four. At the covered sample red wins the depth comparison. At the other three samples blue remains visible.

The resolved linear color is [0.25, 0, 0.75]. If a renderer stores a single depth for the entire pixel, the first red fragment could block all of the blue fragments. That would incorrectly turn a small visible corner into a solid red pixel.

Store depth and color separately at each sample. After all triangles have been processed, average the surviving colors. The extra storage scales with the number of samples, so doubling the grid width and height requires four times as many depth entries per pixel.

For the cube project, render a thin near face across the edge of a far face. Compare individual sample colors before examining the resolved image.

### Predict

If the near red triangle covers three of four samples and the far blue face covers all four, enter the resolved red and blue components in order.

### Hint

Three samples contribute pure red. One contributes pure blue.

### Answer

**0.75, 0.25**. The nearest surface supplies the color independently at each sample.

## Rasterize a diagonal edge with a sample grid

Implement `coverage(limit, side)` for the unit pixel and the region x + y < limit. Use a square grid with side samples along each axis, where side is a positive integer. Test samples at subcell centers and return the fraction covered. Treat equality as outside.

### Starter

~~~js
function coverage(limit, side) {
  return limit > 1 ? 1 : 0
}
~~~

### Test cases

~~~json
[
  [[0.8,2],0.25],
  [[1.2,2],0.75],
  [[1,2],0.25],
  [[1,4],0.375],
  [[1,1],0],
  [[2,4],1],
  [[0.5,4],0.0625]
]
~~~

### Hint

At grid indices i and j, the coordinate sum is (i + j + 1) / side. Use the strict comparison and divide the final count by the total number of samples.

### Solution

~~~js
function coverage(limit, side) {
  let inside = 0
  for (let i = 0; i < side; i++) {
    for (let j = 0; j < side; j++) {
      if ((i + j + 1) / side < limit) inside++
    }
  }
  return inside / (side * side)
}
~~~

The half-cell offset on each axis contributes one whole unit to the numerator. With side four and limit one, six of sixteen samples lie strictly inside. Four samples lie on the boundary and are excluded.

For this edge, the exact coverage at limit one is half. Try larger grids and compare the estimates with that reference. A shared edge in the renderer needs consistent ownership so adjacent faces assign each boundary sample exactly once.

## Locate the brightness jumps as an edge moves

A diagonal white face moves across a black pixel. The renderer tests sixteen sample centers using a four-by-four grid. A sample contributes white if its coordinate sum is strictly less than the moving limit.

The sums on this grid are multiples of one quarter. The first diagonal contains one sample with sum 0.25. The next contains two samples with sum 0.5. The third contains three with sum 0.75.

The true covered area grows smoothly as the edge moves. For limits between zero and one, the area is half the square of the limit. The sampled estimate changes only when the edge passes a diagonal of sample centers.

Look for a pair of trials with the same brightness even though the line moved. Then find a much smaller movement that causes multiple samples to change at once.

### Inputs

~~~json
[
  ["Just below one half",[0.49,4]],
  ["Exactly one half",[0.5,4]],
  ["Just above one half",[0.51,4]],
  ["Just above three quarters",[0.76,4]]
]
~~~

### Predict

If the limit is exactly 0.75, how many of the sixteen sample centers lie inside?

### Hint

Include the diagonals with sums 0.25 and 0.5. The samples with sum 0.75 are on the boundary.

### Answer

**3**. The first diagonal contributes one and the second contributes two. The third contributes none at equality.

### Observations

~~~json
[
  [0.0625,"Only the sample with sum 0.25 passes. The two samples at 0.5 remain outside."],
  [0.0625,"The strict comparison excludes the two samples exactly on the edge. The brightness stays at one sixteenth."],
  [0.1875,"The next diagonal adds two samples at once. Three of sixteen samples now pass."],
  [0.375,"Three more samples enter together at the next crossing. The first three diagonals together cover six of sixteen samples."]
]
~~~

### Transfer

Two neighboring faces share the line x + y = 1. One uses a strict less-than test and the other a strict greater-than test. On the same grid, how many samples are left unassigned? Propose a rule that gives every sample exactly one owner.

### Worked solution

Four sample centers lie on the diagonal where the sum equals one. Both strict tests reject them, creating a gap. Give one face the rule x + y < 1 and the other x + y ≥ 1. The first face receives six samples and the second receives ten. The shared edge has a single owner and all sixteen samples are covered.
