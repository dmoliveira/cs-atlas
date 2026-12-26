# Can a student fix one field without filling out the whole form again?

A project proposal asks for a title, a start date and a presentation date. A student writes a careful title, chooses a presentation date one day too early and submits. The page reloads with three empty boxes and the words “Invalid input”. What information would help the student find the mistake, repair it and know when the proposal was actually saved?

## Give every field a name that stays visible

A form is a conversation about data. A visible label identifies the question. A hint explains a constraint before the student needs it. An error identifies the specific constraint that failed and how to fix it. A confirmation tells the student what happened to the submitted work. These four jobs deserve separate text.

~~~html
<form id="proposal">
  <label for="title">Project title</label>
  <input id="title" name="title" required>

  <label for="start">Start date</label>
  <input id="start" name="start" type="date" required>

  <label for="demo">Presentation date</label>
  <input id="demo" name="demo" type="date" required
         aria-describedby="demo-hint demo-error">
  <p id="demo-hint">Choose the start date or a later day.</p>
  <p id="demo-error"></p>

  <button type="submit">Save proposal</button>
  <p role="status" id="result"></p>
</form>
~~~

The label’s for attribute matches the control’s unique id. The name supplies a key when form values are collected. The description points to the hint and error paragraphs. A placeholder can disappear while someone types, so keep the question visible above or beside the field. A person using a keyboard should be able to move through the fields in the same order as the questions.

## Validate relationships and preserve the draft

A required field can be checked by the browser. A constraint involving two fields needs additional reasoning. If both dates are present and individually valid, compare their values as dates. For this proposal, equal days are allowed. Using a strict “later than” rule would reject valid one-day projects.

~~~js
function checkSchedule(start, demo, message) {
  const tooEarly = demo.valueAsNumber < start.valueAsNumber
  message.textContent = tooEarly
    ? 'Choose a presentation date on or after the start date.'
    : ''
  if (tooEarly) demo.setAttribute('aria-invalid', 'true')
  else demo.removeAttribute('aria-invalid')
  return !tooEarly
}
~~~

~~~try
// Use these stand-ins for two fields. Try the same day twice and then an earlier day. Which event clears the error?
const start = { valueAsNumber: 5 }
const demo = {
  setAttribute(key, value) { this[key] = value },
  removeAttribute(key) { delete this[key] }
}
const message = {}
for (const day of [4, 5, 6]) {
  demo.valueAsNumber = day
  console.log(checkSchedule(start, demo, message), message.textContent)
}
~~~

Call this after the individual controls pass their required and type checks. In a submit handler, prevent the rejected submission and focus the first invalid field. Recheck when either related date changes. Clear stale messages when a correction succeeds. Keep the other inputs mounted with their entered values.

The service handling a submission must also validate its contract. The draft and the saved record are different states. While a request is pending, signal that it is in progress. Only display a success message after the service confirms the change. A failed request should leave the student’s work available for retry.

## Follow a proposal through two kinds of failure

The title is “Rain gauge”. The start date is June 12 and the first presentation date is June 11 in the same year. The corrected submission encounters a connection failure before any confirmed result. Predict what the student should see.

| Event | Date field | Request | Visible feedback |
| --- | --- | --- | --- |
| First submit | June 11 | None | Choose June 12 or later |
| Correct date | June 12 | None | Clear the field error |
| Submit again | June 12 | Pending | Saving proposal |
| Connection fails | June 12 | Unconfirmed | Could not confirm save |
| Retry confirmed | June 12 | Success | Proposal saved |

“Rain gauge” remains in the title field throughout. Check the failure path with a keyboard. The first rejection should put focus where the date can be repaired. A later service failure belongs to the submission as a whole. Marking the now-valid date as invalid would point the student toward the wrong repair.

## The success message that arrived first

A developer sends a request from a valid form.

1. All local checks pass, so the client begins the save request.
2. Starting the request is enough evidence to announce “Proposal saved” and erase the draft.
3. If the request later fails, show a generic error and ask the student to type everything again.

### Feedback

1. Passing local checks justifies trying to save. It establishes what the client knows about the input.
2. **First error.** Sending a request leaves the outcome pending. Keep the draft and announce progress until the service confirms success.
3. A late error cannot restore text that was already discarded. Preserve the values, describe the unresolved status and offer an appropriate retry.

## Handle an edit while a save is pending

A student submits a draft titled “Rain gauge” and changes it to “Rain gauge calibration” before the reply arrives. The service confirms saving the original title. Design a state model and a message that preserve the new draft and accurately describe which version was saved. Include a test for a student who edits the title and then changes it back.

### Hint

Keep a snapshot of the submitted values. Decide whether your unsaved indicator represents any editing activity or an actual difference in the current values.

### Solution

Keep the editable draft, a snapshot of the in-flight submission and a snapshot of the last confirmed values. Allow one submission at a time while leaving editing available. On confirmation move the submitted snapshot into the confirmed position. Leave the live draft untouched. Compare all relevant field values to decide whether anything remains unsaved.

Here the titles differ, so show “Earlier version saved. Your latest changes are still in this form.” If the student changes the title back and all other fields also match, the difference disappears. A test should confirm both the visible title and the unsaved indicator after the delayed response.
