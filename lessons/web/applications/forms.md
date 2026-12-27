# Which date should a planner ask the user to fix?

A task form asks for a title, a start date and a due date. A student selects April 12 for the start and April 10 for the deadline. Both dates are individually valid. Together they make an impossible interval.

Validation has two levels. First check each field independently. A required title should contain something after whitespace is removed. Each date must be present and valid. Once both dates pass, compare them. A relationship test on a missing value can create a confusing second error.

For this exercise, date controls provide either an empty string or a valid ten-character date in year-month-day order, with zero padding. In that representation, comparing text lexicographically compares calendar order. The first differing digit belongs to the most significant differing field.

~~~text
Start         Due           Result
2027-04-12    2027-04-10    Due date is earlier
2027-04-12    2027-04-12    Same day is allowed
2027-04-12    2027-05-01    Later month is allowed
~~~

A localized display such as 12/04/2027 does not necessarily sort this way. Keep the normalized value for comparisons and let the interface handle the display. No conversion to a time of day is needed for these date-only tasks.

The form should identify the correction beside the field. “Choose a due date on or after April 12” gives a specific action. “Invalid form” leaves the student to find the cause.

### Predict

For a start of 2027-04-12, how many of the deadlines 2027-04-11, 2027-04-12, 2027-05-01 and 2028-01-01 satisfy the rule?

### Hint

Compare year, then month, then day. The endpoints may be equal.

### Answer

**3**. Only April 11 is earlier than the start. The same day, the later month and the later year all pass.

## Keep validation and focus in agreement

A screen reader user submits the form with a blank title and an early deadline. Show both errors and move focus to the first invalid field in document order. The user can correct the title without losing the selected dates.

Connect each input to its own error text. A native label describes the purpose of the field. A reference such as `aria-describedby` can associate the additional correction. When the issue is resolved, remove the obsolete message and invalid state.

A relationship error depends on two fields. Changing the start date can make an earlier due date valid. Recompute the relationship after either date changes. An implementation that rechecks only the field being edited could leave a stale warning on the due date.

If the title is blank and a date is missing, the correct report contains two missing-field errors. It should not also announce a date ordering error. The ordering comparison has no meaningful inputs until both dates are present.

A useful test begins with a fully populated form, makes one date invalid and restores it. The student should see the correction disappear while all other values persist.

### Predict

A form contains a blank title, no start date and a valid due date. How many distinct fields should the initial validation mark for correction?

### Hint

Check required fields before interpreting the relationship between the two dates.

### Answer

**2**. The title and start date need attention. The due date is present, and its relationship with the start cannot yet be evaluated.

## Return field identifiers in focus order

Implement `issues(title, start, due)` for three strings. The date inputs are either empty or normalized valid dates as specified above. Return invalid field names in order, using `"title"`, `"start"` and `"due"`. Mark a blank title, either missing date and a due date before the start. Report each field at most once.

### Starter

~~~js
function issues(title, start, due) {
  const fields = []
  if (!title) fields.push("title")
  if (!start) fields.push("start")
  if (!due || due <= start) fields.push("due")
  return fields
}
~~~

### Test cases

~~~json
[
  [["Read","2027-04-12","2027-04-12"],[]],
  [["  ","2027-04-12","2027-04-10"],["title","due"]],
  [["","",""],["title","start","due"]],
  [["Trace","","2027-04-10"],["start"]],
  [["Read","2027-12-31","2028-01-01"],[]]
]
~~~

### Hint

Trim the title. Test an early deadline only when both date values are present. Equality is legal.

### Solution

~~~js
function issues(title, start, due) {
  const fields = []
  if (!title.trim()) fields.push("title")
  if (!start) fields.push("start")
  if (!due || (start && due < start)) fields.push("due")
  return fields
}
~~~

The order of the checks gives a stable focus order. The caller can focus the first returned field after a submission attempt. A successful submission has an empty result.

This helper assumes the browser has already supplied normalized date values. A program accepting arbitrary text needs separate calendar validation. In the project, test a same-day task, a task spanning December and January and a title containing only spaces.

## Trace focus as a student fixes a form

A study planner checks a title, a start date and a due date. It returns the names of fields that need correction in that order. The interface will move focus to the first field in the returned list.

Start with a blank title and a due date earlier than the start. First fix the title. Next remove the start date, then provide a new start date that agrees with the deadline.

The due date can be compared with the start only when the start exists. Removing the earlier field changes which rule can be applied. A validator should recompute the whole error list after each change.

Track the first field receiving focus and the number of remaining issues. The interface should clear both an outdated message and any stale focus instruction as soon as the underlying error disappears.

### Inputs

~~~json
[
  ["Initial form",[" ","2027-05-10","2027-05-08"]],
  ["Title fixed",["Trace","2027-05-10","2027-05-08"]],
  ["Start removed",["Trace","","2027-05-08"]],
  ["Same-day task",["Trace","2027-05-08","2027-05-08"]]
]
~~~

### Predict

Across these four submissions, how many times is the due field actually listed as an issue?

### Hint

Count the returned arrays containing due, including the one where it appears second.

### Answer

**2**. The initial form and the title correction both retain the early due date. Removing the start field leaves only the missing-start error.

### Observations

~~~json
[
  [["title","due"],"The blank title and early deadline both require correction."],
  [["due"],"The due field is now the first and only issue."],
  [["start"],"The start is missing. There is no date to compare against the deadline."],
  [[],"Equality is allowed and every required value is present."]
]
~~~

### Transfer

A user enters a valid title, an empty start and an empty due date. After correcting the start, the user sets the due date to the preceding day. Write the issue lists after all three actions. Which control should receive focus?

### Worked solution

The initial list is [start, due], so focus starts at the missing start date. After the start is filled, the remaining list is [due]. Entering a date earlier than the start also gives [due], now for a different reason. The message should change from “Enter a due date” to “Choose a date on or after the start.”
