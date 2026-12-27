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

## Keep a drag consistent when the editor zooms

A coordinate editor shows the same triangle at four zoom levels. Its mathematical vertices are (0, 0), (2, 0) and (0, 1). A pointer moves from pixel (80, 60) to (120, 40).

The screen displacement is forty pixels to the right and twenty upward. Because screen rows increase downward, the vertical pixel change is negative. Convert it to a positive mathematical displacement before moving the vertices.

At twenty pixels per unit, the move translates every vertex by (2, 1). At a higher zoom the same gesture covers fewer mathematical units. Each trial varies only the scale.

A useful check is to subtract two vertices after the translation. The vector from the first vertex to the second should still be (2, 0). Translation changes each position by the same amount.

### Inputs

~~~json
[
  ["Ten pixels per unit",[[[0,0],[2,0],[0,1]],[80,60],[120,40],10]],
  ["Twenty pixels per unit",[[[0,0],[2,0],[0,1]],[80,60],[120,40],20]],
  ["Forty pixels per unit",[[[0,0],[2,0],[0,1]],[80,60],[120,40],40]],
  ["Eighty pixels per unit",[[[0,0],[2,0],[0,1]],[80,60],[120,40],80]]
]
~~~

### Predict

By what factor does the mathematical displacement shrink between the first and last runs?

### Hint

Divide the first horizontal displacement by the last horizontal displacement. Both components scale by the same factor.

### Answer

**8**. The horizontal move goes from four units to half a unit. The vertical move goes from two units to a quarter.

### Observations

~~~json
[
  [[[4,2],[6,2],[4,3]],"The pointer moves four units right and two up."],
  [[[2,1],[4,1],[2,2]],"Both components are half as large as in the first run."],
  [[[1,0.5],[3,0.5],[1,1.5]],"The vertical component is half a unit."],
  [[[0.5,0.25],[2.5,0.25],[0.5,1.25]],"The same gesture moves the triangle only half a unit horizontally."]
]
~~~

### Transfer

At forty pixels per unit, choose a new screen endpoint that produces the same mathematical displacement as the ten-pixel run, starting at (80, 60).

### Worked solution

A displacement of (4, 2) now requires 160 pixels right and eighty pixels up. The endpoint is (240, −20). The negative row lies above the original coordinate origin. If the editor clips the pointer to the visible canvas, that exact gesture may be impossible.
