# Where will a survey robot be after a minute of drifting?

A robot moves east across a flat test field while a conveyor under its wheels carries it north. Its controller reports movement relative to the belt. A camera fixed to the floor sees a diagonal path. Which description is correct, and how do we combine the measurements to predict the robot’s final position?

## Give the components a frame and a unit

Choose a coordinate frame with east as positive x and north as positive y. Measure position in meters from a painted origin. A point P = (2, 1) marks a location. A **displacement vector** u = (3, 4) means add three meters east and four north, regardless of where the motion begins. Applying it to P gives P + u = (5, 5).

To recover a displacement from two positions, subtract the start from the destination. Traveling from P to Q = (5, 5) gives Q − P = (3, 4). Move the painted origin ten meters east. The coordinates of both points change, yet their difference remains (3, 4). Displacement is independent of that choice of origin while its components still depend on the orientation and scale of the axes.

In an orthonormal frame, the **Euclidean length** follows from the right triangle formed by horizontal and vertical components. The displacement above has length √(3² + 4²) = 5 meters. That is the straight-line distance between endpoints. A robot that moves three meters east and then four north covers seven meters along its actual path.

## Combine motions only after matching their units

A velocity vector measures displacement per unit time. If the robot moves at (0.3, 0) meters per second relative to the belt and the belt moves at (0, 0.4) relative to the floor, its constant floor velocity is (0.3, 0.4) in the same axes. Over sixty seconds the displacement is 60 times that vector, or (18, 24) meters. The camera sees a speed of 0.5 meters per second and a straight path of thirty meters.

~~~js
function advance(position, velocity, seconds) {
  return position.map((x, i) => x + seconds * velocity[i])
}
~~~

~~~try
// Double the time and halve both velocity components. Which quantity stays fixed? Test a negative velocity as well.
console.log(advance([3, 4], [2, -1], 3))
console.log(advance([3, 4], [1, -0.5], 6))
~~~

The addition assumes the vectors use the same coordinate directions. A reading in centimeters per second needs a scale conversion. A reading where the device’s forward axis points north needs a coordinate conversion. Component-wise arithmetic cannot detect these mismatches for you.

If velocity changes, split the motion into constant-velocity intervals. Accumulate the displacement in each interval. For equal-duration samples, averaging velocity vectors before multiplying by total time gives the same final displacement. Different durations require a time-weighted average.

## Reconstruct a survey path with a pause

Begin at (2, 1) meters. Each row gives the velocity relative to the floor in meters per second. Work out the displacement before adding it to the previous position.

| Interval | Seconds | Velocity | Displacement | New point |
| --- | --- | --- | --- | --- |
| East | 3 | (2, 0) | (6, 0) | (8, 1) |
| Drift | 2 | (−1, 2) | (−2, 4) | (6, 5) |
| Pause | 4 | (0, 0) | (0, 0) | (6, 5) |
| Return south | 1 | (0, −3) | (0, −3) | (6, 2) |

The net displacement is (4, 1), equal to final minus initial position. Over ten seconds the mean velocity is (0.4, 0.1) meters per second. The traveled distance is 6 + √20 + 3 meters. Dividing that distance by ten gives mean speed, which exceeds the length of the mean velocity because several movements partially cancel.

## A robot that returned to the start

A robot travels five meters east, then five west in ten seconds.

1. The displacement vectors add to (0, 0).
2. The average velocity over the trip is the zero vector.
3. The robot’s average speed is therefore zero as well.

### Feedback

1. Opposite equal displacements cancel. The robot ends at the location where it began.
2. Dividing the net displacement by the positive elapsed time gives zero in both components.
3. **First error.** Distance accumulates the length of each leg. Ten meters in ten seconds gives an average speed of one meter per second, despite zero average velocity.

## Aim upstream to hit the target

A platform drifts east at 0.6 meters per second. A robot moves on it at a fixed speed of one meter per second relative to the platform. It must travel eight meters due north relative to the floor with no sideways displacement. Find a constant velocity relative to the platform that achieves this goal and the required time. Explain what changes if the eastward drift rises to 1.2 meters per second.

### Hint

The robot’s horizontal component must cancel the drift. The length of the relative velocity then determines how much of its speed remains available for northward motion.

### Solution

Choose the relative x component −0.6. For a unit-length velocity, the squared y component is 1 − 0.6² = 0.64. Take the positive root 0.8 for northward travel. Adding (−0.6, 0.8) to (0.6, 0) gives floor velocity (0, 0.8). The time is 8/0.8 = 10 seconds.

With drift 1.2, canceling the horizontal component alone would require more than the robot’s entire relative speed. Even pointing directly west leaves eastward motion. No sequence of directions at that speed can eliminate the accumulated drift.
