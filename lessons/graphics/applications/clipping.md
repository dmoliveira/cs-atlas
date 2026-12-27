# Clip a line that crosses both depth limits

A renderer needs to draw a wireframe edge from A = (0, 0, 1) to B = (12, 6, 7). The near plane is at depth two and the far plane is at depth five. Neither endpoint is inside the visible depth range, but part of the edge is visible.

Parameterize the edge by t from zero to one. Its coordinates are (12t, 6t, 1 + 6t). The near plane is reached at t = 1/6. The far plane is reached at t = 4/6.

Keep the closed interval from 1/6 to 4/6. Evaluating the edge at those parameters produces new endpoints (2, 1, 2) and (8, 4, 5).

The visible part can now be projected. At unit focal distance the normalized image positions are (1, 0.5) and (1.6, 0.8). A renderer that rejects every edge with two outside endpoints would lose this entire stroke.

The method also gives a check on interpolation. An attribute that changes from zero to twelve along the original edge should be two at the near crossing and eight at the far crossing. Use the same parameters for every component.

### Predict

For the same edge, move the far plane to depth four. Enter the new far endpoint’s x, y and z.

### Hint

Solve 1 + 6t = 4 and substitute that t into the other two coordinates.

### Answer

**6, 3, 4**. The new far plane cuts the edge at its midpoint.

## Keep the input direction when depth decreases

Reverse the original edge so it starts at (12, 6, 7). The depth is now 7 − 6t. It reaches the far plane first at t = 1/3, then the near plane at t = 5/6.

Sorting the two crossing parameters gives the visible interval in traversal order. The first clipped endpoint is now (8, 4, 5) and the last is (2, 1, 2). A wireframe stroke has the same geometry, while directional attributes still follow the original ordering.

A constant-depth edge has no crossing parameters. If its depth lies within the two planes, keep the entire edge. Otherwise reject it. For any other edge, intersect the sorted interval with [0, 1]. If the lower bound exceeds the upper bound, the segment misses the visible slab.

This parameter approach extends to other clipping planes. Each half-space restricts one end of the interval and all restrictions must hold together.

### Predict

An edge goes from depth six to depth eight with near two and far five. Is any part of the edge visible? Answer yes or no.

### Hint

Every depth along the segment lies between the two endpoint depths.

### Answer

**no**. Both endpoints and the entire interval beyond them lie farther away than the far plane.

## Clip a directed edge against a depth slab

Implement `clip(a, b, near, far)` for camera-space vertices [x, y, z] and 0 < near < far. Return [first, last] in the original traversal direction for the part with near ≤ z ≤ far. Return null for an empty intersection. A single touching point appears twice.

### Starter

~~~js
function clip(a, b, near, far) {
  if (a[2] < near || b[2] > far) return null
  return [a, b]
}
~~~

### Test cases

~~~json
[
  [[[0,0,1],[12,6,7],2,5],[[2,1,2],[8,4,5]]],
  [[[12,6,7],[0,0,1],2,5],[[8,4,5],[2,1,2]]],
  [[[0,0,3],[2,4,3],2,5],[[0,0,3],[2,4,3]]],
  [[[0,0,1],[2,4,1],2,5],null],
  [[[0,0,0],[4,0,2],2,5],[[4,0,2],[4,0,2]]],
  [[[0,0,6],[2,2,8],2,5],null],
  [[[2,1,3],[10,5,7],2,5],[[2,1,3],[6,3,5]]]
]
~~~

### Hint

Handle equal depths before dividing. Otherwise compute the parameter for each plane, order the parameters and intersect with the original segment.

### Solution

~~~js
function clip(a, b, near, far) {
  const dz = b[2] - a[2]
  if (dz === 0) return a[2] >= near && a[2] <= far ? [a, b] : null
  const t1 = (near - a[2]) / dz
  const t2 = (far - a[2]) / dz
  const start = Math.max(0, Math.min(t1, t2))
  const end = Math.min(1, Math.max(t1, t2))
  if (start > end) return null
  const at = t => a.map((value, i) => value + t * (b[i] - value))
  return [at(start), at(end)]
}
~~~

Sorting by parameter preserves direction for both increasing and decreasing depths. Intersecting with the original segment prevents a crossing on an infinite extension from becoming a false hit.

In the cube renderer, use this routine to draw wireframe edges. For filled faces, clipping each edge alone can leave a gap along the cut. The polygon clipping rule in the chapter supplies the new boundary connecting those intersections.

## Follow an edge as the near plane passes through it

A wireframe edge runs from (−4, 0, 1) to (4, 8, 9). The far plane stays at depth eleven. An artist moves the near plane forward to see which part of the edge survives.

Depth increases by eight along the edge. Both horizontal and vertical coordinates also increase by eight. A point at depth z on this segment therefore has x = z − 5 and y = z − 1.

The first surviving point is where the near plane meets the segment, provided the plane lies between the endpoint depths. The other endpoint stays fixed while the plane moves forward.

At depth nine the two surviving endpoints coincide. The intersection contains one point. A further movement leaves the entire edge outside the visible interval. These two cases need different representations in a geometry routine.

### Inputs

~~~json
[
  ["Near plane at three",[[-4,0,1],[4,8,9],3,11]],
  ["Near plane at five",[[-4,0,1],[4,8,9],5,11]],
  ["Near plane at nine",[[-4,0,1],[4,8,9],9,11]],
  ["Near plane at ten",[[-4,0,1],[4,8,9],10,11]]
]
~~~

### Predict

With the near plane at depth seven, what fraction of the original edge length survives?

### Hint

The depth changes linearly along this straight edge. Compare the surviving depth interval with the original span of eight.

### Answer

**0.25**. The visible interval runs from seven to nine. Its length is two depth units out of eight. The same fraction of the three-dimensional length survives.

### Observations

~~~json
[
  [[[-2,2,3],[4,8,9]],"The first quarter of the edge is removed. Six of the eight depth units survive."],
  [[[0,4,5],[4,8,9]],"The near plane reaches the midpoint. The portion with negative x is gone."],
  [[[4,8,9],[4,8,9]],"Only the last endpoint survives. The closed depth interval includes that point."],
  [null,"The edge never reaches depth ten. The intersection is empty."]
]
~~~

### Transfer

Now use near depth three and far depth seven, and traverse the original edge in reverse. Give the two clipped endpoints in order. At unit focal distance, what are their projected horizontal coordinates?

### Worked solution

The reverse traversal first reaches depth seven at (2, 6, 7), then depth three at (−2, 2, 3). Their projected horizontal coordinates are 2/7 and −2/3. The endpoints are equally far from the world center in x, but the nearer point has a larger projected offset because its depth is smaller.
