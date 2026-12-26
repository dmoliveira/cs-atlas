# Why does the result for yesterday’s search appear under today’s query?

A student types “map” and then “maps”. The page starts two searches. The second returns results first and shows the right list. A moment later the older list replaces it. The network delivered both answers correctly. What information does the interface need in order to decide which response still belongs on the page?

## Separate start order from completion order

Calling an asynchronous search function starts work that can finish later. A **promise** represents its eventual success or failure. An `await` inside an async function pauses that invocation until the awaited result is available. Other event handlers can run during the pause. A second invocation can therefore begin while the first still holds its earlier query in a local variable.

For this interface, make the policy explicit. The most recently started search owns the visible list, loading indicator and error message. Assign an increasing ticket number at the start of each search. Give the invocation a local copy of its number. On completion, compare that copy with the latest number before changing anything visible.

~~~js
function makeSearch(find, show) {
  let latest = 0
  return async function search(query) {
    const ticket = ++latest
    show({ phase: 'loading', query })
    let items
    try {
      items = await find(query)
    } catch (error) {
      if (ticket === latest) show({ phase: 'error', query })
      return
    }
    if (ticket === latest) show({ phase: 'ready', query, items })
  }
}
~~~

Create one search function for the whole search box. If you make a fresh function for every keystroke, each will have its own counter and every invocation will believe it is current.

## Guard every visible consequence

A stale success can replace results. A stale failure can replace a perfectly good list with an error. A shared loading flag cleared unconditionally when any request finishes can suggest that a newer request is done while it is still waiting. The example uses one phase value for the whole view. Leaving the loading phase happens only through a current success or failure.

Tickets solve a subtle case where comparing the text alone fails. Suppose the searches are “A”, “B”, “A”. The first and third have identical text but may refer to different versions of a changing catalogue. Matching the ticket distinguishes their intent.

Canceling an obsolete operation can save resources when the underlying search supports cancellation. A result may already be ready by the time cancellation is requested. Retaining the ticket check gives the UI an independent rule about ownership. Other applications need different policies. A timeline that deliberately appends older pages may need to keep every result and place it by page number.

You can test the ownership rule without starting a real request. Here three searches have already started. Each pair in the input gives a ticket and its completion message, in the order the messages arrive.

~~~js
function visible(latest, completions) {
  let view = 'loading'
  for (const [ticket, message] of completions) {
    if (ticket === latest) view = message
  }
  return view
}
~~~

~~~try
// Remove the third ticket’s response. Should either older completion replace the loading state? Try a current failure as well.
const replies = [[2, 'error B'], [3, 'ready C'], [1, 'ready A']]
console.log(visible(3, replies))
~~~

## Replay an out-of-order completion

A starts at 0 ms and takes 180 ms. B starts at 30 ms and fails after 50 ms. C starts at 60 ms and takes 70 ms. Derive the completion times by adding each duration to its start time. Predict which messages reach the user.

| Time | Event | Latest ticket | Visible state |
| --- | --- | --- | --- |
| 0 ms | Start A | 1 | Loading A |
| 30 ms | Start B | 2 | Loading B |
| 60 ms | Start C | 3 | Loading C |
| 80 ms | B fails | 3 | Loading C |
| 130 ms | C succeeds | 3 | Results for C |
| 180 ms | A succeeds | 3 | Results for C |

The failure at 80 ms is real and may be worth recording for diagnostics. It cannot explain the state of C, which is still pending. To test the code deterministically, substitute a find function whose promises the test can resolve or reject in a chosen order. The test then needs no guess about network speed.

## The spinner that disappears early

A developer checks tickets before rendering successful results. A starts, B starts and then A finishes while B is pending.

1. A’s ticket is older, so skip rendering A’s results.
2. The completion block for A still runs after the skipped render.
3. It is safe for that block to clear the shared loading flag unconditionally.

### Feedback

1. The latest search owns the result area, so discarding the stale result is correct.
2. A cleanup block can run even when a function returns early. That behavior matters for shared state.
3. **First error.** B still owns the loading indicator. Guard this update too, or derive the indicator from a phase that only the current request may change.

## Clear the search during a slow response

A starts at 10 ms. At 40 ms the student deletes the entire query. The page should immediately show a neutral empty view and make no request for an empty string. A succeeds at 100 ms. Extend the ticket design so that clearing the input works. Then test a second case in which a new A starts at 70 ms and fails at 90 ms.

### Hint

A new user intention can invalidate earlier work even when it starts no network request. Decide whether to advance the ticket before or after checking for an empty query.

### Solution

Advance the ticket first. Directly after `const ticket = ++latest`, add `if (clearIfEmpty(query, show)) return` inside the search function. Define the helper alongside makeSearch.

~~~js
function clearIfEmpty(query, show) {
  if (query.trim() !== '') return false
  show({ phase: 'empty', query: '' })
  return true
}
~~~

~~~try
// Pass a query containing only spaces. Which calls tell the interface to clear itself? Check the returned flag as well.
for (const query of ['atlas', '   ', '']) {
  console.log(clearIfEmpty(query, state => console.log(state)))
}
~~~

The clear action receives ticket 2. At 100 ms the first A still has ticket 1, so the empty view remains. In the second case the new A gets ticket 3. Its failure at 90 ms displays the error for that invocation. The old success at 100 ms cannot erase it even though the text is identical. Test both the visible phase and the number of calls to find.
