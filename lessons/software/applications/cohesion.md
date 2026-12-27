# Which planner function needs to know about the clock?

A study planner shows the next scheduled event. One version reads the clock, filters events, formats a label and writes it into the page inside a single function. A test of the selection rule has to control the clock and construct a document.

Separate the selection rule from the two sources of variation. A function can accept events and a time as arguments. It returns a record or an empty result. A second function turns the record into text. A caller obtains the current time and passes the text to a display.

Suppose the events begin at times 4, 11 and 15. At time 6 the next event is the one at 11. The selection rule needs the starts and a reference time. It needs no knowledge of language, color, screen size or where the schedule was loaded.

The advantage is concrete. A test can ask what happens at time 11 and repeat that test on any day. A new display format can reuse the same selection results. Another client can send a reminder instead of displaying text.

**Cohesion** describes how well the responsibilities in one unit fit together. A function devoted to finding the next event has a clear reason to change. A combined clock, selector and renderer can change for several unrelated reasons.

### Predict

The planner considers events beginning at 4, 11 and 15. It includes an event starting exactly now. At time 11, what start time should it select?

### Hint

Use the earliest start at or after the supplied time.

### Answer

**11**. The event starting now still qualifies. The later event at 15 is a valid candidate but loses the earliest-start comparison.

## Give the boundary a precise meaning

The project now has two screens. The first highlights the event currently in progress. The second shows the next event that has yet to begin. At time 6, an event with interval [4, 8) should appear on the first screen. A later event starting at 11 should appear on the second.

A helper called `nextEvent` is too vague if its callers use it for both purposes. Give the two selectors separate contracts. One tests start ≤ now < end. The other tests start ≥ now and selects the smallest such start.

The selectors share the meaning of an interval. They can still differ in the job they perform. A common date library can supply comparison rules without introducing a dependency on either user interface.

For a combined summary, read the clock once and pass the same value to both selectors. Independent reads around an event boundary could make the summary internally inconsistent. A fixed reference time also makes the report reproducible.

### Predict

An event runs from 4 through just before 8. A second begins at 8. At time 8, can the first event be selected as currently active under the half-open rule?

### Hint

The end of an interval is excluded. Test the upper bound at equality.

### Answer

**no**. The first event ends at the boundary. The second event can begin at the same time without overlap.

## Find the next scheduled item independently of the display

Write `nextName(events, now)` for unsorted [name, start] rows. Return the name of the earliest event whose start is at or after now. Resolve equal starts by keeping the first matching row. Return `null` when there is no qualifying event.

### Starter

~~~js
function nextName(events, now) {
  const row = events.find(event => event[1] >= now)
  return row ? row[0] : null
}
~~~

### Test cases

~~~json
[
  [[[["Late",15],["Now",11],["Past",4]],11],"Now"],
  [[[["A",6],["B",6]],4],"A"],
  [[[["A",2]],3],null],
  [[[],0],null],
  [[[["C",12],["A",7],["B",8]],5],"A"]
]
~~~

### Hint

A qualifying row can be followed by an earlier one. Remember the best start found so far.

### Solution

~~~js
function nextName(events, now) {
  let selected = null
  for (const event of events) {
    if (event[1] >= now && (selected === null || event[1] < selected[1])) {
      selected = event
    }
  }
  return selected === null ? null : selected[0]
}
~~~

The retained row is the earliest qualifying event among the rows examined so far. The strict improvement comparison preserves input order for ties. The selector needs one pass and constant extra space.

Give the formatter a separate test for an empty result. The selector should return the same value whether the interface prints a sentence, renders a card or creates a reminder.

## Test a scheduler when two events start together

A timetable has three events. Lab begins at nine, Review at eleven and Seminar at nine. Rows are stored in the order Lab, Review, Seminar. The selection function should return the earliest event beginning at or after the query time.

When two events share an earliest start, the first row wins. A separate display component might later sort the rows alphabetically. If it changes the source array in place, the selection rule could begin producing different answers.

The first two trials change only the order of the tied rows. The next trials advance the query time. Observe when a row order change matters and when the time alone determines the answer.

Keep the selection rule in a pure function. Then the interface can test its own display ordering separately from the choice of which event comes next.

### Inputs

~~~json
[
  ["Lab listed first",[[["Lab",9],["Review",11],["Seminar",9]],9]],
  ["Seminar listed first",[[["Seminar",9],["Review",11],["Lab",9]],9]],
  ["One hour later",[[["Lab",9],["Review",11],["Seminar",9]],10]],
  ["After the last event",[[["Lab",9],["Review",11],["Seminar",9]],12]]
]
~~~

### Predict

How many trials choose an event starting at nine?

### Hint

Both Lab and Seminar begin at nine. Count the runs choosing either.

### Answer

**2**. The two lists at time nine each select one of the tied events. The later searches exclude both.

### Observations

~~~json
[
  ["Lab","The two nine o’clock events tie. Lab comes first."],
  ["Seminar","The first matching row changes while the start time stays nine."],
  ["Review","Both tied events are now too early."],
  [null,"No event begins at or after the query."]
]
~~~

### Transfer

The product owner wants selection to be independent of the display order. Give a deterministic secondary rule and explain how the first two trials would change.

### Worked solution

Choose the earliest start, then break ties by a stable event identifier. If Lab has ID 12 and Seminar ID 22, Lab wins both trials. The comparison must use those IDs from the underlying records, because positions in an alphabetically sorted view can change.
