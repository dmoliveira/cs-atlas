# Which parts of the planner need retesting?

The planner has a date library, a collision checker, an editor, a calendar view and a storage adapter. The collision checker uses the date library. The editor uses the checker. The calendar view uses both the editor and the date library. The storage adapter reads and writes plain records without date logic.

When the date library changes, the checker and view are direct clients. The editor is affected through the checker. The view has two paths to the changed library, but we need to schedule its tests only once.

~~~text
Client         Uses
checker        dates
editor         checker
view           editor, dates
storage        nothing
~~~

Represent each dependency as an arrow from client to provider. For impact analysis, follow the arrows in reverse. Starting at dates, reach checker and view. Starting at checker, reach editor. Starting at editor, reach view again. A set of visited components prevents repeated work.

A change to the date rule could alter both the collision decision and the labels used by the view. Storage has no path to that rule in this model. If it begins storing formatted strings, add the corresponding dependency before relying on the impact analysis.

### Predict

How many distinct clients depend directly or indirectly on dates, excluding the date library itself?

### Hint

Follow the reverse links and count each component only once, even if several paths reach it.

### Answer

**3**. The checker, editor and view are affected. The storage adapter is independent of dates in the given graph.

## Separate build order from change impact

A build must construct providers before clients that depend on them. The date library must precede the checker. The checker must precede the editor. The view comes after both the editor and dates. The independent storage adapter can build whenever a worker is available.

Now imagine that the date library imports the view to format an error message. The view already relies on the date library. These edges form a cycle. No ordering can place both modules before each other.

Break the cycle by returning a structured error from the library. Let the view translate the code into the user’s language. The date library then has no reason to import the display. A smaller shared interface can preserve the useful relationship while removing the cycle.

Impact analysis can still terminate on cyclic input if it remembers visited nodes. Termination does not mean that the build graph has a legal order. Use a separate cycle check when deciding build feasibility.

### Predict

If dates uses view and view uses dates, can a build that requires each provider to finish before its client finish both modules?

### Hint

Write down the two required orderings and compare them.

### Answer

**no**. Each would have to finish before the other. The two requirements cannot both hold in a sequential or parallel schedule.

## Find affected clients even in a cyclic graph

Write `affected(edges, changed)` for [client, provider] pairs. Return the number of distinct components directly or indirectly affected by a change, including the changed component itself. A component can appear in several pairs, and cycles are possible.

### Starter

~~~js
function affected(edges, changed) {
  const seen = new Set([changed])
  for (const [client, provider] of edges) {
    if (provider === changed) seen.add(client)
  }
  return seen.size
}
~~~

### Test cases

~~~json
[
  [[[["checker","dates"],["editor","checker"],["view","editor"],["view","dates"]],"dates"],4],
  [[[["A","B"],["B","A"],["C","B"]],"A"],3],
  [[[["A","B"],["C","D"]],"D"],2],
  [[[["A","B"],["A","B"]],"B"],2],
  [[[],"X"],1]
]
~~~

### Hint

Follow each newly discovered component in turn. Add it to the work queue only if it was previously unseen.

### Solution

~~~js
function affected(edges, changed) {
  const seen = new Set([changed])
  const queue = [changed]
  for (let i = 0; i < queue.length; i++) {
    for (const [client, provider] of edges) {
      if (provider === queue[i] && !seen.has(client)) {
        seen.add(client)
        queue.push(client)
      }
    }
  }
  return seen.size
}
~~~

The queue expands all clients of each reached provider. Each component enters once, so cycles cannot make the search repeat indefinitely. Scanning all edges for every affected component is simple for small graphs. For larger projects, build a provider-to-clients index once and traverse its lists.

Compare the output with the actual imports in your planner. An unrecorded dependency can leave a necessary test outside the proposed set.

## Measure how far a date change travels

A planner contains five modules. The editor and calendar both use the date library. The screen uses both the editor and calendar. An exporter uses the calendar. Each input pair lists the client first and its provider second.

A change to the date library can affect both direct clients and the modules that depend on those clients. Changing the screen itself has a smaller reach because no other module uses it in this graph.

Try a change at four different locations. Follow edges from each provider to its clients, marking every affected component only once. The screen is reachable along two routes from the date library but still counts as a single component.

The output includes the changed component itself. The number estimates a testing scope and does not establish that every client actually contains a bug.

### Inputs

~~~json
[
  ["Change dates",[[["editor","dates"],["calendar","dates"],["screen","editor"],["screen","calendar"],["export","calendar"]],"dates"]],
  ["Change calendar",[[["editor","dates"],["calendar","dates"],["screen","editor"],["screen","calendar"],["export","calendar"]],"calendar"]],
  ["Change editor",[[["editor","dates"],["calendar","dates"],["screen","editor"],["screen","calendar"],["export","calendar"]],"editor"]],
  ["Change screen",[[["editor","dates"],["calendar","dates"],["screen","editor"],["screen","calendar"],["export","calendar"]],"screen"]]
]
~~~

### Predict

How many additional modules beyond dates itself are reached when the date library changes?

### Hint

Subtract the changed module from the total reported in the first row.

### Answer

**4**. The editor, calendar, screen and export modules all depend directly or indirectly on dates.

### Observations

~~~json
[
  [5,"Both direct clients and their two downstream consumers are affected."],
  [3,"The calendar has two clients, screen and export."],
  [2,"Only the editor and its screen client are reached."],
  [1,"The screen has no downstream clients in this graph."]
]
~~~

### Transfer

Add a dependency in which the editor now uses the screen. If the screen changes, how many distinct modules are affected? Why does a visited set matter?

### Worked solution

The affected set is {screen, editor}. The screen depends on the editor and the editor now depends on the screen. Each leads back to the other. Marking visited modules prevents the traversal from repeating indefinitely. Neither module’s providers become affected merely because they supply those modules.
