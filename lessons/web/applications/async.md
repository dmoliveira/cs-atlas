# Can a slow reply resurrect a deleted search?

A student searches a planner for “tree”. A request begins. Before it finishes, the student clears the input. The planner shows all tasks. The search reply arrives late and replaces that view with results for a query that is no longer present.

The current input, the latest request and the results on screen describe different facts. A useful rule is that only the operation representing the current intent may update the view. Clearing the input is itself an intent, even when it makes no network call.

Give each input change an increasing revision number. A request captures the revision at which it started. On completion, compare that saved number with the current revision. Apply the response only if they agree.

~~~text
Time    Event                 Revision    Effect
  0     Search for tree          1        Start request 1
 20     Clear the input          2        Show all tasks
 40     Search for graph         3        Start request 3
 60     Reply for graph          3        Show graph results
 90     Reply for tree           3        Ignore revision 1
~~~

Comparing query text alone can fail. The student may type “tree”, clear the field and type “tree” again. The two searches can see different snapshots of the data. A revision distinguishes them even though their text matches.

A request’s beginning and its completion are separate events. The state at the second event may be very different. Capture a small piece of identity that lets you establish whether the original decision still applies.

### Predict

Search A begins at time 0 and finishes at 40. Search B begins at time 10 and finishes at 70. No further input occurs. At which time should the first search result be accepted?

### Hint

Which request represents the latest input at time 40?

### Answer

**70**. B is already the active search when A finishes. The earlier response is stale. The result for B becomes available at time 70.

## Guard the error path as well as the success path

A student starts two searches. The newer one succeeds while the older one later fails. A guard on the success branch alone still allows the older failure to replace good results with an error message.

Apply the same condition to every visible effect. That includes loading indicators, error messages, results and any announced status. If a stale request clears the loading indicator, the interface can say it is ready while the newest search is still running.

An abort signal offers a second benefit. It can stop unneeded work when the user changes the query. A result that has already arrived or a local computation that has already begun may still need the revision check. Treat cancellation as a way to save work and identity as the condition for committing a result.

Choose a precise rule for the view while waiting. This planner keeps the last successful list and shows a loading message. A new success replaces the list and clears the message. A current failure keeps the list and displays an error. A cleared query restores all tasks immediately.

### Predict

A search starts, a second search replaces it, and the first request fails while the second is still pending. Should the old failure clear the loading message?

### Hint

Determine which revision owns the current loading indicator.

### Answer

**no**. The second request owns the indicator. The earlier failure cannot speak for the newer query. It should leave the displayed list and loading state alone.

## Replay a sequence of browser events

Implement `searchView(events)` for a deterministic model. A `["start"]` event advances the revision and displays “loading”. A `["clear"]` event advances the revision and displays “all”. A `["reply", revision, text]` event supplies a label such as “found” or “error”. Use it only when its revision is current. The initial revision is zero and the initial display is “all”. Return the final display.

### Starter

~~~js
function searchView(events) {
  let revision = 0, view = "all"
  for (const [kind, id, text] of events) {
    if (kind === "start") { revision++; view = "loading" }
    if (kind === "clear") view = "all"
    if (kind === "reply" && id === revision) view = text
  }
  return view
}
~~~

### Test cases

~~~json
[
  [[[]],"all"],
  [[[["start"],["reply",1,"found"]]],"found"],
  [[[["start"],["clear"],["reply",1,"old"]]],"all"],
  [[[["start"],["start"],["reply",2,"found"],["reply",1,"error"]]],"found"],
  [[[["start"],["clear"],["start"],["reply",3,"new"]]],"new"],
  [[[["start"],["start"],["reply",1,"old"]]],"loading"]
]
~~~

### Hint

A clear action replaces the search just as a new input would. It must invalidate every older completion.

### Solution

~~~js
function searchView(events) {
  let revision = 0, view = "all"
  for (const [kind, id, text] of events) {
    if (kind === "start" || kind === "clear") {
      revision++
      view = kind === "start" ? "loading" : "all"
    } else if (kind === "reply" && id === revision) {
      view = text
    }
  }
  return view
}
~~~

The pure event model makes races reproducible. No test needs to sleep for a guessed interval. The start-clear-start test shows that the third intent has revision three even though only two requests were made.

In the browser, record an event when a search begins and another when a promise settles. Replay that event log through the model and compare the modeled view with the real one.

## Find the response that can overwrite a newer search

A student searches for “arrays”, then immediately searches for “trees”. The planner has issued two requests. The first response may arrive after the second one, even when both requests succeed.

Use the revision numbers as a trace of the user’s intentions. Each new request increments the current revision. A reply can change the display only when its revision matches the current one.

The four trials use the same two starts. The first two change the order of the replies. The third has one reply missing. The last represents a failure of the current request after an older success.

The display must distinguish an unresolved current request from a failed one. An old result arriving during either state should leave the newer request’s outcome intact.

### Inputs

~~~json
[
  ["Old reply first",[[["start"],["start"],["reply",1,"arrays"],["reply",2,"trees"]]]],
  ["New reply first",[[["start"],["start"],["reply",2,"trees"],["reply",1,"arrays"]]]],
  ["Only the old reply",[[["start"],["start"],["reply",1,"arrays"]]]],
  ["Current request fails",[[["start"],["start"],["reply",1,"arrays"],["reply",2,"error"]]]]
]
~~~

### Predict

How many trials end with the result for the second search displayed?

### Hint

Look for a successful reply carrying revision two.

### Answer

**2**. The first two trials contain the same successful current reply. Its position relative to the old response does not matter.

### Observations

~~~json
[
  ["trees","The first reply is stale. Revision two eventually supplies the displayed result."],
  ["trees","The delayed first response cannot replace the current result."],
  ["loading","The current request has yet to answer."],
  ["error","The failure belongs to revision two, so it determines the final view."]
]
~~~

### Transfer

A student starts a search, clears the input, then starts another search with the same words. The first reply arrives after the second search starts. Why is comparing query text insufficient? Give the revision numbers.

### Worked solution

The first search has revision one, clearing advances it to two, and the repeated search has revision three. The two requests have the same text but may refer to different data or different moments. The first reply must be ignored because it carries revision one. The new request can still be loading.
