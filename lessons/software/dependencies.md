# Which tests should run after a shared date rule changes?

The course planner changes how it handles a week that crosses the end of a year. The calendar screen uses the planner, the export function uses a formatter and both the planner and formatter use a date library. A teammate proposes rerunning only the date library’s unit tests. How can a diagram show which other behavior might have changed?

## Give each arrow exactly one meaning

Draw a directed edge from a client to a dependency. The statement “planner needs dates” becomes planner → dates. Write the convention beside the diagram because other tools draw arrows in the reverse direction. Include every relevant source dependency before reasoning about the graph.

~~~text
calendar → planner   → dates
calendar → formatter → dates
export   → formatter
search   → tokenizer
~~~

The calendar depends directly on planner and formatter and indirectly on dates. Starting at calendar and following the arrows answers “What do I need to build this feature?” Starting at dates and following arrows backward answers “Who could be affected by a change here?” The two walks use the same data for different decisions.

A dependency describes a possible channel of impact. The formatter might call a date function whose behavior was unchanged. The graph alone cannot prove that its output has changed. It gives a defensible set of candidates to inspect, which you can narrow with knowledge of the interface and the particular edit.

## Compute the affected set without repeated work

Build a reverse list of clients for each dependency. Begin with the changed component, mark it and visit its clients. Mark a component when it enters the work list so a component reachable by two routes is checked once.

~~~js
function affected(needs, changed) {
  const clients = new Map()
  for (const [name, deps] of Object.entries(needs)) {
    for (const dep of deps) {
      if (!clients.has(dep)) clients.set(dep, [])
      clients.get(dep).push(name)
    }
  }
  const seen = new Set([changed])
  for (const item of seen) {
    for (const client of clients.get(item) ?? []) seen.add(client)
  }
  return [...seen]
}
~~~

~~~try
// Add a dependency from store back to app. Does the search stop, and how many times does each client appear?
const needs = {
  app: ['list','editor'], list: ['store'],
  editor: ['store'], store: []
}
console.log(affected(needs, 'store'))
~~~

Here the JavaScript set iterator visits newly added elements in insertion order. A finite graph and the uniqueness of set entries guarantee that traversal ends even when a cycle exists. That property makes reachability easier than clean build ordering. Two components that each require the other’s completed output cannot both be built first.

A build schedule can repeatedly choose a component with no unmet requirements. If some remain and none are eligible, look for a cycle or a missing requirement. Shared types might belong in an independent module. Another option is to have a higher-level caller connect two components through a small interface.

## Trace impact from the date library

Use the diagram and begin with dates. Visit planner before formatter. The table records new additions only, so reaching calendar a second time leaves it out of the additions column.

| Visit | Direct clients | Newly added | Total marked |
| --- | --- | --- | --- |
| dates | planner, formatter | planner, formatter | 3 |
| planner | calendar | calendar | 4 |
| formatter | calendar, export | export | 5 |
| calendar | None | None | 5 |
| export | None | None | 5 |

The affected set includes dates itself and four clients. Search and tokenizer belong to a disconnected part of the declared graph. Useful checks include a year-boundary date calculation, formatting the same date, displaying the corresponding week and reading the exported result. A missing runtime dependency could make the graph underestimate the impact, so keep integration checks for shared behavior.

## A build in the wrong direction

The graph contains only calendar → planner and planner → dates. The build needs the completed output of each dependency.

1. Calendar has no incoming arrows because no component in this graph uses it.
2. That makes calendar the first component ready to build.
3. Build planner next and finish with dates.

### Feedback

1. The incoming arrows represent clients under the stated convention. Calendar has none here.
2. **First error.** Readiness depends on unmet outgoing dependencies. Calendar still needs planner, which in turn needs dates.
3. The valid order is dates, planner, calendar. Reversing the arrow convention would also require reversing the readiness test.

## Break a cycle without losing a shared type

Planner now imports formatter to produce a printable label. Formatter imports planner only for its DateRange type. Both still depend on dates, and calendar needs both. Describe a refactoring that removes the cycle while keeping DateRange defined once. Give a valid build order afterward and identify the affected modules if only the shared type changes. Include export from the original diagram.

### Hint

Find a place for the shared definition that has no need to call either consumer. Keep the arrow direction consistent when checking the new order.

### Solution

Create a ranges module that contains DateRange and depends only on dates. Make planner and formatter both depend on ranges and remove formatter’s import of planner. Planner may still call formatter. Calendar retains its two dependencies and export still uses formatter.

One valid order is dates, ranges, formatter, planner, export, calendar. Export could move earlier after formatter is ready. A change to ranges can reach formatter and planner directly, then calendar and export through their dependencies. The impact set includes ranges and those four clients. Dates is upstream of the edited definition and needs no rebuild because of this change alone under the stated graph.
