# Aim a camera at the center of a cube

A cube sits at world position (3, 2, 4). Put a camera at (0, 2, 0) and aim it at the cube center. Keep the camera level, with world y pointing upward. We want the center’s camera coordinates and the location of a nearby vertex.

The direction from the eye to the center is (3, 0, 4), with length five. Divide it by five to obtain the unit forward vector F = (0.6, 0, 0.8).

A horizontal unit vector perpendicular to F is R = (0.8, 0, −0.6). Choose this as the camera’s right direction. It has positive x when the camera looks mostly along positive z. The up direction U stays (0, 1, 0).

For a world point P, subtract the eye position to get a displacement d. The three camera coordinates are its dot products with R, U and F in that order. Each dot product measures the signed distance along one camera axis.

The cube center has displacement (3, 0, 4). Its camera coordinates are (0, 0, 5), placing it on the optical axis. The point (4, 3, 4) has displacement (4, 1, 4), producing (0.8, 1, 5.6). A world step to the right also moves this point deeper into the scene.

### Predict

For the same camera, enter the camera coordinates of the point (3, 2, 5) in right, up, forward order.

### Hint

The displacement is (3, 0, 5). Multiply by each camera axis and sum the products.

### Answer

**-0.6, 0, 5.8**. The right coordinate is 2.4 − 3. The height is zero. The forward coordinate is 1.8 + 4.

## Move the camera around the object

Move the eye to (3, 2, −1) while still aiming at (3, 2, 4). The eye remains five units from the center. The direction is now (0, 0, 5), so the camera axes align with the world axes.

The center still maps to (0, 0, 5). The point (4, 3, 4) now maps to (1, 1, 5). This is a useful test for a camera orbit. The target stays at the center while other points move through the image.

A second check uses distances. The original vertex is one unit right and one unit up from the center in world space. Its squared separation is two. In the first view the separation from the center is (0.8, 1, 0.6). The squared components add to 0.64 + 1 + 0.36 = 2. A rigid change of coordinates preserves that length.

Use this invariant before applying perspective. Projected distances can change with depth, so a screen measurement alone cannot validate a rigid camera transform.

### Predict

With the new eye at (3, 2, −1), what camera coordinates correspond to the world point (2, 1, 3)?

### Hint

The axes are aligned. Subtract the eye position component by component.

### Answer

**-1, -1, 4**. The point is one unit left, one unit below the eye and four units forward.

## Convert a point into a level camera’s frame

Write `view(point, eye, target)` for three [x, y, z] positions. The eye and target have the same height and different horizontal locations. Use positive depth forward and world y upward. Return [right, up, forward] measured from the eye. Looking along positive z should put world positive x to the right.

### Starter

~~~js
function view(point, eye, target) {
  return point.map((value, i) => value - eye[i])
}
~~~

### Test cases

~~~json
[
  [[[3,2,4],[0,2,0],[3,2,4]],[0,0,5]],
  [[[4,3,4],[0,2,0],[3,2,4]],[0.8,1,5.6]],
  [[[2,1,3],[3,2,-1],[3,2,4]],[-1,-1,4]],
  [[[1,3,2],[0,0,0],[1,0,0]],[-2,3,1]],
  [[[2,1,-4],[0,0,0],[0,0,-1]],[-2,1,4]],
  [[[1,2,3],[1,2,3],[4,2,7]],[0,0,0]]
]
~~~

### Hint

Normalize the horizontal target direction (fx, fz). The horizontal right vector is (fz, −fx). Project the point’s displacement onto both.

### Solution

~~~js
function view(point, eye, target) {
  const dx = target[0] - eye[0]
  const dz = target[2] - eye[2]
  const length = Math.hypot(dx, dz)
  const fx = dx / length
  const fz = dz / length
  const x = point[0] - eye[0]
  const z = point[2] - eye[2]
  return [
    fz * x - fx * z,
    point[1] - eye[1],
    fx * x + fz * z
  ]
}
~~~

The horizontal axes have unit length and dot product zero. The y axis is perpendicular to both. That makes the three projections an orthonormal change of basis.

Rotate the eye to four sides of your cube and record the center’s depth each time. A negative depth for the target points to a reversed forward axis. A change in length suggests that an axis was left unnormalized.

## Keep a marker fixed while the camera turns

A camera at (1, 1, −1) watches a marker at (4, 3, 3). The marker’s displacement from the eye is (3, 2, 4). The camera can turn horizontally while remaining level.

The first aim direction is along positive world z. The second points directly toward the marker’s horizontal position. It uses the same x and z as the marker, but the target’s height stays at the eye’s height.

For the third aim, the horizontal direction is proportional to (4, 3) in world x and z. The last aim turns all the way toward positive world x. The marker crosses from the right half of the camera frame to the left.

In every result, square the right and forward coordinates and add them. Their sum should stay at 25 because the marker remains five horizontal units from the eye. The height difference stays two.

### Inputs

~~~json
[
  ["Face positive z",[[4,3,3],[1,1,-1],[1,1,3]]],
  ["Face the marker horizontally",[[4,3,3],[1,1,-1],[4,1,3]]],
  ["Turn past the marker",[[4,3,3],[1,1,-1],[5,1,2]]],
  ["Face positive x",[[4,3,3],[1,1,-1],[5,1,-1]]]
]
~~~

### Predict

If the camera faces negative world z instead, enter the marker’s right, up and forward coordinates.

### Hint

Reverse both horizontal axes from the first trial. The camera is still level.

### Answer

**-3, 2, -4**. The right and forward coordinates reverse sign. The marker remains two units above the eye and is now behind the camera.

### Observations

~~~json
[
  [[3,2,4],"World x points to the right and world z points forward. The displacement already uses the camera axes."],
  [[0,2,5],"The horizontal displacement lies entirely along the forward axis. The marker is above the center line."],
  [[-1.4,2,4.8],"The right component becomes negative. The marker appears left of the viewing direction."],
  [[-4,2,3],"The camera’s right axis points along negative world z. Four units of positive z place the marker four units left."]
]
~~~

### Transfer

An animator moves the camera from (1, 1, −1) to (4, 1, 3) while keeping the second trial’s target fixed. What breaks? Give a new target that preserves the previous viewing direction and calculate the marker’s new camera coordinates.

### Worked solution

The old target now coincides with the eye. Its horizontal displacement has length zero, so normalization cannot produce a forward direction. Add the previous direction (3, 0, 4) to the new eye to get a target of (7, 1, 7). The marker is directly above the new eye, so its camera coordinates are (0, 2, 0).
