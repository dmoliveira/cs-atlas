# Why did a date change break the report tests?

A campus lending desk prints a list of overdue tools. The same test data produce three overdue tools on Friday and four on Saturday. Editing the wording of the report also requires a working database connection. The function opens storage, reads the clock, calculates lateness, formats the result and sends it to a printer. Which parts should be able to change independently?

## Trace the reasons a piece of code changes

A function has high **cohesion** when its parts contribute to a closely related responsibility. To find potential boundaries, write down the requests that cause edits. The librarian changes the overdue rule. The storage team changes how loans are fetched. A designer changes the printed layout. A tester needs to control the current time. Each request affects a different decision.

First extract the rule into a calculation on values. Let dueDay and today be integer day numbers in the same agreed calendar. A returned loan should never appear. A loan due today remains on time. The fee policy may change later, but those rules can already be tested without reading the clock.

~~~js
function overdue(loans, today) {
  return loans.filter(loan => !loan.returned && loan.dueDay < today)
}

function formatReport(rows) {
  return rows.map(row => row.tool).join(', ')
}
~~~

~~~try
// Change only the report separator. Which part of the program should you inspect to verify the same loans were selected?
const loans = [{tool:'Meter',dueDay:2,returned:false}, {tool:'Lamp',dueDay:4,returned:false},
               {tool:'Saw',dueDay:5,returned:true}]
const late = overdue(loans, 6)
console.log(late, formatReport(late))
~~~

Use a small data contract. The calculation needs dueDay and returned. The formatter needs the selected tools’ names. Neither operation needs to know the network address of a database or which printer is connected. A change to the presentation can now be checked with a list of two plain records.

## Put effects at a boundary the caller can control

A coordinating function can ask for the behaviors it needs through parameters. Passing those dependencies in from outside is called **dependency injection**. A production caller can supply the real storage and clock. A test can supply a small list and a fixed day.

~~~js
async function produceReport(loadLoans, currentDay, send, select, format) {
  const today = currentDay()
  const loans = await loadLoans()
  const text = format(select(loans, today))
  await send(text)
  return text
}
~~~

Pass overdue and formatReport for the last two arguments. The day is read once before the asynchronous load, which defines this as a report for the day the operation started. If the contract instead meant the day printing begins, the placement of that read would change.

Every extra parameter is also a decision for the caller. Keep interfaces small and group responsibilities that actually change together. A three-line calculation used in one place may need no new class. The useful test is whether an expected change can be made and checked without dragging unrelated effects into the same edit.

## Route three changes through the design

The report starts on day 20. A drill is due on day 19, a lamp on day 20, and a returned saw on day 15. The first two are still out. Change one condition at a time, starting each row from the original setup unless stated otherwise.

| Change | Selected tools | Output | Place to test |
| --- | --- | --- | --- |
| Original | Drill | Drill | Rule and format |
| Today becomes 21 | Drill, Lamp | Drill, Lamp | Clock input |
| Drill returned | None | Empty string | Selection rule |
| Use capital letters | Drill | DRILL | Formatter |
| Printer fails | Drill | Delivery fails | Send boundary |

A printing failure can occur after a correct selection and formatting step. The caller should report the failure to deliver, keeping the computed report available if a retry is useful. A test that only checks the selected names will never verify that the printer received the intended text.

## A replacement clock that still leaks time

A student passes a fixed clock into the coordinator but leaves a call to the system clock inside the selection function.

1. On repeated runs, the coordinator receives the same test day.
2. The selection function can still see a different day when it reads the system clock.
3. With the coordinator frozen, the selected set of loans must be identical on every run.

### Feedback

1. The injected clock can always return day 4 for the test. That controls one source of time.
2. An internal call to the real clock bypasses the coordinator’s value. These two readings can disagree in a single report.
3. **First error.** A loan due on day 4 becomes overdue when selection reads day 5, even if the report still says day 4. Pass the same chosen day to the calculation and remove its clock read.

## Add a grace period without changing the printer

A rule change gives each active loan two full grace days after its due day. A tool due on day 10 first appears on day 13. Specify a new selection function and three tests that isolate the policy. Then propose a coordination test that would detect sending the report twice without requiring a real printer.

### Hint

Decide which function should own the extra two days. For the printer test, record every argument received by a small substitute.

### Solution

~~~js
function withGrace(loans, today) {
  return loans.filter(loan => !loan.returned && today > loan.dueDay + 2)
}
~~~

~~~try
// Try the same loan two days and then three days after its due date. Which day first puts it in the report?
const loans = [{tool:'Meter', dueDay:4, returned:false}]
console.log(withGrace(loans, 6))
console.log(withGrace(loans, 7))
~~~

Check an active loan due on day 10 at day 12, when it must be absent, and day 13, when it must appear. Check the same loan marked returned at day 13 and expect no entry. These cases separate the threshold from the returned flag.

Call the coordinator with a fixed day of 13, the one active drill, withGrace, the normal formatter and a send function that appends its argument to an array. Await completion and require that the array contain exactly one string, “Drill”. A duplicated send now fails even if both copies contain the right words.
