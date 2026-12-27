# Which page belongs on each stack?

Model the current page separately from two stacks. The top of Back is the page that would appear after one Back action. The top of Forward is the page that would appear after one Forward action. In the following trace, the top is at the right end of each list.

~~~text
Action       Back           Current    Forward
Start        []             Home       []
Visit A      [Home]         A          []
Visit B      [Home,A]       B          []
Visit C      [Home,A,B]     C          []
Back         [Home,A]       B          [C]
Back         [Home]         A          [C,B]
Forward      [Home,A]       B          [C]
~~~

Before removing the top of Back, push the current page onto Forward. This retains the destination needed to undo the move. Forward reverses the roles of the two stacks.

The trace also explains why the order of the Forward stack looks backward. After two Back actions, the most recently left page is B. It should be the first page available to move forward to. C comes later.

An invalid Back action should do nothing. Check the source stack for emptiness before storing the current page in the other stack. Otherwise repeated attempts at the beginning of history could invent destinations that never existed.

### Predict

From the last row, perform Back, Back, Back and then Forward. Enter the final sizes of Back and Forward in that order.

### Hint

Only two of the three Back requests can succeed. The third must leave all state unchanged.

### Answer

**1, 2**. Two successful Back actions produce [] and [C, B, A] with Home current. Forward then restores A and moves Home to Back.

## Prove that two moves can cancel each other

Suppose Back has a top entry x and the current page is y. A Back action pops x and pushes y onto Forward. It leaves x as the current page. A subsequent Forward moves y back into the current slot and restores x at the top of Back. Both stacks are exactly as they were.

This inverse property is a stronger test than checking only the page displayed. A faulty implementation might display y at the end and still corrupt a stack. A third action could then expose the error.

Two conditions matter. The first move has to succeed. If Back was empty while Forward contained another page, the initial Back would do nothing and the later Forward would still move. Also, there must be no intervening new visit. A visit creates a new branch and removes the old forward possibilities.

Consider Home → A → B → C, then Back to B and visit D. The active path is now Home → A → B → D. Forward from D cannot reach C. A browser that retained the old Forward stack could jump across the abandoned branch.

A useful test records the entire state before and after a pair of moves. Run it on a stack with several entries, one entry and zero entries. The zero case forces you to state the precondition.

### Predict

Can a Back followed by Forward change the current page if the first action is unavailable?

### Hint

Construct a history where the current page is the first page and a later page is waiting on Forward.

### Answer

**yes**. Visit A from Home and then return to Home. Back is now unavailable. Forward takes the user to A. The inverse argument applies only after a successful move.

## Return both stacks and the current page

Write `navigate(actions)` for a history starting at Home. The strings `"back"` and `"forward"` request navigation. Any other name is a new visit. Ignore unavailable moves. Return [back stack, current page, forward stack], with each stack’s top at the right.

### Starter

~~~js
function navigate(actions) {
  const back = [], forward = []
  let current = "Home"
  for (const a of actions) {
    if (a === "back") {
      if (back.length) current = back.pop()
    } else if (a === "forward") {
      if (forward.length) current = forward.pop()
    } else {
      back.push(current)
      current = a
    }
  }
  return [back, current, forward]
}
~~~

### Test cases

~~~json
[
  [[[]],[[],"Home",[]]],
  [[["A","B","back"]],[["Home"],"A",["B"]]],
  [[["A","B","back","forward"]],[["Home","A"],"B",[]]],
  [[["A","B","back","C","forward"]],[["Home","A"],"C",[]]],
  [[["A","back","back"]],[[],"Home",["A"]]]
]
~~~

### Hint

On a successful move, save the current page to the destination stack before popping the source. A new visit empties Forward.

### Solution

~~~js
function navigate(actions) {
  const back = [], forward = []
  let current = "Home"
  for (const a of actions) {
    if (a === "back") {
      if (!back.length) continue
      forward.push(current)
      current = back.pop()
    } else if (a === "forward") {
      if (!forward.length) continue
      back.push(current)
      current = forward.pop()
    } else {
      back.push(current)
      current = a
      forward.length = 0
    }
  }
  return [back, current, forward]
}
~~~

A successful move preserves the number of stored visits. A fresh visit adds an entry and can discard old forward visits. Each entry is pushed and removed a bounded number of times per action, and each discarded entry was previously created. A whole history of n actions therefore requires linear total stack work.

Compare the active path from the array version by joining Back, the current page and a reversed copy of Forward. The resulting array should match the previous lesson’s unbounded history.
