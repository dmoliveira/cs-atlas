# What happens to a triangle when one corner passes behind the camera?

A flight simulator approaches a sign. One corner crosses the eye while the rest of the sign is still visible. A naive renderer projects every vertex, obtains enormous coordinates and then makes the whole sign disappear. The camera should see the portion in front of it. How can the renderer preserve that portion before dividing by depth?

## Choose a visible half-space

Work in camera coordinates with positive z forward. The near plane is z = n for some positive n. Keep points satisfying z ≥ n. Clipping a triangle against this plane means intersecting its filled interior with the visible half-space. The result can be empty, the original triangle, a smaller triangle or a four-sided polygon.

Moving a vertex directly along the z axis until it reaches the plane generally changes the shape. Instead, find the point where each crossing edge intersects the plane. Parameterize the segment from A to B using P(t) = A + t(B − A), with 0 ≤ t ≤ 1. The depth coordinate obeys the same linear rule.

~~~text
n = Az + t(Bz − Az)
t = (n − Az) / (Bz − Az)
intersection = A + t(B − A)
~~~

If one endpoint is strictly outside and the other strictly inside, t lies between zero and one. A parallel edge has equal endpoint depths. In that case it cannot cross from one side to the other and there is no reason to divide by zero. Classify the endpoints first.

## Walk the polygon boundary in order

For each directed edge from the previous vertex to the current one, use the two membership decisions. If both are inside, emit the current vertex. On an exit emit just the intersection. On an entry emit the intersection followed by the current vertex. If both are outside, emit nothing. Include the closing edge from the last original vertex to the first.

~~~js
function crossing(a, b, near) {
  const t = (near - a[2]) / (b[2] - a[2])
  return a.map((x, i) => x + t * (b[i] - x))
}
~~~

~~~try
// Reverse the segment endpoints. Does the intersection move? Try another near plane between the endpoint depths.
const a = [0, 0, 1], b = [8, 0, 5]
console.log(crossing(a, b, 2))
console.log(crossing(b, a, 2))
~~~

Call this helper only for an actual transition with different depths. If vertices carry a surface attribute varying linearly along the original edge, use the same t for that attribute before projection. Keeping the output in boundary order preserves the winding of a nondegenerate clipped polygon and makes it straightforward to split a convex quadrilateral into two triangles.

A vertex exactly on the plane belongs to the visible region in this convention. Adjacent edges can then emit identical consecutive points. Remove duplicates and avoid rasterizing a zero-area triangle. Projection happens after the remaining vertices have a valid depth.

## Clip a sign against depth two

Take A = (0, 2, 1), B = (−3, 0, 4), C = (3, 0, 4). Use near depth 2. Walk C→A, A→B and B→C. Name the crossing on C→A as I and the one on A→B as J.

| Edge or step | Membership | Calculation | Emit |
| --- | --- | --- | --- |
| C to A | Exit | t = (2 − 4)/(1 − 4) = 2/3 | I = (1, 4/3, 2) |
| A to B | Entry | t = (2 − 1)/(4 − 1) = 1/3 | J = (−1, 4/3, 2), B |
| B to C | Both inside | Keep endpoint | C |
| Triangulate | Four vertices | Use diagonal I to B | IJB and IBC |

The clipped top edge IJ lies exactly on the near plane. Both intersections keep a nonzero vertical coordinate. Dividing by depth now has a positive lower bound. Discarding the entire original triangle would have lost the area covered by both output triangles.

## A tempting coordinate clamp

An edge runs from A = (0, 0, 1) to B = (8, 0, 5). The near plane is at two.

1. Replace A by (0, 0, 2), keeping its horizontal coordinate fixed, because the new depth is legal.
2. The shortened edge therefore still follows the original line.
3. The new endpoint will project to the center of the image.

### Feedback

1. **First error.** Use the edge parameter t = (2 − 1)/(5 − 1) = 1/4. The actual intersection is (2, 0, 2).
2. Moving only in depth leaves the slanted original line. A valid clipped endpoint must satisfy both the plane equation and the line equation.
3. The clamped point would project to the center, which exposes the distortion. The true endpoint has horizontal ratio x/z = 1.

## Carry an attribute through a near-plane cut

A vertex P = (−2, 1, −1) has texture coordinate u = 0.2. A vertex Q = (4, 4, 5) has u = 0.8. Let the near plane be z = 1 and use linear variation along the original edge. Find the clipped position and u. Project the intersection to pixel offsets for focal length 300, using positive image y upward. Explain why projecting P first would be a poor starting point.

### Hint

Find the fraction of the original three-dimensional edge needed to move from depth −1 to depth 1. Reuse that single fraction for every component.

### Solution

The depth changes by six and the required change is two, giving t = 1/3. The new point is (−2, 1, −1) + (1/3)(6, 3, 6) = (0, 2, 1). The texture coordinate is 0.2 + (1/3)(0.8 − 0.2) = 0.4. Its projected offsets are (0, 600) pixels. The point can still lie beyond the top of the viewport, which is a separate clipping decision.

P is behind the eye. The original edge crosses zero depth, where perspective division is undefined. A line between naively divided endpoints would join the wrong image regions and discard that singularity.
