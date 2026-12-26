# Why does a flat wall get darker when the light moves sideways?

An artist shades a concrete wall using one directional light. The wall should look brightest when the light arrives straight on. Rotating the lamp toward a grazing angle spreads the same incoming light across more surface area. How does the angle become a number that can control pixel brightness? Why can an innocent model scale spoil the calculation?

## Project the incoming direction onto the normal

A **surface normal** is perpendicular to the local tangent plane. Use a unit normal n pointing out of the visible side and a unit vector l from the surface toward the light. With both lengths equal to one, their dot product is the cosine of the angle between them. A simple diffuse response is max(0, n · l).

The factor is one when the directions coincide, one half at sixty degrees and zero when the light lies exactly along the surface. A negative result means the light is behind the chosen face. Clamping it to zero prevents a back-facing contribution from subtracting light in this one-sided model.

The cosine has a geometric interpretation. Viewed along the light direction, an inclined patch presents a smaller projected area than a face-on patch of the same surface area. It intercepts less of a parallel beam per unit surface area. A matte reflection model uses this orientation factor when calculating the light reaching the surface.

~~~js
function diffuse(n, light) {
  const size = Math.hypot(...n) * Math.hypot(...light)
  if (size === 0) throw new Error('Direction required')
  const d = n.reduce((sum, x, i) => sum + x * light[i], 0)
  return Math.min(1, Math.max(0, d / size))
}
~~~

~~~try
// Scale the light vector without changing its direction. Then turn it behind the surface. Which change affects the diffuse factor?
const n = [0, 0, 1]
console.log(diffuse(n, [0, 4, 3]))
console.log(diffuse(n, [0, 8, 6]))
~~~

Assume finite three-component vectors with comparable numerical scale. The division removes lengths, and the upper clamp handles tiny rounding overshoots.

## Keep the vectors in the same space

Suppose the normal is stored in object space while the light is given in world space. Dotting those raw coordinates compares axes that may point in different directions. Transform the normal into world space or express both vectors in another common frame. Translation has no effect on a pure direction.

A pure rotation preserves perpendicularity, so rotating a normal along with the model works. A nonuniform scale treats directions differently. If the linear transformation is an invertible matrix A and a tangent is t, the transformed tangent is At. We need the new normal m to satisfy m · At = 0 whenever n · t = 0. Rewriting the left side as (Aᵀm) · t suggests choosing Aᵀm = n. Thus m = (A⁻¹)ᵀn, followed by normalization.

Keep material color and light intensity separate from the cosine. This lesson computes only the angular factor. Shadows, light distance, indirect illumination and display encoding each need their own assumptions. A positive cosine alone cannot tell you whether another object blocks the light.

## Calculate a linearly shaded color

Take n = (0, 0, 2), light direction (3, 0, 4), a neutral light intensity of 0.75 and material color (0.8, 0.4, 0.2). Use a simple linear RGB model that multiplies each material channel by intensity and the diffuse factor.

| Quantity | Calculation | Result |
| --- | --- | --- |
| Normal length | √4 | 2 |
| Light length | √(9 + 16) | 5 |
| Raw dot | 2 × 4 | 8 |
| Diffuse factor | 8 / (2 × 5) | 0.8 |
| Combined multiplier | 0.75 × 0.8 | 0.6 |
| Linear RGB | 0.6 × material | (0.48, 0.24, 0.12) |

Doubling the input light vector without changing intensity should leave these results unchanged. Doubling the separate intensity doubles the linear contributions. That distinction helps diagnose a renderer whose brightness changes merely because the light’s direction arrow was drawn longer.

## A normal that stopped being perpendicular

A tangent t = (1, 1, 0) and normal n = (1, −1, 0) are transformed by doubling x while keeping y and z fixed.

1. The original vectors have zero dot product.
2. The transformed tangent is (2, 1, 0).
3. Applying the same scale to the normal gives the required perpendicular vector (2, −1, 0).

### Feedback

1. Their component products sum to 1 − 1 = 0. This is the property the transformed pair must preserve.
2. A tangent is a displacement along the surface, so the linear map doubles its first component.
3. **First error.** The proposed dot product is 4 − 1 = 3. The inverse transpose gives (0.5, −1, 0), whose dot product with the transformed tangent is zero.

## Derive a normal from two sloping edges

At one vertex a triangle has edge vectors u = (1, 0, 1) and v = (0, 2, 0). Compute a unit normal with positive z and the diffuse factor for a light directly above along (0, 0, 1). Reverse the vertex order and recompute the one-sided response. What should a mesh importer do if the two edges are parallel?

### Hint

Take u cross v, check its dot product with both edges and normalize only after checking its length. Reversing the cross-product order changes its sign.

### Solution

The cross product is (−2, 0, 2), perpendicular to both u and v. Dividing by its length 2√2 gives (−1/√2, 0, 1/√2). Its dot product with the upward light is 1/√2, approximately 0.707.

Reversing the winding negates the normal, giving a negative cosine and a clamped response of zero. For parallel edges the cross product is zero and no unique face normal follows from the triangle. Detect a degenerate face and skip or repair it according to the mesh policy before attempting normalization.
