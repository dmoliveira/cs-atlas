# Can another frame make a page trace worse?

An operating system simulator replays a sequence of page requests. The test asks what happens if the machine receives one more frame. A larger cache sounds like a safe improvement. The behavior depends on the replacement rule.

Use first-in, first-out replacement, known as FIFO. An arriving page goes to the back of a queue. When memory is full, evict the page at the front. A hit keeps the queue exactly as it was.

Trace the following request sequence with three frames and then with four. In each row, the digits show resident pages in order from oldest to newest. A star indicates a miss.

~~~text
Request     Three frames       Four frames
   1              1*                1*
   2             12*               12*
   3            123*              123*
   4            234*             1234*
   1            341*             1234
   2            412*             1234
   5            125*             2345*
   1            125              3451*
   2            125              4512*
   3            253*             5123*
   4            534*             1234*
   5            534              2345*
~~~

Three frames incur nine misses. Four incur ten. This is an instance of **Belady’s anomaly**, where increasing the capacity increases the number of misses for the same requests.

Notice how the first six requests change the age of pages 1 and 2 differently in the two queues. With four frames both are hits and retain their old positions. With three frames they have to be loaded again, so they are recent when page 5 appears.

### Predict

After the seventh request, how many of the next two requests hit with three frames and with four frames? Enter the two counts.

### Hint

The next requests are 1 and 2. Use the resident queue immediately after loading 5 in each trace.

### Answer

**2, 0**. Three frames hold 1, 2 and 5, so both hit. Four frames hold 2, 3, 4 and 5. Reading 1 evicts 2, forcing another miss on the next request.

## Compare with a policy that preserves inclusion

Least recently used replacement, or LRU, orders pages by the time of their latest use. A hit moves the requested page to the most recent end. After a request, the cache contains the most recent distinct pages up to its capacity.

Consider a list of all distinct pages ordered from most recently used to least. A cache of size three holds the first three entries of this list. A cache of size four holds the first four. A hit in the smaller cache must be a hit in the larger one.

This **inclusion property** explains why the anomaly cannot occur for exact LRU. Every page resident in the smaller cache is resident in the larger one at the same instant. As a result, every miss in the larger cache must also occur in the smaller cache.

The property says nothing about the implementation cost. Maintaining exact recency can require an update on each hit. The simulator should report the number of misses and the overhead used to estimate a policy’s total cost.

### Predict

For the request sequence 1, 2, 3, 1, 4, which page does exact LRU evict when there are three frames?

### Hint

The second use of page 1 makes it the most recent. Compare the last access times of the other two pages.

### Answer

**2**. The order from oldest to newest just before the request for 4 is 2, 3, 1. The oldest is page 2.

## Replay FIFO and count misses

Write `fifoMisses(requests, capacity)` for positive integer capacity and a sequence of page labels. Start with no pages resident. Count misses using FIFO. The starter currently changes the order of a page on every hit.

### Starter

~~~js
function fifoMisses(requests, capacity) {
  const queue = []
  let misses = 0
  for (const page of requests) {
    const pos = queue.indexOf(page)
    if (pos >= 0) queue.splice(pos, 1)
    else misses++
    if (queue.length === capacity) queue.shift()
    queue.push(page)
  }
  return misses
}
~~~

### Test cases

~~~json
[
  [[[],2],0],
  [[[1,2,1,3,1],2],4],
  [[[1,2,3,4,1,2,5,1,2,3,4,5],3],9],
  [[[1,2,3,4,1,2,5,1,2,3,4,5],4],10],
  [[[1,1,1],1],1]
]
~~~

### Hint

A hit leaves the queue untouched. Only a miss can trigger an insertion or eviction.

### Solution

~~~js
function fifoMisses(requests, capacity) {
  const queue = []
  let misses = 0
  for (const page of requests) {
    if (queue.includes(page)) continue
    misses++
    if (queue.length === capacity) queue.shift()
    queue.push(page)
  }
  return misses
}
~~~

The array makes the replacement order visible. Membership and removing the first element may require scanning or shifting the whole queue. A set paired with a circular queue can reduce that cost in a larger simulator.

The first two tests establish the cold start and a hit that would affect LRU. The anomaly pair checks the stated policy in a way that a simple sequential scan cannot.

## See when an extra frame makes no difference

A process accesses pages 2, 3, 2, 1, 4, 2 and 3. A FIFO cache evicts the resident page that entered earliest. A hit does not refresh that page’s position.

The trace contains just four distinct pages, but the repeated accesses can cause extra misses when capacity is smaller. Start with no resident pages in each trial.

At capacity two, the second access to page two is a hit. Page one then evicts two because it was the first page loaded. At capacity three the same eviction is delayed until page four arrives.

Compare the two runs carefully. Delaying the first eviction can still leave the same number of misses by the end of the trace. Measure the full workload before attributing a benefit to a larger cache.

### Inputs

~~~json
[
  ["One frame",[[2,3,2,1,4,2,3],1]],
  ["Two frames",[[2,3,2,1,4,2,3],2]],
  ["Three frames",[[2,3,2,1,4,2,3],3]],
  ["Four frames",[[2,3,2,1,4,2,3],4]]
]
~~~

### Predict

How many misses are saved by increasing capacity from two to three for this trace?

### Hint

Compare the two middle rows. A delayed eviction helps only if it creates an additional hit.

### Answer

**0**. Both capacities produce six misses. The third frame delays an eviction without creating a new hit in this sequence.

### Observations

~~~json
[
  [7,"Consecutive requests always differ. Each one replaces the resident page."],
  [6,"Only the second access to page two hits."],
  [6,"The initial hit survives. The fourth distinct page evicts two before its next use."],
  [4,"Once all four distinct pages have arrived, no further eviction is necessary."]
]
~~~

### Transfer

With two frames, replace FIFO by least recently used replacement. Trace the same sequence and compare the miss counts.

### Worked solution

The first two requests miss and the third hits page two. Page one then evicts three, the least recently used page. Page four evicts two. The final two requests miss again. The total is still six. The policies made different eviction decisions even though the final miss counts agree.
