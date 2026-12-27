# How much of a packet is useful data?

A sensor has 2501 bytes to send. The link accepts frames of at most 1024 bytes. Each frame uses 24 bytes for a header and trailer combined, leaving at most 1000 bytes of payload.

Two full frames carry 2000 bytes of data. The final 501 bytes require a third frame, so there are 72 bytes of overhead. If the last frame may be short, the total is 2573 bytes. If every frame must occupy exactly 1024 bytes, the total is 3072. The difference is 499 bytes of padding.

~~~text
Frame    Payload    Overhead    Padding if fixed
  1        1000        24               0
  2        1000        24               0
  3         501        24             499
~~~

Efficiency can be measured as useful payload divided by transmitted bytes. The short-frame version has a fraction of 2501/2573. The fixed-frame version has a fraction of 2501/3072. Both send the same application data.

When estimating link load, verify whether the packet limit includes its header. Treating 1024 as a limit on the data alone would create a 1048-byte frame that violates the stated rule.

### Predict

The payload is exactly 2001 bytes. With the same 1024-byte frame limit and 24-byte overhead, enter the number of frames and the total bytes with short final frames.

### Hint

Each frame can carry at most 1000 payload bytes. Even a final single byte needs its own overhead.

### Answer

**3, 2073**. Two full frames take 2000 data bytes. The remaining one byte forces a third overhead charge. The total is 2001 + 72.

## Compare a retry with smaller packet overhead

A test sends 2000 data bytes. In one configuration, each packet carries up to 1000 bytes. In another, the payload limit is 500. The header and trailer still occupy 24 bytes and the last frame can be short.

With no loss, two large packets cost 2048 bytes and four small ones cost 2096. If the first packet is lost once in each experiment, the retransmission adds 1024 bytes in the first configuration and 524 in the second. The adjusted totals are 3072 and 2620.

The smaller configuration saves 452 bytes in that particular failure trace. This is a comparison of two specified events, not a general claim about loss. A network that loses packets independently with a fixed probability can behave differently from one that loses individual bits or short bursts.

To compare designs, state what triggers failure and which work has to be repeated. A retry of an entire application message would have a different cost from a retry of just one packet.

### Predict

A 1500-byte message uses 1000-byte payloads with 24 bytes of overhead. Only the final packet is retransmitted once. What is the total number of bytes sent with short final frames?

### Hint

The first packet carries 1000 payload bytes. The final packet carries 500 and is sent twice.

### Answer

**2072**. The first transmission uses 1024 bytes. The final frame costs 524 bytes each time. The total is 1024 + 524 + 524.

## Separate header cost from padding

Write `frameCost(message, limit, overhead)` for a nonnegative byte count, a positive total frame limit and overhead smaller than the limit. Return [frame count, total with a short final frame, total with fixed frames]. A zero-byte message sends no frame.

### Starter

~~~js
function frameCost(message, limit, overhead) {
  const count = Math.ceil(message / limit)
  return [count, message + count * overhead, count * limit]
}
~~~

### Test cases

~~~json
[
  [[2501,1024,24],[3,2573,3072]],
  [[2001,1024,24],[3,2073,3072]],
  [[1000,1024,24],[1,1024,1024]],
  [[0,1024,24],[0,0,0]],
  [[17,10,2],[3,23,30]]
]
~~~

### Hint

Subtract overhead from the full frame limit to obtain the capacity available to the message.

### Solution

~~~js
function frameCost(message, limit, overhead) {
  const capacity = limit - overhead
  const count = Math.ceil(message / capacity)
  return [count, message + count * overhead, count * limit]
}
~~~

The count is the smallest number of frames whose combined payload capacity covers the message. Each frame pays the overhead once. Fixed-size frames additionally pay the unused part of the final payload capacity.

Check the result with an exact multiple and then a message one byte longer. The short-frame result should increase by one plus the overhead. The fixed-frame result should increase by a full frame.
