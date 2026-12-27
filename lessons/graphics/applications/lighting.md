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
