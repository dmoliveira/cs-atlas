# Did the timetable load just because the server replied?

A dashboard requests a week of studio bookings. On Monday the timetable appears. On Tuesday an empty list appears, which is valid because the studio is closed. On Wednesday the dashboard says there are no bookings again, though the server actually returned an error page. How can the program tell a successful empty answer from a failed request?

## Read an exchange in layers

An HTTP request identifies an operation and a resource. A client might send a GET for a path representing Tuesday’s schedule. Headers supply additional information, such as which representation the client can use. The response has a status, headers and, when applicable, a body. Here is a simplified exchange with an intentionally empty list.

~~~http
GET /schedule/tue HTTP/1.1
Host: studio.example
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 2

[]
~~~

The first line of the response describes the outcome of the request. The content type tells the recipient how the body is represented. The two characters in the body form an array with zero elements. This is a meaningful answer. A 404 response carrying an HTML error page describes a missing resource, even though bytes arrived successfully.

Consider three independent questions. Did the client obtain a response at all? Does its status indicate an outcome the application supports? Can the body be interpreted as the promised data? Keeping the questions separate leads to specific messages and avoids presenting an unknown schedule as a confirmed free room.

## Check the contract before drawing the view

Suppose our endpoint promises exactly a 200 response with JSON containing an array of strings. A function can enforce this narrow contract before handing the list to the interface.

~~~js
async function bookings(url) {
  const response = await fetch(url)
  if (response.status !== 200) {
    throw new Error('Unexpected status ' + response.status)
  }
  const type = response.headers.get('content-type') || ''
  if (type.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new Error('Expected a JSON schedule')
  }
  const rows = await response.json()
  if (!Array.isArray(rows) || !rows.every(x => typeof x === 'string')) {
    throw new Error('Expected a list of booking names')
  }
  return rows
}
~~~

A failed connection can reject the fetch. A received response with an error status still needs the status check. Parsing the body can also fail, and valid JSON such as a number could still have the wrong shape. The caller can display a retry option while keeping a previously loaded schedule labeled with its date.

An endpoint designed to allow 204 No Content would need an explicit branch defining what that outcome means. Trying to parse an absent body as JSON would introduce a new error. Write the expected outcomes down before implementing their presentation.

## Review a week of independent panels

The dashboard loads each day separately, using the strict contract above. For each panel, stop at the first failed check. A missing header is recorded as unknown.

| Day | Status | Body and type | Panel outcome |
| --- | --- | --- | --- |
| Mon | 200 | JSON list of two names | Show both |
| Tue | 200 | JSON empty list | Confirm no bookings |
| Wed | 404 | HTML message | Resource missing |
| Thu | 200 | HTML welcome page | Wrong format |
| Fri | 200 | JSON object | Wrong shape |
| Sat | No response | Unknown | Could not connect |

Only Tuesday establishes that no one is booked. Showing separate panel states allows Monday’s valid names to remain useful while someone investigates Wednesday. When reporting the problem, record the day, status and failed check. Copying an entire booking list into a diagnostic message would include unnecessary personal data.

## The catch-all fallback

A programmer catches every request failure and returns an empty array. The interface displays “Free all day” whenever the returned list is empty.

1. Returning an empty array for a connection failure accurately describes what the server knows about bookings.
2. The drawing function can now iterate over the result in every case.
3. A day with an unreachable server will be shown as available.

### Feedback

1. **First error.** A connection failure supplies no evidence about availability. Preserve an explicit error state alongside the successful list state.
2. A uniform array simplifies one loop, but it removes information needed by the decision. Branch on the load state before rendering a list.
3. This accurately predicts the faulty behavior. A retry message or clearly dated older snapshot would avoid a false reservation promise.

## Calculate what a combined summary can claim

Three studios report confirmed booking counts of 3, 0 and a failed request. Each studio has exactly five available booking slots and no double bookings. Design the summary text for the building. Give the tightest lower and upper bounds on total occupied slots. A retry returns a valid list with four names for the third studio. How should the summary change, and how would you prevent a second retry from adding the same four again?

### Hint

Treat the failed panel as an unknown count in the interval from zero to five. Store one result per studio and derive the total from those results.

### Solution

The known panels contribute three occupied slots. The third can contribute anything from zero to five, so the building has between three and eight occupied slots. A helpful message is “Two of three studios loaded. Three bookings confirmed. One studio unavailable.” This preserves the distinction between a known zero and missing information.

The retry fills the third panel with four, so the new total is 3 + 0 + 4 = 7 of 15 slots. Replace the result keyed by studio id and recompute the total. Replaying the same successful response then leaves the total at seven.
