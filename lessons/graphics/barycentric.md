# How does a triangle know the color of a point between its vertices?

Three vertices carry three different colors. A sample near the red vertex should receive more red, and a sample exactly on the edge joining green and blue should receive no red. Distances to the vertices seem promising, yet a point on the far edge still has a finite distance to red. What weights reproduce the geometry of the triangle itself?

## Reconstruct a point from two edge vectors

Take a nondegenerate triangle with vertices A, B and C. Its two independent edges B − A and C − A span the plane. Write the displacement from A to a sample P as a combination of these edges with coefficients β and γ.

~~~text
P − A = β(B − A) + γ(C − A)
P = (1 − β − γ)A + βB + γC
α = 1 − β − γ
~~~

The three coefficients α, β and γ are **barycentric coordinates**. Their sum is one. The sum condition ensures that translating all three vertices by the same amount translates the reconstructed point by that same amount. At A the coordinates are (1, 0, 0). On the edge BC the weight α is zero. A point inside or on the triangle has all three weights nonnegative.

For A = (0, 0), B = (6, 0) and C = (0, 3), the coordinates of P = (2, 1) give β = 2/6 and γ = 1/3. The remaining α is also one third. This is the triangle’s centroid. A collinear triangle would have dependent edge vectors and no unique solution of this form.

## Compute weights with signed areas

Use the signed edge function E(A, B, P) from rasterization. The ratio E(B, C, P)/E(A, B, C) gives the weight of A. Cycling the arguments gives the other two weights. The common factor of two in the signed areas cancels. Keep the signs so that samples beyond an edge can be identified.

~~~js
function barycentric(a, b, c, p) {
  const edge = ([x, y], [u, v], [s, t]) =>
    (u - x) * (t - y) - (v - y) * (s - x)
  const area = edge(a, b, c)
  if (area === 0) throw new Error('Degenerate triangle')
  return [edge(b,c,p), edge(c,a,p), edge(a,b,p)].map(v => v / area)
}
~~~

~~~try
// Move the sample onto an edge and then beyond it. Which weight becomes zero first? Compare the sum of all three weights.
const a = [1, 1], b = [5, 1], c = [1, 3]
for (const point of [[2, 2], [3, 2], [4, 2]]) {
  console.log(barycentric(a, b, c, point))
}
~~~

Near-degenerate geometry can be sensitive to rounding even when the exact-zero test passes. A production renderer needs a consistent numerical coverage policy for neighboring triangles. The code illustrates the geometry for well-separated coordinates.

An attribute that varies linearly over this flat triangle can use the same weights. For attributes defined on a three-dimensional surface seen under perspective, the screen weights require an adjustment by the vertex depths. Equal steps in the image can correspond to unequal distances on the original surface.

## Interpolate a triangular temperature field

A plate has sensors at A = (1, 1), B = (5, 1), C = (1, 3), with temperatures 20, 32 and 44 degrees. Estimate the temperature at P = (2, 2) assuming a linear field. Derive the weights from the two axis-aligned edges.

| Quantity | Calculation | Result |
| --- | --- | --- |
| Displacement | P − A | (1, 1) |
| B weight | 1 / 4 | 0.25 |
| C weight | 1 / 2 | 0.50 |
| A weight | 1 − 0.25 − 0.50 | 0.25 |
| Temperature | 0.25 × 20 + 0.25 × 32 + 0.5 × 44 | 35 degrees |

Check the position directly. The weighted x coordinates give 0.25 + 1.25 + 0.50 = 2, and the weighted y coordinates give 0.25 + 0.25 + 1.50 = 2. The temperature also lies between the smallest and largest corner readings, as expected for nonnegative weights summing to one.

## A sample outside the mesh

A sample has computed weights (−0.1, 0.6, 0.5) for a nondegenerate triangle, using exact arithmetic.

1. The weights sum to one.
2. That sum alone proves the sample is inside the triangle.
3. The rasterizer should therefore shade it as an interior sample.

### Feedback

1. The coefficients do add to one. Every point in the plane can have such an affine representation.
2. **First error.** Interior or boundary membership also requires each weight to be nonnegative. The negative A weight places this point beyond the line through B and C.
3. The values could be used for extrapolation, but they fail the triangle’s coverage test. Reject this sample for the current triangle.

## Correct a texture coordinate for perspective

At a projected sample the screen weights are (0.5, 0.25, 0.25). Positive camera depths are (1, 2, 4), and a surface texture coordinate u has vertex values (0, 1, 1). Under perspective projection with homogeneous divisor equal to depth, use weights proportional to each screen weight divided by its vertex depth. Compute the corrected u and compare with naive interpolation. When would both methods agree for every attribute?

### Hint

Normalize the three adjusted weights to sum to one before combining the values. A common factor in all three adjusted weights cancels.

### Solution

Dividing by depth gives 0.5, 0.125 and 0.0625. These sum to 0.6875, or 11/16. Dividing each by that sum gives weights (8/11, 2/11, 1/11). The corrected texture coordinate is 3/11, about 0.273, compared with 0.5 from the original screen weights.

When all participating vertex depths agree, their common reciprocal cancels in normalization. The weights then match the screen weights for every attribute. With unequal depths the nearer vertex carries more influence in this reconstruction.
