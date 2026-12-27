# How many packets keep a fast link busy?

A sender has a four-packet window. Each packet takes two milliseconds to transmit. An acknowledgment returns ten milliseconds after the sender starts a packet. Assume reliable delivery and no other traffic.

The sender starts packets at times 0, 2, 4 and 6. The fourth finishes transmitting at time eight. The window is full. Until the first acknowledgment arrives at time ten, the sender cannot begin another packet.

~~~text
Packet    Start    Finish sending    Credit returns
   1        0             2                 10
   2        2             4                 12
   3        4             6                 14
   4        6             8                 16
   5       10            12                 20
~~~

The link is busy for eight out of the first ten milliseconds. The two unused milliseconds come from the window limit. Five outstanding packets would be enough to occupy all ten milliseconds with transmissions. The first acknowledgment would arrive exactly when the next start needed a slot.

This calculation uses time from the beginning of transmission to credit return. If a measured round trip begins at the last transmitted bit, include the serialization time as well when estimating the number of required slots.

### Predict

Under the four-packet policy, at what time can packet six start?

### Hint

The sixth packet needs both a free sender and a returned slot. Use the acknowledgment for packet two.

### Answer

**12**. Packet five finishes sending at twelve and the second slot also becomes available at twelve. The two conditions coincide.

## Determine the limiting rate

Each packet occupies the transmitter for two milliseconds, so the link can serialize 500 packets per second. The window allows four packets per ten milliseconds, or 400 packets per second. The smaller bound determines the steady rate in this ideal model.

Increase the window to six. Its bound becomes 600 packets per second, while the transmitter still handles only 500. The extra slot can absorb a small variation in return times, but it cannot raise the ideal service rate.

This is an example of a **bandwidth-delay product**. Multiply the service rate by the time a credit remains occupied to obtain the amount of outstanding work required to keep transmitting. The units cancel to packets. Round up when the window is restricted to whole packets.

A window can be large enough for continuous transmission yet leave users waiting for the first result. The first packet still experiences the one-way delay. Throughput and individual response time remain separate measurements.

### Predict

A new link needs three milliseconds per packet and returns credit after fourteen milliseconds from the start. What is the smallest whole-packet window that avoids idle time in this model?

### Hint

Four transmissions occupy twelve milliseconds. Check whether a fifth is needed to cover the entire credit interval.

### Answer

**5**. Four slots would leave a two-millisecond gap. Five transmissions occupy fifteen milliseconds, giving the first acknowledgment time to return.

## Compute the next permitted transmission times

Implement `startTimes(count, window, send, credit)`. All timing inputs are in milliseconds. The window is a positive integer. Each packet occupies the sender for send milliseconds and returns its credit at its start time plus credit. Return the earliest start time for every packet, beginning at zero.

### Starter

~~~js
function startTimes(count, window, send, credit) {
  return Array.from({ length: count }, (_, i) => i * send)
}
~~~

### Test cases

~~~json
[
  [[6,4,2,10],[0,2,4,6,10,12]],
  [[5,1,2,7],[0,7,14,21,28]],
  [[5,2,3,4],[0,3,6,9,12]],
  [[6,3,2,7],[0,2,4,7,9,11]],
  [[0,1,4,9],[]]
]
~~~

### Hint

For packet index i, consider the end of the previous transmission and, when applicable, the credit returned by packet i − window.

### Solution

~~~js
function startTimes(count, window, send, credit) {
  const starts = []
  for (let i = 0; i < count; i++) {
    const ready = i === 0 ? 0 : starts[i - 1] + send
    const slot = i < window ? 0 : starts[i - window] + credit
    starts.push(Math.max(ready, slot))
  }
  return starts
}
~~~

A constant credit delay preserves the order of returned slots. The oldest outstanding transmission is the one limiting the next start when the window is full. Taking the later readiness time respects both constraints.

Run tests on opposite sides of the bandwidth-delay boundary. A sender that checks only the previous transmission will look correct when the window is already large enough.

## Choose a window that keeps the sender occupied

A sender has eight packets ready. Each packet takes three milliseconds to transmit. Its credit returns ten milliseconds after the start of transmission.

With one available credit the sender must wait until time ten before starting packet two. With several credits it can send successive packets while the earlier ones are in flight.

The number of credits required for uninterrupted sending is the smallest whole number w for which 3w is at least ten. The first credit must return by the time the sender is ready to start packet w + 1.

Compare the start times at four window sizes. A gap of three indicates uninterrupted transmission. Any larger gap measures a stall caused by waiting for credit.

### Inputs

~~~json
[
  ["One credit",[8,1,3,10]],
  ["Two credits",[8,2,3,10]],
  ["Three credits",[8,3,3,10]],
  ["Four credits",[8,4,3,10]]
]
~~~

### Predict

How many idle milliseconds occur between the first start and the last start with a window of three?

### Hint

Seven uninterrupted gaps would take 7 × 3 milliseconds. Compare that with the actual last start.

### Answer

**2**. The last start is at 23 instead of 21. The waits from nine to ten and nineteen to twenty account for the two missing milliseconds.

### Observations

~~~json
[
  [[0,10,20,30,40,50,60,70],"Every packet waits for the preceding credit to return."],
  [[0,3,10,13,20,23,30,33],"Two starts occur in each ten-millisecond cycle."],
  [[0,3,6,10,13,16,20,23],"The sender loses one millisecond at each window boundary."],
  [[0,3,6,9,12,15,18,21],"The first credit returns before the fifth packet needs it."]
]
~~~

### Transfer

The credit time drops from ten to nine milliseconds. Find the smallest window that allows uninterrupted sending. What happens at the exact moment when the sender needs the first credit again?

### Worked solution

Three credits now suffice because 3 × 3 equals nine. The first credit returns exactly when packet four is ready to begin. No idle gap is required. A strict comparison that demanded an earlier return would incorrectly add a delay.
