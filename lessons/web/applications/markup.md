# Give two identical task titles distinct controls

The study planner lists two tasks called “Read chapter”. One belongs to calculus and one to programming. A student using a screen reader opens a list of buttons and hears “Done, Done”. A keyboard user can reach both buttons, but their purpose is ambiguous away from the surrounding text.

Design the document from the actions a visitor can take. A heading identifies the planner. A list gives the set of tasks. Each item has a label containing the subject and task title, and a button that can mark that particular task complete.

~~~html
<ul>
  <li>
    <span id="task-7">Calculus, read chapter</span>
    <button type="button" aria-labelledby="done-7 task-7">
      <span id="done-7">Mark done</span>
    </button>
  </li>
</ul>
~~~

The button has a native role. Its accessible name is assembled from the elements referenced by `aria-labelledby`, in the listed order. The resulting name is “Mark done Calculus, read chapter”. It includes the visible words and the distinguishing context.

A second row needs different identifiers, even if its text is almost identical. Reusing an ID can cause the association to resolve to the wrong element. Generate identifiers from a stable task ID. The position of a row can change when the list is filtered or sorted.

The `type="button"` attribute matters if this list is inside a form. An ordinary button without a type can submit that form. Here marking a task complete should not submit the draft for a new task.

### Predict

Three task rows each have a native completion button and a link to their reading. A fourth row contains only a reading link. How many keyboard stops do those rows contribute if every control is visible and enabled and there are no other interactive elements?

### Hint

Count one focus stop for each button and each link. The list items themselves do not need focus.

### Answer

**7**. Three rows contribute two controls each and the final row contributes one. The heading, text and list structure add no stops.

## Preserve relationships when a task moves

A planner with ten rows filters down to just the unfinished ones. The fifth row becomes the first visible row. If the program uses a row number as its identity, an action recorded for “row five” could refer to the wrong task after filtering.

An identifier should travel with the record. The visible order and the accessible label are derived from the current task data. The identity can remain stable even when the title changes.

Suppose a student edits a title from “Read chapter” to “Read chapter 4”. If the label uses a reference to that text, the new name can be derived from the updated document. A separately copied label would need another update. Test by editing the title and checking the resulting button name.

A filter may remove the focused row when a student completes a task. Decide where focus goes after the change. A reasonable policy is to choose the next pending task, then the previous one if there is no next item. If the list is empty, move to the task-entry field or the filter control and announce the new count.

A native button supports activation with a keyboard. A generic element with a click listener would require keyboard behavior and a role to be added deliberately. Start with the semantic control when it already provides the interaction.

### Predict

Two rows have distinct IDs but identical title text. If both buttons use only the visible words “Mark done” for their accessible names, do the IDs alone distinguish them in a list of announced names?

### Hint

An identifier connects elements. It is not automatically spoken as part of a control’s name.

### Answer

**no**. Both names remain “Mark done”. The label needs task-specific context that distinguishes the two actions when presented together.

## Build the accessible names from a task model

Implement `names(tasks)` for rows [subject, title, done]. Return an array of full labels for incomplete tasks in input order. Each label should have the form `Mark done Algebra, Read chapter`. The subject and title are nonempty strings. Treat the supplied text as plain text.

This exercise models the labels before creating the DOM. In the real planner use text nodes or `textContent` for user-provided titles.

### Starter

~~~js
function names(tasks) {
  return tasks.filter(task => !task[2]).map(task => "Mark done " + task[1])
}
~~~

### Test cases

~~~json
[
  [[[["Algebra","Read",false],["Logic","Read",false]]],["Mark done Algebra, Read","Mark done Logic, Read"]],
  [[[["Math","Done",true]]],[]],
  [[[["Art","<Sketch>",false]]],["Mark done Art, <Sketch>"]],
  [[[]],[]],
  [[[["CS","Trace",true],["CS","Test",false]]],["Mark done CS, Test"]]
]
~~~

### Hint

Include the subject in the label, preserving the visible action text and the exact title.

### Solution

~~~js
function names(tasks) {
  return tasks
    .filter(([, , done]) => !done)
    .map(([subject, title]) => "Mark done " + subject + ", " + title)
}
~~~

Filtering keeps only the tasks that still need the action. Mapping produces the name in the same order as the visible list. The fourth input checks the empty state. The angle-bracket example is useful when turning these labels into actual DOM text.

Open a browser’s accessibility inspector on the finished planner. Check that the computed names match the expected strings. Verifying the data alone cannot establish that the DOM references are wired correctly.
