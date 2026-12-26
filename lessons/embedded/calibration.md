# How do raw counts become a measurement you can defend?

A simulated displacement sensor reports 320 counts against a ruler showing 10 millimeters and 1120 counts at 50 millimeters. The controller must label future readings in millimeters. A student draws the straight line through those two points and declares the sensor accurate. What have the references actually established, and which experiment could challenge the line?

## Derive the scale and offset with units attached

Let r be the raw count and y the reference displacement. Assume an affine response y = ar + b over the calibrated range. Substituting two reference pairs gives two equations. Subtract them to eliminate b. The slope a equals the change in reference quantity divided by the change in count. Recover b by substituting either point.

~~~text
a = (50 − 10) / (1120 − 320) = 0.05 mm per count
b = 10 − 0.05 × 320 = −6 mm
y = 10 + (r − 320) × 0.05
~~~

The shifted form emphasizes that the device has a known reading at the first reference. At r = 720 it predicts 30 mm, exactly halfway between the two reference values. A reading of zero would give −6 mm mathematically, but zero lies outside the reference interval. A fitted intercept is no evidence that the device behaves linearly all the way to that value.

If the two raw reference values coincide, there is no finite slope connecting distinct physical quantities. If they are merely close, a small uncertainty in their difference can strongly affect the scale. Use reference points that span the intended measurement range and record how the reference itself was established.

## Keep fitting, checking and rounding separate

A line determined by two distinct counts passes through both reference points by construction. To check the chosen model, reserve independent measurements at intermediate positions. Calculate residuals as reference minus prediction. A curve in those residuals can indicate nonlinearity. Differences between increasing and decreasing readings at the same reference can indicate history-dependent behavior.

~~~js
function calibration(r1, y1, r2, y2) {
  if (r1 === r2) throw new RangeError('Distinct counts required')
  const slope = (y2 - y1) / (r2 - r1)
  return r => y1 + (r - r1) * slope
}
~~~

~~~try
// Swap the two calibration pairs and test the midpoint. What happens if both measurements come from the same raw count?
const convert = calibration(320, 10, 1120, 50)
console.log([320, 720, 1120].map(convert))
~~~

For a fixed exact slope of 0.05 mm per count, an input uncertainty of ±2 counts contributes ±0.1 mm to the prediction. That estimate includes only the effect of the input error. Uncertainty in reference measurements, fitted slope and offset, drift and model mismatch must be considered separately.

Keep full precision in the calculation and round when preparing a display or a specified stored representation. On an integer-only implementation, dividing the slope numerator by the denominator before multiplying could round the factor to zero. Plan the arithmetic order, range and units together.

## Inspect an independent calibration sweep

Use the line above. Two endpoints were used to fit it, while the three interior readings are separate observations. The reference column is what the ruler shows. Look for a common sign or trend in the errors.

| Raw count | Predicted mm | Reference mm | Reference minus prediction |
| --- | --- | --- | --- |
| 320 | 10 | 10 | 0 |
| 520 | 20 | 20.3 | +0.3 |
| 720 | 30 | 30.5 | +0.5 |
| 920 | 40 | 40.3 | +0.3 |
| 1120 | 50 | 50 | 0 |

The three check readings all lie above the fitted line. Their maximum observed absolute residual is 0.5 mm and their mean absolute residual is 1.1/3, about 0.367 mm. Repeating the sweep at intermediate positions and in both directions would help distinguish a persistent curve from random variation. Three checks do not bound all unmeasured positions.

## A resolution claim mistaken for accuracy

A designer inspects the scale of 0.05 mm per count.

1. Moving the digital reading by one count changes the fitted estimate by 0.05 mm.
2. The true measurement error must therefore be smaller than 0.05 mm everywhere in the range.
3. Showing three decimal places will guarantee an even tighter error bound.

### Feedback

1. The slope gives the nominal increment in the converted reading. That is useful for understanding resolution.
2. **First error.** A small increment says little about systematic error. The independent midpoint reading already disagrees by 0.5 mm.
3. Extra displayed digits change presentation. They cannot supply additional information about the sensor or the calibration model.

## Try a piecewise calibration and test it honestly

Use the measured midpoint (720, 30.5) as an additional calibration knot. Join it to each endpoint with a separate straight line. Compute predictions for counts 520 and 920 and their residuals against the table. Which points remain independent checks of the new model? What should you do before claiming a general accuracy improvement?

### Hint

Both requested counts are halfway between adjacent knots. The midpoint now helps determine the fit, so reconsider its role in the evaluation.

### Solution

The first slope is (30.5 − 10)/400 = 0.05125 mm per count. The second is (50 − 30.5)/400 = 0.04875. At 520 the estimate is 20.25 mm, and at 920 it is 40.25 mm. Both residuals are +0.05 mm.

Only 520 and 920 were left out of the new fit, and they already influenced our decision to investigate the curve. The zero residual at 720 is now guaranteed by construction. Collect fresh reference measurements across both segments and repeat the evaluation before claiming better accuracy on unseen readings.
