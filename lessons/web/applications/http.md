# Can a cached list answer today’s request?

A study planner fetched the course tasks yesterday. Today the student opens the planner on a slow connection. The browser can show yesterday’s list immediately, but it needs to ask whether the server’s version has changed.

An HTTP response may include an entity tag, usually called an ETag. Treat it as an opaque identifier supplied by the server for a representation. A later GET can send that tag with `If-None-Match`. The server then has a way to decide whether the client can reuse its stored representation.

~~~http
GET /tasks HTTP/1.1
If-None-Match: "week-4"

HTTP/1.1 304 Not Modified
ETag: "week-4"
~~~

A 304 response tells the client to reuse the matching stored representation, applying any relevant metadata updates. It does not carry a new task list. Trying to parse it as a fresh JSON array would fail.

A 200 response can carry a replacement list. Validate its shape before using it. An empty array supplied by a valid 200 response means there are zero tasks. An empty body on a 304 response leaves the previous list available.

A normal browser cache can handle revalidation internally and expose a successful response with the cached content to application code. This exercise models the underlying exchange to make the difference visible.

### Predict

A stored list contains five tasks. A conditional request receives 304 for that same representation. How many tasks can the planner display from its stored copy?

### Hint

Use the previously stored body. The revalidation response does not replace it with an empty array.

### Answer

**5**. All five stored tasks remain available. The lack of a new body is part of the revalidation protocol.

## Choose what the interface can honestly claim

Consider a planner with three subject panels. The first receives a valid 200 response containing six tasks. The second receives a valid 200 with an empty list. The third receives a 503 response. Its previous copy has four tasks.

The first panel can show six current tasks. The second can show a confirmed empty state. The third can keep four older tasks visible with a label that the refresh failed. A total of ten displayed items is defensible. Claiming ten current items would go beyond the evidence.

If the third panel had no stored copy, it would need a message explaining that the data was unavailable. Showing zero tasks would suggest a successful lookup. A student could then assume a missing assignment had been completed.

Track status alongside data. A representation can exist while a new request is pending or has failed. The view can explain the age and reliability of the stored result without hiding it.

Also keep the cache key precise. A list for one course is not a valid response for another course. A user-specific view must be scoped to the right account before reusing a stored representation.

### Predict

Two refreshed panels contain 3 and 0 tasks. One failed panel retains a previous list of 8. Enter the number of displayed tasks and the number in confirmed current panels.

### Hint

Count the retained list for the display. Include only successful refreshes when reporting current data.

### Answer

**11, 3**. The visible lists contain 3 + 0 + 8 items. Only the first two panels have current data, giving three confirmed tasks.

## Decide how to display a response

Write `listStatus(status, cached, body)`. The cached value is a valid array of titles or `null`. The body is a decoded value or `null`. A 200 with an array of strings replaces the old list. A 304 with a cached list reuses it. These two outcomes return ["current", count]. On any other response return ["stale", count] if a cached list exists, or ["unavailable", 0] otherwise.

### Starter

~~~js
function listStatus(status, cached, body) {
  if (status === 200 && Array.isArray(body)) return ["current", body.length]
  if (cached) return ["current", cached.length]
  return ["unavailable", 0]
}
~~~

### Test cases

~~~json
[
  [[200,["Old"],[]],["current",0]],
  [[304,["A","B"],null],["current",2]],
  [[304,null,null],["unavailable",0]],
  [[503,["A"],null],["stale",1]],
  [[200,[],[42]],["stale",0]],
  [[404,null,[]],["unavailable",0]]
]
~~~

### Hint

Validate each item, then separate a successful reuse from a fallback after failure.

### Solution

~~~js
function listStatus(status, cached, body) {
  if (status === 200 && Array.isArray(body) &&
      body.every(item => typeof item === "string")) {
    return ["current", body.length]
  }
  if (status === 304 && cached !== null) return ["current", cached.length]
  if (cached !== null) return ["stale", cached.length]
  return ["unavailable", 0]
}
~~~

The code treats a stored empty array as real evidence. Its current or stale status depends on the response. A malformed body cannot replace a valid list merely because the status code indicates success.

In the planner, exercise the model with local fixtures. Observe the visible message for an empty list, a failed refresh with data and a failed initial request. These situations deserve different instructions for the student.

## Interpret an empty list from four different responses

The planner previously saved an empty task list. A new request can confirm that the list is current, replace it with another empty list or fail. All three outcomes can leave the screen with zero visible tasks.

A fourth case starts without any saved list. The server gives a response indicating that a cached representation can be reused. There is no representation available locally, so the client cannot infer an empty list.

The function returns a status label and a count. Ask what each status permits the interface to say. A confirmed empty list supports a message about having no tasks. A stale list requires language about when the data were last available.

If the interface discarded the label, every one of the four runs would look identical to the user.

### Inputs

~~~json
[
  ["Fresh empty list",[200,["Read"],[]]],
  ["Validated empty cache",[304,[],null]],
  ["Service interrupted",[503,[],null]],
  ["No saved representation",[304,null,null]]
]
~~~

### Predict

In how many trials can the planner confidently tell the student that the current task list is empty?

### Hint

Look for a count of zero paired with the current status.

### Answer

**2**. The fresh body and validated empty cache support that statement. The other two runs lack a confirmed current list.

### Observations

~~~json
[
  [["current",0],"The server explicitly supplied an empty array of titles."],
  [["current",0],"An empty cached list is a valid representation and was confirmed current."],
  [["stale",0],"Only the old list is available. The current task count is unknown."],
  [["unavailable",0],"The client has no representation to reuse."]
]
~~~

### Transfer

A valid cached list contains two titles. A new response has status 200 and body [“Review”, 5]. What should the function report, and what would be wrong with displaying the string entry alone?

### Worked solution

The result is [“stale”, 2]. The body violates the requirement that every entry be a string. Keeping only “Review” would silently turn a malformed response into an apparently current list and discard the previous representation.
