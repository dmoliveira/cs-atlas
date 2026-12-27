# Combine lights in linear color space

A face has a unit normal (0, 0, 1) and reflectance [0.8, 0.5, 0.25] for red, green and blue. Two lights illuminate it. The first arrives from directly in front with intensity [0.5, 0.5, 0.5]. The second comes from direction (0.6, 0, 0.8) with intensity [0.5, 0, 0].

For each light, compute the nonnegative dot product of its direction with the normal. The factors are one and 0.8. Scale each light by its factor and add the contributions channel by channel.

~~~text
Source           Red    Green    Blue
Front light      0.5     0.5     0.5
Side light       0.4     0.0     0.0
Total            0.9     0.5     0.5
~~~

Multiply the total by the material reflectance in each channel. The outgoing diffuse color in this simplified model is [0.72, 0.25, 0.125].

If the second light moves behind the surface, its dot product becomes negative. Clamp that contribution to zero before adding it. A light behind the face should never subtract brightness supplied by a light in front.

Keep this calculation in linear color space. A display encoding may represent equal physical changes in brightness by unequal changes in its stored channel values.

### Predict

With only the front light present, what are the red, green and blue diffuse components?

### Hint

The front light has factor one. Multiply each material component by 0.5.

### Answer

**0.4, 0.25, 0.125**. Each color channel reflects its own fraction of the incoming intensity.

## Keep bright contributions until the display stage

Increase the front light to [1, 1, 1]. Leave the colored light in place. Incoming red now totals 1.4. The material reflects 80 percent of it, so outgoing red is 1.12.

If you clamp incoming red to one before applying the material, the result becomes 0.8. This loses energy from the second light. With a simple display clamp after shading, the correct outgoing red of 1.12 becomes one.

A renderer can preserve values above one between stages. For example, an exposure multiplier of 0.5 reduces the bright red channel to 0.56. Early clamping would produce only 0.4 at that same exposure.

Try rotating the cube while logging the linear color before display conversion. A face can appear equally bright in two frames because both values exceed the display limit. The unclipped numbers reveal the change.

### Predict

The incoming intensity is 1.6 in one channel and the reflectance is 0.5. What linear output should the shader produce before display conversion?

### Hint

Apply reflectance to the full incoming intensity.

### Answer

**0.8**. Half of 1.6 is 0.8. Clamping the incoming value first would incorrectly yield 0.5.

## Accumulate directional lights on a face

Write `shade(normal, material, lights)` for a unit normal, three reflectance values and a list of [direction, intensity] pairs. Each direction is a unit vector from the surface toward the light. Intensities are nonnegative RGB values. Return the unclamped linear diffuse RGB result with no ambient term.

### Starter

~~~js
function shade(normal, material, lights) {
  return material.map(x => x * lights.length)
}
~~~

### Test cases

~~~json
[
  [[[0,0,1],[0.8,0.5,0.25],[[[0,0,1],[0.5,0.5,0.5]],[[0.6,0,0.8],[0.5,0,0]]]],[0.72,0.25,0.125]],
  [[[0,0,1],[1,1,1],[[[0,0,1],[1,0,0]],[[0,0,-1],[1,1,1]]]],[1,0,0]],
  [[[1,0,0],[0.5,1,0],[[[1,0,0],[3,2,1]]]],[1.5,2,0]],
  [[[0,1,0],[1,1,1],[[[0,0,1],[1,1,1]]]],[0,0,0]],
  [[[0,0,1],[1,1,1],[]],[0,0,0]]
]
~~~

### Hint

Calculate one clamped dot product per light, then use that factor for all three channels. Apply the material after accumulating the light contributions.

### Solution

~~~js
function shade(normal, material, lights) {
  const incoming = [0, 0, 0]
  for (const [direction, intensity] of lights) {
    let dot = 0
    for (let i = 0; i < 3; i++) dot += normal[i] * direction[i]
    const factor = Math.max(0, dot)
    for (let i = 0; i < 3; i++) incoming[i] += factor * intensity[i]
  }
  return material.map((reflectance, i) => reflectance * incoming[i])
}
~~~

The light direction affects all channels through one geometric factor. Reflectance then controls the fraction of each channel that the face returns. A grazing light contributes zero because its dot product with the normal is zero.

The cost grows linearly with the number of lights. Check that reordering the lights does not change the result beyond ordinary rounding error. In the renderer, use normals and light directions expressed in the same coordinate frame.

## Read a turning surface from its color channels

A matte panel has reflectance [0.5, 1, 0.25]. A magenta light arrives from positive z with intensity [1, 0, 1]. A cyan light arrives from positive x with intensity [0, 1, 1]. The panel turns around the vertical axis.

The red channel can receive light only from the front source. The green channel can receive light only from the side source. Both lights contribute blue. This arrangement lets the output color reveal the orientation of the panel.

For a horizontal unit normal, the front factor is its z component clamped at zero. The side factor is its x component clamped at zero. Multiply each incoming channel by the corresponding reflectance.

Notice what changes when the normal turns away from one light. A negative dot product contributes nothing. The other light can still illuminate the surface.

### Inputs

~~~json
[
  ["Face the front light",[[0,0,1],[0.5,1,0.25],[[[0,0,1],[1,0,1]],[[1,0,0],[0,1,1]]]]],
  ["Turn toward both",[[0.6,0,0.8],[0.5,1,0.25],[[[0,0,1],[1,0,1]],[[1,0,0],[0,1,1]]]]],
  ["Face the side light",[[1,0,0],[0.5,1,0.25],[[[0,0,1],[1,0,1]],[[1,0,0],[0,1,1]]]]],
  ["Turn away from the front",[[0.8,0,-0.6],[0.5,1,0.25],[[[0,0,1],[1,0,1]],[[1,0,0],[0,1,1]]]]]
]
~~~

### Predict

For a normal of (0.8, 0, 0.6), enter the linear red, green and blue outputs in order.

### Hint

The red output is half the front factor. The green output is the side factor. Blue receives a quarter of their sum.

### Answer

**0.3, 0.8, 0.35**. The two factors are 0.6 and 0.8. Their sum remains 1.4, so the blue result matches the second trial even though red and green change.

### Observations

~~~json
[
  [[0.5,0,0.25],"Only the magenta light contributes. Its blue component is reduced to a quarter by the panel."],
  [[0.4,0.6,0.35],"The factors are 0.8 and 0.6. Their sum gives incoming blue of 1.4, reduced to 0.35 by the material."],
  [[0,1,0.25],"The front light is tangent to the surface. Only the cyan source supplies green and blue."],
  [[0,0.8,0.2],"The negative front factor is clamped to zero. It cannot reduce the blue supplied by the side light."]
]
~~~

### Transfer

Allow the panel to tilt vertically as well as turn horizontally. A pixel now has linear color [0.3, 0, 0.15]. Find two different unit normals that could produce it. Which information about the normal has been lost?

### Worked solution

The red value fixes z at 0.6. Green is zero, so x may be zero or negative. The unit length condition gives x² + y² = 0.64. Both (−0.8, 0, 0.6) and (0, 0.8, 0.6) work. The lights ignore y, and clamping hides how far x extends behind the side light. Blue confirms the sum of the two factors without resolving the ambiguity.
