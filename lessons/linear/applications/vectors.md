# How can three points move together without changing shape?

A coordinate editor displays a triangle with vertices A = (1, 1), B = (5, 1) and C = (2, 4). A user drags A to (4, −1). What must happen to the other vertices if the whole triangle moves rigidly by translation?

Subtract the old position of A from its new position. The displacement is (4 − 1, −1 − 1) = (3, −2). A point gives a location relative to an origin. A displacement gives a change in location. Add the same displacement to B and C.

~~~text
Vertex     Old point     Displacement    New point
  A          (1,1)          (3,−2)         (4,−1)
  B          (5,1)          (3,−2)         (8,−1)
  C          (2,4)          (3,−2)         (5,2)
~~~

The edge from A to B is the vector B − A = (4, 0). After the move it is still (4, 0). The edge from A to C is (1, 3) before and after. Subtracting two translated points cancels their common displacement.

This gives a reliable test of the editor. Compare edge vectors before and after a drag. If only A moved, the edge differences would change. If different vertices received different translations, at least one edge from A would change.

A shape can also be described by a base point and its edge vectors. Store A, B − A and C − A. For a translation, update only the base point and reconstruct the other two points by addition.

### Predict

The original triangle is moved so C becomes (0, 7). Enter the new x and y coordinates of B.

### Hint

Use the difference between the new and old positions of C as the common displacement.

### Answer

**3, 4**. The displacement is (−2, 3). Adding it to B = (5, 1) gives (3, 4).

## Convert a screen drag into a mathematical vector

A canvas often measures x to the right and y downward in pixels. The mathematical editor uses x to the right and y upward in units of length. Suppose one mathematical unit spans 20 pixels. A drag 60 pixels right and 40 pixels down means a mathematical displacement of (3, −2).

This conversion is independent of the origin. If the screen origin shifts, both pointer positions shift by the same amount. Their difference stays fixed. A point conversion, on the other hand, does need the screen origin.

Let the canvas origin for the drawing be at pixel (100, 150). A mathematical point (2, 3) appears at (140, 90). The horizontal coordinate adds 40 to the screen origin, while the vertical coordinate subtracts 60. Moving that point by (3, −2) produces (5, 1), which appears at (200, 130).

You can check the two calculations independently. The difference of the projected pixel positions is (60, 40), exactly the drag that produced the mathematical displacement.

If the horizontal and vertical scales differ, divide each pixel difference by its own scale. Applying the horizontal scale to both axes would distort the motion.

### Predict

The editor uses 25 pixels per unit. A user drags from pixel (150, 90) to (100, 165). Enter the corresponding mathematical displacement.

### Hint

Subtract the old screen position from the new one. Reverse the sign of the vertical difference before dividing by the scale.

### Answer

**-2, -3**. The pixel displacement is (−50, 75). Dividing by 25 and reversing the y direction gives (−2, −3).

## Move all vertices from one drag

Implement `drag(points, from, to, scale)` for mathematical points, two screen positions and a positive number of pixels per unit. Return a new array of translated mathematical points. Screen y increases downwards.

### Starter

~~~js
function drag(points, from, to, scale) {
  const dx = (to[0] - from[0]) / scale
  const dy = (to[1] - from[1]) / scale
  return points.map(([x, y]) => [x + dx, y + dy])
}
~~~

### Test cases

~~~json
[
  [[[[1,1],[5,1],[2,4]],[0,0],[60,40],20],[[4,-1],[8,-1],[5,2]]],
  [[[[0,0]],[150,90],[100,165],25],[[-2,-3]]],
  [[[[3,7]],[1,2],[1,2],5],[[3,7]]],
  [[[],[3,2],[1,4],2],[]],
  [[[[1,-1]],[0,0],[5,-5],10],[[1.5,-0.5]]]
]
~~~

### Hint

Compute the vertical displacement in mathematical coordinates by subtracting the later screen y value from the earlier one.

### Solution

~~~js
function drag(points, from, to, scale) {
  const dx = (to[0] - from[0]) / scale
  const dy = (from[1] - to[1]) / scale
  return points.map(([x, y]) => [x + dx, y + dy])
}
~~~

Only two divisions are needed for the entire drag. Each point then uses two additions. The new array lets the caller keep the original positions for undo.

Test the editor by dragging upward. The displayed y coordinate should increase in the mathematical view. Then reverse the drag and check that the original shape returns.
