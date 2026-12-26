# Can a map lose every distance and still answer a useful question?

A campus has five courtyards. A caretaker needs to know which ones a visitor can reach while two arches are closed. Measuring the paths would take all morning. Recording which pairs of courtyards still connect takes a few minutes. How much of the map can you discard and still answer the visitor correctly?

## Draw only the relationships you can justify

Write one **vertex** for each courtyard, including any courtyard that is cut off. Draw an **edge** between two vertices if an open passage directly connects them. For now, visitors can travel in either direction. Treat two passages with the same endpoints as one connection. Ignore a passage that leads back to its starting point. These choices give a simple undirected graph.

Suppose the remaining pairs are AB, AC, BC and CD. One way to store the drawing is an **adjacency list**. After each vertex, record its immediate neighbors.

~~~text
A   B C
B   A C
C   A B D
D   C
E   —
~~~

A has no entry for D, yet a visitor can walk A, C, D. A **path** can involve several edges. To find every reachable courtyard, mark A and repeatedly mark unmarked neighbors of marked vertices until a whole pass changes nothing. Each new mark comes with a route from A. When marking stops, no route can leave the marked region. Such a route would have to cross an edge from a marked vertex to an unmarked one.

## Count the ends of the edges

The **degree** of a vertex is the number of incident edge ends. Read the lengths of the lists above. They are 2, 2, 3, 1 and 0. Their sum is 8. Every time you add an ordinary undirected edge, you append one neighbor to each of two lists. Starting with empty lists, this proves that the sum of the degrees equals twice the edge count, whatever shape the drawing takes.

A useful consequence follows from parity. The even degrees already sum to an even number. The odd degrees must also sum to an even number, which requires an even number of odd-degree vertices. A report of exactly three courtyards of odd degree is evidence that something went wrong.

Change the rules to one-way gates and each arrow contributes one outgoing entry at its tail and one incoming entry at its head. Sum outgoing counts alone to get the number of arrows. The route back from D to A now needs its own check.

## Reopen the paths one at a time

Five rooms P through T begin isolated. Each row opens one two-way corridor. Track both the total degree and the number of **components**, the separate groups within which every pair can reach one another. Predict when a corridor will leave the group count unchanged.

| Corridor | Degree sum | Groups | What changed |
| --- | --- | --- | --- |
| P to Q | 2 | 4 | P and Q join. |
| R to S | 4 | 3 | A second pair forms. |
| Q to R | 6 | 2 | The two pairs merge. |
| P to S | 8 | 2 | A second route closes a cycle. |
| S to T | 10 | 1 | The isolated room joins. |

Five edges give ten ends. To check whether the building would remain connected after closing a corridor, erase it and try the marking procedure. Removing P to S leaves a chain through Q and R. Removing S to T isolates T. Both actions remove two ends, with very different consequences.

## A map inferred from counts

A planner has a report for six courtyards. It lists degree 2 for each. Review the reasoning about an undirected network.

1. There are twelve edge ends altogether.
2. There must be six edges.
3. Starting at any courtyard, we can therefore reach all five others.

### Feedback

1. Six lists of length two contain twelve entries. Isolated vertices would have contributed zero.
2. Dividing by two correctly pairs the two ends of each edge.
3. **First error.** Draw two disconnected triangles. Each vertex still has degree two and the total is still six edges. A single hexagon has the same counts and different reachability.

## Connect a festival with the fewest extra paths

The open two-way paths are AB, BC, CA, DE, FG and GH. The festival uses every letter from A to I. Give a smallest set of new edges that permits travel between every pair. Prove your set is minimal. How does the answer change if C to D opens first as a one-way path and all new construction must still be two-way?

### Hint

Circle the reachable groups. Count how many circles a single new two-way edge can merge. For the last question, consider how to return from D to C.

### Solution

The groups are ABC, DE, FGH and I. Each new edge reduces the count by at most one, so at least three are necessary. CD, EF and HI achieve that bound.

With the extra arrow, three still suffice. To see why two cannot succeed, collapse each of the original four groups to a point. Two new two-way links alone leave at least two connected groups. The lone arrow can only cross between them in one direction. A traveler on its receiving side could never use it to get back. The lower bound survives even though some journeys became easier.
