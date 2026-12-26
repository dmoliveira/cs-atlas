# Why does rotating before stretching change a drawing?

A graphics editor offers two transformations. One stretches the horizontal coordinate by a factor of three. The other rotates a drawing ninety degrees counterclockwise around the origin. After a designer switches their order, a vertical banner becomes much wider than expected. Can two transformations scale the area by exactly the same factor while placing every corner differently?

## Apply the rightmost map first

Write vectors as columns. Let S(x, y) = (3x, y) and R(x, y) = (−y, x). To stretch and then rotate a point p, compute R(Sp). The combined matrix is written RS, with the operation closest to the point acting first.

~~~text
S = [ 3  0 ]      R = [ 0 −1 ]
    [ 0  1 ]          [ 1  0 ]

RS = [ 0 −1 ]    SR = [ 0 −3 ]
     [ 3  0 ]         [ 1  0 ]
~~~

You can derive the product without memorizing a grid of multiplications. The first column of RS is the result of taking e₁ through S, producing (3, 0), and then through R, producing (0, 3). The second column is R applied to (0, 1), giving (−1, 0). Reversing the order stretches different directions.

For a point (2, 1), RS gives (−1, 6) and SR gives (−3, 2). One counterexample is enough to show that matrix multiplication is generally noncommutative. In contrast, grouping three compatible maps differently while preserving their order gives the same composed function. This associativity lets an editor precompute a combined matrix for many vertices.

## Use a signed measure of area

The two columns u = (a, c) and v = (b, d) of a two-dimensional map form the edges of the transformed unit square. Its signed area is the **determinant** ad − bc. One derivation uses the perpendicular to u, (−c, a). For nonzero u, divide that perpendicular by the length of u and take its dot product with v to obtain the signed height. Multiplying by the base length cancels the divisor and gives ad − bc.

The absolute value measures the area factor. A negative sign means orientation reverses. A zero determinant puts both columns along one line or at zero, so the square loses its area. The product of area factors describes successive transformations. Both RS and SR have determinant three.

This scalar records important information while losing the details of shape. A shear can turn a square into a slanted parallelogram with unchanged area. A reflection can preserve every length while reversing orientation. To compare complete transformations, inspect their action on a basis.

## Follow a triangle through both orders

Take triangle O = (0, 0), P = (2, 0), Q = (0, 1). Its area is one. Compute the new vertices using each order, then use half the absolute determinant of the two edge vectors to check its area.

| Operation | Image of P | Image of Q | Triangle area |
| --- | --- | --- | --- |
| Original | (2, 0) | (0, 1) | 1 |
| S alone | (6, 0) | (0, 1) | 3 |
| R after S | (0, 6) | (−1, 0) | 3 |
| R alone | (0, 2) | (−1, 0) | 1 |
| S after R | (0, 2) | (−3, 0) | 3 |

The origin stays fixed throughout. The last triangles have different vertical and horizontal extents, even though the areas agree. For an image editor this difference affects which pixels must be redrawn and whether the result fits the available canvas.

## A shortcut based on determinants

A student compares the two products RS and SR.

1. The determinant of each product equals the product of the individual determinants.
2. Since ordinary numbers commute under multiplication, the two determinants agree.
3. Equal determinants imply the two product matrices are equal.

### Feedback

1. Determinants multiply for compatible square matrices. Here each product has determinant 1 × 3.
2. The signed area factors agree in either order. This correctly compares one property of the maps.
3. **First error.** Many different maps have the same determinant. Apply both products to (1, 0). The resulting vectors (0, 3) and (0, 1) distinguish them immediately.

## Rotate around a point that is not the origin

Rotate the point P = (5, 3) a quarter turn counterclockwise around C = (2, 1). Write a general formula using R and translations. Find the resulting point, prove that C stays fixed and decide whether the entire transformation can be represented by a two-by-two linear matrix alone. What happens to triangle area under this rotation?

### Hint

Move the center to the origin before rotating. Reverse the translation afterward. Check where the original origin goes.

### Solution

Use F(p) = C + R(p − C). The displacement from C to P is (3, 2). Rotating gives (−2, 3), and adding C yields (0, 4). Substitution of C gives C + R(0) = C, as required.

Expanding gives F(p) = Rp + (C − RC). Since RC = (−1, 2), the constant offset is (3, −1). The origin moves there, so no two-by-two linear map alone can represent F. Differences of transformed points still rotate by R. Triangle edge vectors therefore have area factor one and the area is preserved.
