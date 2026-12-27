# Find the tasks that every critical path shares

A conference team needs to publish its timetable. Prepare the topic list in two days. Then two volunteers work in parallel. One confirms rooms in four days and the other confirms speakers in four days. Publication takes one day after both finish.

~~~text
Task     Days     Prerequisites
List       2      none
Rooms      4      List
Speakers   4      List
Publish    1      Rooms, Speakers
~~~

The finish times are two, six, six and seven. Both branches form critical paths of length seven. Every task has zero slack because delaying any one of them delays publication.

Now ask a different question. Which single task could be shortened by one day to finish the project a day earlier?

Shortening the room confirmation leaves speakers finishing at day six. Shortening the speaker confirmation leaves rooms finishing at day six. Either change alone leaves publication at day seven. Shortening the topic list by a day advances both branches, so publication finishes at day six.

The distinction comes from the maximum at the join. A delay on one critical path is enough to delay the project. An improvement must reach every path currently tied for the maximum.

### Predict

If both confirmations are shortened by one day and every other duration stays fixed, on which day does publication finish?

### Hint

The two branches still run in parallel after the two-day list task.

### Answer

**6**. Both confirmations finish at day five. Publication takes one further day.

## Count longest paths at a join

Add a second way to prepare the room list. One team takes two days to check capacities and another takes two days to check equipment. Both tasks follow the topic list. The room confirmation now takes two more days and waits for both checks.

The capacity and equipment checks both finish at day four. The room task finishes at day six, and its longest prefix can arrive through either check. The speaker branch still finishes at day six.

There are now three longest paths to publication. Two arrive through rooms, while one arrives through speakers. Shortening the final room confirmation improves two paths but leaves the third in place.

For a directed acyclic graph, process tasks in dependency order. At each join, find the largest predecessor finish time. Sum the counts for predecessors attaining that time. A shorter predecessor cannot contribute to a longest path through that join.

### Predict

In this expanded plan, extend the equipment check from two to three days. How many critical paths now reach publication?

### Hint

The room branch through equipment becomes one day longer than the other two branches.

### Answer

**1**. Only the path through equipment, room confirmation and publication reaches eight days.

## Compute project duration and count critical paths

Implement `critical(tasks)` for a nonempty list of [duration, prerequisites] pairs in topological order. Each prerequisite is a distinct earlier index. Durations are positive integers and tasks may run in parallel. The project finishes when all tasks finish. Return [earliest completion time, number of longest dependency paths].

### Starter

~~~js
function critical(tasks) {
  return [tasks.reduce((sum, task) => sum + task[0], 0), 1]
}
~~~

### Test cases

~~~json
[
  [[[[2,[]],[4,[0]],[4,[0]],[1,[1,2]]]],[7,2]],
  [[[[2,[]],[2,[0]],[2,[0]],[2,[1,2]],[4,[0]],[1,[3,4]]]],[7,3]],
  [[[[2,[]],[2,[0]],[3,[0]],[2,[1,2]],[4,[0]],[1,[3,4]]]],[8,1]],
  [[[[3,[]],[3,[]],[2,[]]]],[3,2]],
  [[[[5,[]]]],[5,1]],
  [[[[1,[]],[3,[0]],[2,[0]],[2,[1,2]]]],[6,1]]
]
~~~

### Hint

A task with no prerequisites has one path. At a join, count only the predecessors with the largest finish time. Apply the same rule to the final project completion.

### Solution

~~~js
function critical(tasks) {
  const finishes = []
  const paths = []
  let end = 0
  let count = 0
  for (const [duration, prerequisites] of tasks) {
    let start = 0
    let ways = 1
    for (const p of prerequisites) {
      if (finishes[p] > start) {
        start = finishes[p]
        ways = paths[p]
      } else if (finishes[p] === start) {
        ways += paths[p]
      }
    }
    const finish = start + duration
    finishes.push(finish)
    paths.push(ways)
    if (finish > end) {
      end = finish
      count = ways
    } else if (finish === end) {
      count += ways
    }
  }
  return [end, count]
}
~~~

Every dependency path reaching a task through a predecessor has that predecessor’s finish time plus the task duration. Keeping only the largest prefix and its multiplicity is therefore sufficient. The positive durations ensure that a task with a successor cannot be a final longest-path endpoint.

The traversal takes time proportional to the number of tasks and dependencies combined. Use small graphs so the path counts fit exactly in JavaScript numbers. Test a one-day improvement by editing a duration and running the function again.

## Track how ties multiply across successive project stages

A publishing team starts with two days of preparation. Two independent three-day tasks follow. Both must finish before either of two review tasks can begin. Publication needs one day after both reviews.

The first review always takes two days. Change the duration of the second review. Both reviews inherit two equally long paths through the earlier three-day tasks. The longer review determines the earliest time publication can start.

When the reviews finish together, either earlier branch can lead into either review on a critical path. Each path is a sequence of dependencies. The project still has to complete every task, including those outside a longest path.

Read the output as elapsed time and the number of longest paths. A change can alter one quantity while leaving the other fixed.

### Inputs

~~~json
[
  ["Second review takes one day",[[[2,[]],[3,[0]],[3,[0]],[2,[1,2]],[1,[1,2]],[1,[3,4]]]]],
  ["Both reviews take two days",[[[2,[]],[3,[0]],[3,[0]],[2,[1,2]],[2,[1,2]],[1,[3,4]]]]],
  ["Second review takes three days",[[[2,[]],[3,[0]],[3,[0]],[2,[1,2]],[3,[1,2]],[1,[3,4]]]]],
  ["Second review takes four days",[[[2,[]],[3,[0]],[3,[0]],[2,[1,2]],[4,[1,2]],[1,[3,4]]]]]
]
~~~

### Predict

In the tied trial, how many critical paths contain task one and task four together?

### Hint

Choose one branch at each stage. Fixing both intermediate tasks leaves just the preparation and publication endpoints.

### Answer

**1**. The path is 0 → 1 → 4 → 5. The other three paths use task two, task three or both.

### Observations

~~~json
[
  [[8,2],"The first review finishes at day seven. Either earlier branch can lead into it."],
  [[8,4],"Two earlier branches and two equally long reviews give four critical paths. The finish date stays at day eight."],
  [[9,2],"The second review is now the only critical review. It inherits two longest paths."],
  [[10,2],"The slower review delays publication by another day. The two critical paths stay the same."]
]
~~~

### Transfer

Return to the tied trial. A new approval task takes seven days from the start and must also finish before publication. It has no other dependencies. Give the new duration and path count. How do they change if approval takes eight days?

### Worked solution

At seven days the approval finishes alongside both reviews. It adds one path of length eight through publication, so the project takes eight days with five critical paths. At eight days the approval alone determines the start of publication. The project takes nine days and has one critical path. The four review paths are still present but are shorter.
