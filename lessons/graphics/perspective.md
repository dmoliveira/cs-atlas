# Why do railway tracks converge even when the rails stay parallel?

A camera looks straight down two parallel rails. Their separation is constant in the world, yet it shrinks toward the horizon in the image. A graphics engine must reproduce that effect for every vertex. How does a simple ratio produce the image, and why is it impossible to recover a unique three-dimensional location from a pixel alone?

## Derive projection from similar triangles

Use a camera at the origin, looking along positive depth z. Let x point right and y upward. Place a virtual image plane in front of the eye at distance f. A point (x, y, z) with z positive and its projection lie on the same ray from the origin. The ratio of projected horizontal position to f equals x/z, and the vertical triangle gives the corresponding y relation.

A display usually measures pixel rows downward from the top. Let (cₓ, cᵧ) be the principal point in pixels and express a common focal length f in pixels, assuming square pixels. The conversion is

~~~text
u = cₓ + f x / z
v = cᵧ − f y / z
~~~

The vertical minus sign converts between the two coordinate conventions. With f = 400 pixels, two rails at x = −1 and x = 1 are 200 pixels apart at depth four. At depth twenty the separation is forty pixels. As depth increases, both horizontal coordinates approach cₓ.

The division also explains why motion toward the camera can make a nearby object grow quickly. Reducing depth from two to one doubles projected size. Moving one unit closer from depth twenty to nineteen changes size by a much smaller fraction.

## Connect focal length to field of view

For a centered image of width W, the half-angle from the center ray to the right edge has tangent (W/2)/f. The horizontal field of view is twice this angle. Rearranging gives f = W/(2 tan(θ/2)). For an 800-pixel image with a horizontal field of view of 90 degrees, f is 400 pixels.

~~~js
function project([x, y, z], width, height, f, near) {
  if (z < near) return null
  return [width / 2 + f * x / z, height / 2 - f * y / z]
}
~~~

~~~try
// Double the depth with x and y fixed. What happens to the pixel offset from the image center? Try a point closer than the near plane.
for (const z of [4, 8, 0.05]) {
  console.log(project([1, 0.5, z], 800, 600, 400, 0.1))
}
~~~

Assume a positive near distance. This function projects a point after a depth check. It does not clip an entire triangle whose vertices straddle the plane. Dropping that triangle would erase its visible portion. A later lesson constructs the new vertices at the crossing.

Changing f while keeping the camera position fixed scales the image around the principal point. Moving the camera changes the depth of each object by a displacement. Objects at different distances therefore change their relative sizes differently. Matching one object’s size by changing both camera position and focal length need not reproduce the rest of the picture.

## Project a row of markers

Use an 800 by 600 display, centered at (400, 300), with f = 400 pixels. Each marker is one meter right of the optical axis and half a meter above it. Increase only depth. Predict the direction the projection moves as the marker recedes.

| Depth | Right offset | Up offset | Pixel (u, v) |
| --- | --- | --- | --- |
| 2 m | 200 px | 100 px | (600, 200) |
| 4 m | 100 px | 50 px | (500, 250) |
| 8 m | 50 px | 25 px | (450, 275) |
| 16 m | 25 px | 12.5 px | (425, 287.5) |

Each doubling halves both offsets from the principal point. The projected coordinates can be fractional. Rasterization later decides which pixel samples are covered by geometry. Rounding vertices prematurely can cause small objects to jump between pixels and can change the shape of thin triangles.

## The pixel with a unique depth

A programmer observes a marker at (500, 250) using the same camera.

1. The horizontal and vertical offsets imply x/z = 0.25 and y/z = 0.125.
2. The location must therefore be exactly (1, 0.5, 4).
3. Any other three-dimensional coordinate would produce a different pixel.

### Feedback

1. Subtracting the center and dividing by the focal length recovers the two ratios, including the vertical sign.
2. **First error.** That point is one solution. Multiplying all three coordinates by the same positive factor preserves both ratios.
3. The point (2, 1, 8) gives the identical pixel. A single pixel specifies a viewing ray until a depth or geometric constraint is supplied.

## Recover a point on a known floor

The camera is level and two meters above a flat floor, so the floor plane is y = −2 in camera coordinates. A floor marker projects to pixel (550, 400) with the same display and focal length. Recover its x and z. What happens if the clicked row is 300? What about a row above 300 under these assumptions?

### Hint

Use the vertical projection equation to solve for depth before using the horizontal equation. Keep track of which side of the horizon contains the floor.

### Solution

The vertical offset below the center is 100 pixels. The equation is 100 = −400(−2)/z = 800/z, so z = 8 meters. Horizontally, 150 = 400x/8, giving x = 3 meters. The marker lies at (3, −2, 8).

At row 300 the ray is parallel to the floor and has no finite intersection with it. For rows above 300 the algebra gives negative depth. That intersection would be behind this camera, so reject it as a visible floor selection.
