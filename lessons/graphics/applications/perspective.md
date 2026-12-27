# Recover depth from two camera images

Two aligned cameras look along positive z. The left eye is at x = 0 and the right eye is at x = 0.2 meters. Both use a focal length of 400 pixels and a principal point at column 320. A corner of the cube appears at column 380 in the left image and 360 in the right.

In the left image the horizontal offset is 60 pixels. In the right it is 40. The difference of twenty pixels is called disparity. It measures how far the image of the same point shifts as the viewpoint moves.

For a point with world coordinate X and depth Z, the two offsets are 400X/Z and 400(X − 0.2)/Z. Subtracting leaves 400 × 0.2/Z. The unknown horizontal position cancels.

Solve for depth. Z = 80/20 = 4 meters. Now recover X using the first offset. X = 60 × 4/400 = 0.6 meter. Project this result back into the right camera. The offset is 400 × (0.6 − 0.2)/4 = 40 pixels, which agrees.

This reconstruction assumes correct correspondence between the two observations. Matching two different corners of a symmetric cube can yield a convincing but wrong depth. Mark the same vertex in both renders before testing the calculation.

### Predict

With the same two cameras, a feature appears at columns 350 and 340. What are its depth and world x coordinate in meters, in that order?

### Hint

The disparity is ten pixels. Use the left offset of thirty pixels to recover x after finding depth.

### Answer

**8, 0.6**. Depth is 80/10 = 8. The horizontal coordinate is 30 × 8/400 = 0.6.

## Measure how much a one-pixel error matters

For the same camera pair, a feature with disparity forty pixels has depth two meters. If the measured disparity drops to thirty-nine, the estimated depth becomes 80/39, about 2.05 meters.

At a disparity of four pixels, depth is twenty meters. A one-pixel reduction now gives 80/3, about 26.67 meters. The same measurement error changes the result by more than six meters.

This sensitivity follows from dividing by disparity. A fixed error is a larger fraction of a small disparity. A larger distance between cameras increases disparity for a given depth, which can improve depth measurement when both images still contain the feature.

At zero disparity the formula gives no finite depth. A negative disparity contradicts this positive-depth camera model. Check the camera order and feature match before attempting to use such a result.

### Predict

With a measured disparity of five pixels and the same camera pair, what depth in meters does the formula give?

### Hint

The numerator is still eighty. Divide it by the measured pixel difference.

### Answer

**16**. A disparity of five pixels corresponds to 80/5 = 16 meters.

## Reconstruct a matched point from a stereo pair

Implement `recover(left, right, row, focal, baseline, center)` for aligned cameras with identical principal point [column, row]. The first two arguments are matched columns. The third is their shared image row. Focal length in pixels and baseline in meters are positive. Return [x, y, z] in the left camera’s frame with y upward, or null for nonpositive disparity.

### Starter

~~~js
function recover(left, right, row, focal, baseline, center) {
  const depth = focal * baseline / (left - right || 1)
  return [0, 0, depth]
}
~~~

### Test cases

~~~json
[
  [[380,360,240,400,0.2,[320,240]],[0.6,0,4]],
  [[350,340,220,400,0.2,[320,240]],[0.6,0.4,8]],
  [[300,280,260,400,0.2,[320,240]],[-0.2,-0.2,4]],
  [[100,90,75,200,0.5,[100,100]],[0,1.25,10]],
  [[320,320,240,400,0.2,[320,240]],null],
  [[280,300,260,400,0.2,[320,240]],null]
]
~~~

### Hint

Subtract the columns to find disparity. Invert the projection using the left image, remembering that screen rows increase downward.

### Solution

~~~js
function recover(left, right, row, focal, baseline, center) {
  const disparity = left - right
  if (disparity <= 0) return null
  const z = focal * baseline / disparity
  const x = (left - center[0]) * z / focal
  const y = (center[1] - row) * z / focal
  return [x, y, z]
}
~~~

The calculation uses the same focal length in both cameras and a baseline parallel to the image’s horizontal axis. Every valid result can be checked by projecting it into both views.

For the software renderer, generate a second image by moving the eye horizontally while leaving its orientation fixed. Compare reconstructed corner positions with the original mesh. Resize both images together and update their focal length and centers in pixels.

## Check a stereo rig after moving the right camera

An engineer observes a point one meter to the right of the left camera, half a meter above it and five meters ahead. Both cameras use focal length 400 pixels and principal point (320, 240). The left image shows the point at column 400 and row 200.

The right camera slides along the horizontal axis. Increasing the separation between the cameras increases the disparity of a fixed point. With depth five, each meter of separation produces 400/5 = 80 pixels of disparity.

In every trial the input baseline matches the actual camera spacing. The right column changes with the spacing while the left observation stays fixed. The reconstructed point should remain stationary.

This gives a calibration check. If the camera moves but the software keeps the old baseline, the reconstruction still projects to the same left pixel. Its size and depth will be wrong by the same factor.

### Inputs

~~~json
[
  ["Eighth-meter baseline",[400,390,200,400,0.125,[320,240]]],
  ["Quarter-meter baseline",[400,380,200,400,0.25,[320,240]]],
  ["Half-meter baseline",[400,360,200,400,0.5,[320,240]]],
  ["One-meter baseline",[400,320,200,400,1,[320,240]]]
]
~~~

### Predict

At a baseline of 0.75 meters, what column will the point occupy in the right image?

### Hint

Use 80 pixels of disparity per meter of separation. Subtract the disparity from the fixed left column.

### Answer

**340**. A baseline of 0.75 meters gives 60 pixels of disparity. The right column is 400 − 60 = 340.

### Observations

~~~json
[
  [[1,0.5,5],"Ten pixels of disparity give depth 400 × 0.125 / 10 = 5 meters."],
  [[1,0.5,5],"The baseline and the disparity both double. Their ratio remains fixed."],
  [[1,0.5,5],"The right image moves another twenty pixels left. All three recovered coordinates stay the same."],
  [[1,0.5,5],"The point lies on the right camera’s vertical center line because its horizontal coordinate equals the baseline."]
]
~~~

### Transfer

Use the half-meter trial’s image measurements with a mistakenly configured baseline of 0.25 meters. Find the reconstructed point. Can checking the reprojection in both cameras with the same mistaken configuration expose this scale error?

### Worked solution

The disparity is forty pixels. The mistaken depth is 400 × 0.25/40 = 2.5 meters. The reconstructed point is (0.5, 0.25, 2.5). With the mistaken baseline, the right offset is 400 × (0.5 − 0.25)/2.5 = 40 pixels, still giving column 360. Both reprojections pass. An independent length measurement can reveal the scale error.
