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
