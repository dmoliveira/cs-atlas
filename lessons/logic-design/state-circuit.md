# Can a button held for five ticks produce exactly one event?

A scoreboard adds a point when a judge presses a button. A press usually lasts many clock periods. Wiring the sampled level directly into the counter’s enable input awards several points for one press. Assume a clean button signal already synchronized to our clock. What is the smallest amount of history the scoring circuit needs to remember?

## Distinguish histories that require different actions

Imagine the current sample is 1. If the preceding sample was 0, a new press has arrived and we should award a point. If the preceding sample was 1, the press is continuing and we should stay quiet. The same current input requires different actions. A circuit whose output depends only on the current input cannot implement the rule.

Define two states. **Released** means the previous sample was zero. **Held** means it was one. Longer histories ending with the same sample have the same effect on this decision, so these two states suffice. Encode Released as Q = 0 and Held as Q = 1. One register bit now captures all the history we need.

For each edge, compute a point pulse from the state before the edge and the current sample B. The receiving counter samples the pulse at that edge. At the same edge the controller remembers the new sample.

~~~text
point = B AND (NOT Q)
next Q = B
~~~

Resetting to Released means a high first sample awards a point. If the rules require observing a release after power-up, initialize to Held instead. Initial state is a design decision with a visible effect.

## Check every transition and its timing

A **transition table** gives an answer for every combination of state and input. Fill it from the story before simplifying its equations. Each state offers two possible inputs here, giving four rows.

~~~text
Old state    B    Point    New state
Released     0      0      Released
Released     1      1      Held
Held         0      0      Released
Held         1      0      Held
~~~

The output here depends on both state and current input, a Mealy-style description. A Moore-style description derives output only from the state. For example, you could add a JustPressed state whose output is high for one interval after detection. A receiving register would see that signal at the following edge. Agree on which edge is meant to record the event before comparing two designs.

A clean input is an important assumption. A physical switch can alternate rapidly between zero and one as its contacts settle. The sequence 1, 0, 1 describes two events to this controller. A later embedded systems lesson builds a filter for that separate problem.

## Keep the score for a long press

Start in Released with a score of 8. The judge holds the button through three sampled highs, releases it and presses once more. Read the old state first in every row.

| Edge | Input | Old state | Point | New score |
| --- | --- | --- | --- | --- |
| 1 | 0 | Released | 0 | 8 |
| 2 | 1 | Released | 1 | 9 |
| 3 | 1 | Held | 0 | 9 |
| 4 | 1 | Held | 0 | 9 |
| 5 | 0 | Held | 0 | 9 |
| 6 | 1 | Released | 1 | 10 |

The two increments coincide with the two transitions from a sampled zero to a sampled one. A useful independent check is to circle each uninterrupted run of ones. With the chosen reset value, each such run should contribute exactly one point regardless of its length.

## A simulator that always stays quiet

The original equations are translated into three statements evaluated one at a time. Trace a first high sample with Q initially zero.

1. Replace Q with B before computing the point for this edge.
2. Compute point as B AND (NOT Q).
3. Since B and Q agree now, the point is zero.

### Feedback

1. **First error.** The output needs the state from before the edge. Compute the pulse into a temporary variable before replacing Q, or pass the old state into a function returning both results.
2. The expression matches the design only when Q still means the previous sample. That information was lost in step one.
3. The arithmetic correctly diagnoses the broken simulation. Using the original Q = 0 gives 1 AND 1, so this press should score.

## Detect overlapping signals

A serial receiver should emit one pulse whenever the last three sampled bits are 101. Overlapping matches count. Design a controller starting with no known prefix, give both transitions out of every state, and trace 10101. Explain why going back to the initial state after every match would miss a pulse.

### Hint

Keep the longest suffix of what you have seen that could begin the next 101. The useful unfinished prefixes have lengths zero, one and two.

### Solution

Use states Empty, One and Ten. From Empty, zero stays Empty and one moves to One. From One, zero moves to Ten and one stays One because the newest one could start a match. From Ten, zero returns to Empty. A one completes 101, emits the only pulse-producing transition and leaves the machine in One.

After the five inputs, the states are One, Ten, One, Ten, One. Pulses occur on edges three and five. The one ending the first match also begins the second. Returning to Empty after edge three would discard that useful suffix and lose the second pulse.
