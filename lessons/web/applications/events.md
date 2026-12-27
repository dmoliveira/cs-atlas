# What happens when a filtered task is completed?

A planner stores three tasks with IDs 7, 9 and 11. The middle task is complete. The pending filter shows the first and third tasks. A student clicks the second visible row. Which task should change?

The second visible row corresponds to ID 11. A handler that treats visible position one as an index into the full array would toggle ID 9. This could reopen the task that was already finished and leave the intended task untouched.

Model the update as a transformation of state. The input is the current collection plus an event naming a task ID. The output is the collection with exactly that record changed. The visible list is derived from the output and the current filter.

~~~text
ID     Before      After      Visible after
 7     pending     pending         yes
 9     done        done            no
11     pending     done            no
~~~

After the click the view contains just ID 7. If the planner maintains a separate count, it also needs to change the number of pending tasks from two to one. Deriving the count directly from the filtered list prevents the two displays from drifting apart.

Use an ID stored with the record. A numeric ID read from a browser data attribute arrives as text, so establish one representation before comparing. A strict comparison between the number 11 and the string `"11"` would fail.

### Predict

The full list contains IDs 1, 2, 3 and 4. IDs 1 and 3 are already complete. The pending filter shows IDs 2 and 4. A click completes the second visible item. Enter the ID that changed and the new pending count.

### Hint

Map the visible position back to its stable ID before updating the full list.

### Answer

**4, 1**. The click targets ID 4. The completed tasks are now 1, 3 and 4, leaving only ID 2 pending.

## Decide whether a repeated event should undo the action

A double click can produce two click events. If the handler toggles a Boolean, two events restore the original value. A button labeled “Mark done” promises a different operation. It should set the value to true, even if the task is already marked done.

An operation is **idempotent** when applying it repeatedly has the same effect on the relevant state as applying it once. Setting a flag to true is idempotent. Toggling a flag is not. This distinction matters if a retry or a duplicate listener can repeat an event.

For example, let a pending task have state false. A toggle produces true and a second toggle produces false. A pair of explicit completion commands produces true and then true again. The latter result fits a button dedicated to completion.

The distinction is about the action being modeled. A checkbox whose displayed value is selected by the user can send the desired value. A keyboard shortcut advertised as a toggle may intentionally alternate. Choose the event payload to express the actual intention.

If every handler also sends an analytics event or adds to a counter, the larger operation can still have duplicate effects. Decide which side effects need their own guard.

### Predict

An initially pending task receives three identical “set done to true” events. How many times does its Boolean state actually change?

### Hint

Compare the state immediately before and after each event.

### Answer

**1**. The first event changes false to true. The other two leave true in place. Counting three event deliveries would overstate the number of completed transitions.

## Apply events by stable identity

Write `applyTasks(tasks, events)`. The first array contains [ID, done] pairs with unique integer IDs. Each event is [ID, desired Boolean state]. Ignore unknown IDs. Return the pending IDs in original task order after processing the events.

### Starter

~~~js
function applyTasks(tasks, events) {
  const state = new Map(tasks)
  for (const [id, done] of events) {
    if (state.has(id)) state.set(id, !state.get(id))
  }
  return tasks.filter(([id]) => !state.get(id)).map(([id]) => id)
}
~~~

### Test cases

~~~json
[
  [[[[7,false],[9,true],[11,false]],[[11,true]]],[7]],
  [[[[1,false]],[[1,true],[1,true]]],[]],
  [[[[4,true],[2,false]],[[4,false],[7,false]]],[4,2]],
  [[[],[[1,true]]],[]],
  [[[[1,true],[2,true]],[]],[]]
]
~~~

### Hint

The event already supplies the desired state. Use it directly instead of calculating the opposite of the old value.

### Solution

~~~js
function applyTasks(tasks, events) {
  const state = new Map(tasks)
  for (const [id, done] of events) {
    if (state.has(id)) state.set(id, done)
  }
  return tasks.filter(([id]) => !state.get(id)).map(([id]) => id)
}
~~~

The map gives a single source of truth for the flags. Updating an existing key keeps its identity. The final pass walks the original task order and selects only unfinished records.

Try the duplicate completion test first. A single event starting from false cannot distinguish a toggle from an explicit completion. A duplicate exposes the difference immediately.
