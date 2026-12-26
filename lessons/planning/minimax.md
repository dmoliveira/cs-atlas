# Should you choose a move that could win nine points or one that guarantees four?

In a two-player decision game, the first player chooses a route and the second player decides which gate on that route opens. One route offers terminal scores of 3 or 9. The other offers 4 or 5. The highest visible leaf is nine, but the opponent controls whether that leaf will ever be reached. Which quantity can the first player actually guarantee?

## Define whose score appears on the leaves

Use a finite alternating tree with perfect information, deterministic actions and zero-sum payoffs. Scores are always written from the first player’s perspective. A gain of five to that player is a loss of five to the other. Call the first player MAX and the opponent MIN. A terminal node already has its final score.

At a MAX node the player can choose any legal child, so its value is the greatest child value. At a MIN node the opponent chooses the least favorable child, so its value is the smallest. Work backward from the leaves. In the opening example, the first route has value min(3, 9) = 3. The second has value min(4, 5) = 4. MAX can guarantee four by choosing the second route.

This **minimax** interpretation uses the opponent’s ability and objective. If a gate were chosen by a fair random mechanism, the expected values would be six and 4.5, changing the preferred route. A node’s type expresses who or what chooses the successor. A diagram with unlabeled decision makers is an incomplete model.

## Explain why the recursion gives a guarantee

~~~js
function minimax(tree, maximizing) {
  if (typeof tree === 'number') return tree
  const scores = tree.map(child => minimax(child, !maximizing))
  return maximizing ? Math.max(...scores) : Math.min(...scores)
}
~~~

~~~try
// Raise the largest leaf from nine to ninety. Does the chosen move change? Then raise the smallest leaf instead.
const tree = [[3, 9], [4, 5]]
console.log(tree.map(reply => minimax(reply, false)))
console.log(minimax(tree, true))
~~~

Represent each leaf by a number and every decision by a nonempty array of children. A leaf’s guarantee is its written payoff. Assume the child values correctly describe all shorter games. At a MAX node the player can choose a child attaining the largest guarantee. At a MIN node the opponent can force the smallest of the child values, so promising anything larger would be unjustified. This induction covers a finite game tree.

The number of leaves can grow exponentially with depth. If every decision has b actions and there are d levels, a full tree has bᵈ leaves. A practical search may stop early and substitute an evaluation function. That changes the interpretation. The backed-up score is now based on estimates, and an unseen reply just beyond the cutoff can overturn the result.

## Back up a tree with three decisions

MAX chooses L or R. MIN then chooses one of two subgames. In each subgame MAX makes the last choice between two leaf scores. Compute the values of the subgames first and track which consequence limits each root action.

| Node | Chooser | Child scores | Value |
| --- | --- | --- | --- |
| L1 | MAX | 4, 8 | 8 |
| L2 | MAX | 3, 5 | 5 |
| R1 | MAX | 6, 7 | 7 |
| R2 | MAX | 2, 9 | 9 |
| L | MIN | 8, 5 | 5 |
| R | MIN | 7, 9 | 7 |
| Root | MAX | 5, 7 | 7 |

The optimal line begins with R. A minimizing reply selects R1, where MAX can take seven. If MIN instead selects R2, MAX can take nine. A complete strategy specifies what MAX will do after either reply, even though the principal line contains only one of them.

## An average over an adversary

A student evaluates the opening two-route example by averaging the scores within each route.

1. The two averages are 6 and 4.5.
2. These averages describe what MAX can guarantee against a minimizing opponent.
3. The best guaranteed route is therefore the one containing nine.

### Feedback

1. The arithmetic means are correct. They would describe expected outcomes under equally likely gate choices.
2. **First error.** The opponent has a choice and wants to reduce MAX’s payoff. Use the smaller score in each pair for the stated game.
3. The nine-point route also allows the opponent to force three. The four-point guarantee on the second route is stronger.

## Save work with a bound

Evaluate the original two-level tree with one additional root move. MAX examines actions A, B and C in that order. Each leads to a MIN node whose leaf values, read left to right, are A = [6, 8, 7], B = [4, 100, 90] and C = [9, 7, 8]. Show where a branch can be skipped when only the best root move and its value are required. How many leaves are inspected, and why is the result independent of the skipped values?

### Hint

Once A has supplied a guaranteed score, a MIN node can only stay at or below the smallest child it has already seen. Compare that bound with the guarantee at the root.

### Solution

A needs all three leaves and returns six. At B the first observed leaf is four. MIN can already force at most four, and inspecting further leaves could only lower that minimum. MAX has six available, so the rest of B cannot change the root decision.

C initially shows nine, then seven. Neither excludes an improvement over six, so inspect the final eight. C returns seven and wins. The search inspected 3 + 1 + 3 = 7 of nine leaves. This is an alpha-beta cutoff. It preserves the root result even though B’s exact value need not have been established.
