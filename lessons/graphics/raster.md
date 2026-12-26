# Which surface owns a pixel when three triangles overlap?

A renderer draws a red roof, a blue wall and a green tree in front of the same camera. Their projected triangles overlap. Drawing the tree last happens to look right from one angle and wrong from another. How can the renderer choose the visible surface independently at each pixel without finding a single ordering of entire objects?

## Turn a continuous triangle into sample decisions

After clipping and projection, a triangle has three screen-space vertices. A **rasterizer** determines which sample locations the triangle covers. For a first model take one sample at the center of each pixel, so pixel column i and row j have sample coordinates (i + 0.5, j + 0.5).

One practical test uses the oriented area of the parallelogram formed by an edge from A to B and a displacement from A to a sample P. Its sign tells us which side of the edge P lies on. Work in a diagram with positive y upward and triangle vertices listed counterclockwise.

~~~text
E(A, B, P) = (Bx − Ax)(Py − Ay) − (By − Ay)(Px − Ax)
~~~

A sample strictly inside the triangle gives positive values for all three directed edges AB, BC and CA. A negative value on any edge rules it out. Changing the coordinate orientation can reverse the sign convention. Test the winding in the actual screen frame. For efficiency, inspect only pixels in the triangle’s bounding rectangle intersected with the screen.

When a sample lands exactly on a shared edge, use a consistent ownership convention. A half-open edge rule assigns such samples to one adjacent triangle. Including both or neither can lead to inconsistent colors or visible cracks, especially when neighboring triangles use different attributes.

## Compare depths at the same sample

A covered sample produces a candidate fragment with a color and depth. Here depth values lie in [0, 1], smaller means nearer and the clear value is 1. Use a strict less-than comparison. A candidate closer than the stored depth replaces both the depth and the color. A farther or equal candidate leaves both unchanged.

~~~js
function shadeOpaque(pixel, fragment) {
  if (fragment.depth >= pixel.depth) return pixel
  return { depth: fragment.depth, color: fragment.color }
}
~~~

~~~try
// Reverse the drawing order of the fragments. Then give them equal depth. When does drawing order change the visible color?
const a = {depth:2, color:'blue'}
const b = {depth:3, color:'red'}
console.log(shadeOpaque(a, b), shadeOpaque(b, a))
~~~

After every accepted or rejected fragment, the stored depth is the smallest encountered so far including the clear value. Induction on the number of fragments proves this minimum property. For distinct eligible depths it gives an order-independent nearest opaque surface. Equal depths retain the first winner, and a candidate exactly at the clear depth fails this particular test.

Transparency changes the question. A translucent foreground surface can transmit some background color, so selecting only the nearest fragment loses part of the intended result. The simple minimum rule addresses opaque visibility.

## Check coverage before writing a color

Use vertices A = (0, 0), B = (4, 0) and C = (0, 4). The interior lies at x > 0, y > 0 and x + y < 4. Follow the sample P = (1.5, 0.5). Other triangles also cover P as specified. Start with a clear background.

| Fragment | Covers P? | Depth | Decision | Visible color |
| --- | --- | --- | --- | --- |
| Roof ABC | Yes | 0.72 | Write | Red |
| Window | No | 0.10 | No fragment | Red |
| Wall | Yes | 0.45 | Write | Blue |
| Tree | Yes | 0.28 | Write | Green |
| Distant sign | Yes | 0.63 | Reject | Green |

For ABC the edge values are 2, 8 and 6, all positive. The window’s numerical depth is the smallest listed, but it contributes nothing at P. The minimum must be taken over covered candidates. Reverse the eligible fragment order to verify that green still wins.

## A global painter’s order

A student sorts two long crossing triangles by their average depth and draws the closer average last.

1. Each triangle can be assigned a numerical average of its three vertex depths.
2. The triangle with smaller average must be closer at every shared sample.
3. One object-wide drawing order can therefore resolve all crossings.

### Feedback

1. The average is well defined. It summarizes three values and discards where those values occur.
2. **First error.** A slanted triangle can lie in front on one side and behind on the other. A single average cannot express this change.
3. Intersecting geometry may have no correct global order. Compare interpolated depth separately at the covered sample positions.

## Resolve a tie and a shared edge

A pixel starts at clear depth 1. Fragments X and Y both cover it at 0.4 with different colors. Z arrives at 0.6. Predict the final color for orders X,Y,Z and Y,X,Z under strict less-than, then under less-than-or-equal. Could changing the depth comparison alone decide which triangle owns an exact shared edge? Explain a reliable coverage rule.

### Hint

Distinguish a candidate that was generated twice from a candidate that failed the depth test. Assign an edge orientation consistently across the mesh.

### Solution

With strict less-than, X wins the first order and Y wins the second. The equal second fragment cannot replace the first. With less-than-or-equal the latest tied fragment wins, so the results reverse. Z is farther and fails in either policy.

A depth comparison does not decide which candidate should have been generated. For consistently wound adjacent triangles, direct their shared edge in opposite directions. Include boundary samples for an upward-directed edge or a horizontal edge directed left, and exclude them for the reverse directions in this y-up convention. Applying that same rule everywhere gives one owner along the shared edge interior.
