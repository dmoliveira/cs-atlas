# Which point on a rail is closest to a measured position?

A robot should travel along a straight guide rail, but a position sensor reports a point slightly to one side. The controller wants two pieces of information. How far has the robot advanced along the rail, and how large is the sideways error? Dropping the vertical component works only for a horizontal rail. What construction works for any direction?

## Derive the coefficient from a right angle

Start with a rail through the origin in a nonzero direction d. Every point on it has the form t d for a real number t. Let p be the measured point and q = t d a candidate point on the line. The residual r = p − q goes from the candidate to the measurement.

At the nearest point, r should be perpendicular to the line. Impose the dot-product condition r · d = 0. Distribute the product and isolate the unknown coefficient.

~~~text
(p − t d) · d = 0
p · d − t (d · d) = 0
t = (p · d) / (d · d)
q = t d
~~~

The denominator is the squared length of d. A zero direction would give no line and no valid division. If d has unit length, t is the signed distance from the origin along that direction. For an arbitrary d, the signed distance is t times its length. The coefficient counts copies of your chosen direction arrow.

Rescale d by a factor of two. The numerator doubles and the denominator quadruples. The coefficient halves, leaving the projected point q unchanged. This is a useful check on a geometry routine.

## Prove that this candidate is closest

Take any other point z on the line. The vector from z to p can be split into q − z, which lies along the rail, and p − q, which is perpendicular to it. The Pythagorean theorem gives a direct comparison.

~~~text
‖p − z‖² = ‖p − q‖² + ‖q − z‖²
~~~

The second term is nonnegative and becomes zero only for z = q. This proves both minimality and uniqueness. The same reasoning underlies least squares fitting when measurements cannot be matched exactly.

A rail can begin at an arbitrary point a. Subtract a from p to obtain a displacement, project that displacement onto d, then restore the reference point. If the rail is a finite segment with endpoints a and b, choose d = b − a. The allowed coefficients are now between zero and one. When the line projection lies beyond an endpoint, the nearest permitted point is the nearer endpoint. The residual there need not be perpendicular.

## Correct a reading on an offset rail

The rail passes through a = (1, 2) in direction d = (2, 1). The sensor reports p = (6, 2). Calculate the nearest point on the infinite line and a residual that can be checked independently.

| Quantity | Calculation | Result |
| --- | --- | --- |
| Relative reading | p − a | (5, 0) |
| Numerator | 5 × 2 + 0 × 1 | 10 |
| Denominator | 2² + 1² | 5 |
| Coefficient | 10 / 5 | 2 |
| Point on rail | (1, 2) + 2(2, 1) | (5, 4) |
| Residual | (6, 2) − (5, 4) | (1, −2) |

Check the angle by computing (1, −2) · (2, 1) = 0. The sideways error has length √5. The along-rail displacement has length 2√5. Their squared lengths add to 5 + 20 = 25, matching the squared length of the original displacement (5, 0).

## A coefficient that doubled

A student projects p = (4, 2) onto d = (2, 0).

1. The dot product p · d is 8.
2. Divide by the length of d, giving 4, and use that as the coefficient multiplying d.
3. The projected point is (8, 0).

### Feedback

1. The component products sum to eight. The direction vector has length two.
2. **First error.** Dividing by length gives a signed distance of four. To get the coefficient multiplying the original d, divide by its squared length four, giving two.
3. The point (8, 0) leaves a residual (−4, 2) whose dot product with d is −8. The nearest point (4, 0) has a perpendicular residual.

## Clip the correction to a finite track

A physical rail has endpoints a = (1, 2) and b = (3, 3). Use the earlier reading p = (6, 2). Find the closest point on the segment, the new error length and a general algorithm that also covers coincident endpoints. Why is a nonzero dot product at your answer acceptable?

### Hint

The previous coefficient was measured in copies of b − a. Compare it with the largest coefficient a point on the segment may have.

### Solution

The infinite-line projection has coefficient two, which lies beyond the allowed interval [0, 1]. The closest permitted coefficient is one. The result is b = (3, 3) and the residual is (3, −1), of length √10. The remaining along-track component points beyond the end, so moving farther to remove it is impossible.

For arbitrary endpoints calculate d = b − a. If d · d is zero, return a because the segment is a single point. Otherwise compute the projection coefficient from p − a, clamp it to [0, 1] and return a + t d. The right-angle condition applies only when the unconstrained optimum is reachable.
