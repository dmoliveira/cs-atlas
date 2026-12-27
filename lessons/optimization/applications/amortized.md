# Run a waiting list using two stacks

A conference app records questions in arrival order. It needs to return the oldest pending question first. Suppose the available data structure is a stack, which returns the most recently inserted item first.

Use two stacks named incoming and outgoing. Add each question to incoming. To serve the next question, pop outgoing. If outgoing is empty, first move every question from incoming to outgoing, reversing their order.

~~~text
Action          Incoming    Outgoing    Served
Add A             A           empty
Add B             A, B        empty
Add C             A, B, C     empty
Serve             empty       C, B         A
Add D             D           C, B
Serve             D           C            B
Serve             D           empty        C
Serve             empty       empty        D
~~~

The rightmost entry is the top of each stack. During the first serve, three moves make A accessible. The new question D subsequently waits in incoming while B and C remain ready to serve.

Charge one unit for each stack push and pop. In this trace four arrivals cost four pushes. Four transfers cost eight stack actions. Four services cost four more pops. The total is sixteen for eight queue operations, an average of two.

The first service alone costs seven units. A long wait for one request can coexist with a small average cost across many requests.

### Predict

After six consecutive arrivals into an empty queue, how many stack actions does the first service take?

### Hint

Every transfer takes one pop and one push. Serving the oldest item takes one further pop.

### Answer

**13**. Six transfers cost twelve units. The final pop costs one.

## Pay for later work when a question arrives

Charge each arrival three units. Spend one on the actual push and reserve two to move that item later. Charge each successful service one unit for its final pop.

The reserve has a precise value. It is twice the number of items still in incoming. Before a transfer of k items the reserve is 2k. Moving them costs 2k, reducing the reserve to zero.

In potential-method terms, let the potential be that reserve. The amortized cost of an operation is the actual cost plus the change in potential. An arrival costs one and adds two, giving three. A service with k transfers costs 2k + 1 and reduces the potential by 2k, giving one.

Starting empty, the potential is never negative. Summing the amortized costs therefore bounds the total actual work from above, including traces that end with pending items.

### Predict

A trace has five arrivals and two successful services. The first service comes after all five arrivals. How many stack actions were actually performed?

### Hint

All five items move on the first service. The second service needs only a pop.

### Answer

**17**. Five pushes, ten transfer actions and two final pops give seventeen. The incoming stack is empty, so no reserve remains.

## Measure worst and total work on a queue trace

Implement `costs(actions)` for a string of `"A"` arrivals and `"S"` service requests. Count only stack pushes and pops. An empty service costs zero. Return [total stack actions, largest single operation cost, pending items] starting from empty. An empty trace has peak cost zero.

### Starter

~~~js
function costs(actions) {
  return [actions.length, 1, 0]
}
~~~

### Test cases

~~~json
[
  [["AAASASSS"],[16,7,0]],
  [["AAAAASS"],[17,11,3]],
  [["ASASAS"],[12,3,0]],
  [["SS"],[0,0,0]],
  [["AASA"],[8,5,2]],
  [[""],[0,0,0]]
]
~~~

### Hint

You need only the two stack lengths. When outgoing is empty, moving k items costs 2k. A successful service always costs an additional pop.

### Solution

~~~js
function costs(actions) {
  let incoming = 0
  let outgoing = 0
  let total = 0
  let peak = 0
  for (const action of actions) {
    let work = 0
    if (action === "A") {
      incoming++
      work = 1
    } else {
      if (outgoing === 0) {
        outgoing = incoming
        incoming = 0
        work = 2 * outgoing
      }
      if (outgoing > 0) {
        outgoing--
        work++
      }
    }
    total += work
    peak = Math.max(peak, work)
  }
  return [total, peak, incoming + outgoing]
}
~~~

The model batches a transfer into a single arithmetic calculation because it needs only the count of stack actions. An actual queue must move the individual items. Try two schedules with the same number of arrivals and services. Interleaving requests changes the peak even when the total stays fixed.

For an interactive conference app, record both measures. Total work estimates resource use, while the largest single operation can help explain a visible pause.
