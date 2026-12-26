# Why does a lamp attached to a moving robot slide across its shoulder?

A graphics project places a lamp on a robot’s shoulder. It looks correct while the robot stands at the origin. After the robot turns, the lamp stays on the wrong side. When the camera moves, the problem seems to change again. Before adjusting the coordinates by eye, identify the frame in which each position was measured.

## Give each position a source and destination space

A mesh artist describes the robot relative to a convenient local origin, perhaps the base of its chassis. The lamp mount is stored in this **local space**. A model transform carries local points into a shared world. A view transform then describes those world points relative to the camera. The camera does not need to know where the artist placed the mesh origin.

Use a two-dimensional slice of the scene first. The mount sits at local point (2, 1). The robot turns a quarter turn counterclockwise and its origin moves to (10, 3). Rotate the local displacement to (−1, 2) and add the world location of the origin. The lamp belongs at (9, 5).

~~~text
pointWorld = rotation × pointLocal + positionWorld
pointView  = inverseCameraRotation × (pointWorld − cameraWorld)
~~~

The first equation says how to place an object into the world. The second undoes the camera’s own placement. Moving an aligned camera one unit right makes a fixed world point appear one unit farther left in the view. Applying the camera translation in the forward direction would make the scene follow the camera.

## Distinguish a location from a direction

A light beam also has a direction. A direction describes a difference between two points. Apply a model transform to both points and subtract. The translation disappears, leaving only the linear part acting on the difference. The lamp may move several meters with the robot while the direction remains unchanged under a pure translation.

Homogeneous coordinates encode this distinction by giving a three-dimensional point a fourth component of one and a direction a fourth component of zero. The translation column of an affine matrix contributes to the point and vanishes for the direction. A surface normal has an additional perpendicularity requirement under nonuniform scaling, which the lighting lesson will address separately.

~~~js
function place2([x, y], angle, [tx, ty], w = 1) {
  const c = Math.cos(angle), s = Math.sin(angle)
  return [c * x - s * y + w * tx, s * x + c * y + w * ty]
}
~~~

~~~try
// Compare a point and a direction after the same quarter turn. Change only the translation and predict the difference between the results.
console.log(place2([2, 1], Math.PI/2, [5, 3], 1))
console.log(place2([2, 1], Math.PI/2, [5, 3], 0))
~~~

Use radians for the rotation. Choose w = 0 for a displacement. Test a translation with no rotation and a rotation with no translation before combining them. A wrong order can disappear when one of the operations is the identity.

## Follow a point through a scene graph

A lamp mesh has a tip at (1, 0) relative to its mount. The mount is at (2, 1) in robot space with matching axes. The robot rotates a quarter turn counterclockwise and moves its origin to (10, 3). The camera is at (5, 2) and also faces a quarter turn counterclockwise from the world axes.

| Stage | Operation | Point in resulting frame |
| --- | --- | --- |
| Lamp | Tip coordinates | (1, 0) |
| Robot | Add mount offset | (3, 1) |
| World | Rotate then translate | (9, 6) |
| Relative to camera | Subtract (5, 2) | (4, 4) |
| View | Rotate clockwise | (4, −4) |

The tip and the mount are one unit apart in local space. In world space the mount is (9, 5) and the tip (9, 6), still one unit apart. This invariant follows from rotation and translation preserving lengths. A nonuniform scale would require a different check.

## The second translation

An engineer transforms a local arrow from (0, 0) to (1, 0) by a translation of (10, 3) alone.

1. The arrow’s start moves to (10, 3).
2. The endpoint moves to (11, 3).
3. The transformed direction vector is therefore (11, 3).

### Feedback

1. A point at the original origin moves to the translation offset. This gives the new tail.
2. The endpoint also receives the same translation, keeping its relative position.
3. **First error.** Subtract the transformed start from the transformed end. The direction remains (1, 0). Using the endpoint as a direction incorrectly includes the world origin.

## Convert a click back into robot coordinates

Keep the robot and camera transforms from the trace. A click has already been converted to a view-space point (5, −2) on the same two-dimensional plane. Recover the world and robot-local positions. Show a round trip and state what additional information would be needed if the click supplied only a pixel in a perspective image of a three-dimensional scene.

### Hint

Undo the view transformation by applying the camera’s forward rotation and translation. Then invert the robot’s placement in the reverse order.

### Solution

Rotate (5, −2) counterclockwise to (2, 5) and add (5, 2), obtaining world point (7, 7). Subtract the robot position (10, 3) to get (−3, 4), then rotate clockwise to robot-local (4, 3).

Forward rotation gives (−3, 4) again, translation gives (7, 7), and the view transform returns (5, −2). A perspective pixel typically identifies a ray of possible three-dimensional points. A depth value or intersection with known scene geometry is needed to select a particular location.
