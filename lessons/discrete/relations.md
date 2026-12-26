# When can a timetable be read backwards?

A university issues each lab group one room for Monday afternoon. Two groups may share a large room and one room is kept spare. The timetable answers “Where should group C go?” A colleague proposes swapping the two columns to answer “Which group should I call about this room?” Decide when that would give a single reliable answer.

## State the two sets before writing the pairs

Let the **domain**, the allowed input set, be {A, B, C}. Let the **codomain**, the declared output set, be {101, 102, 103}. A relation from groups to rooms is a selection of ordered pairs from all nine possibilities. In a pair (A, 101), the first position has a different job from the second. Even if both sets used numbers, reversing the pair would change the question.

Consider the relation {(A, 101), (B, 102), (C, 101)}. To decide if it describes a **function**, point to each allowed input in turn. Does it occur in at least one pair? Does it have at most one distinct output? Together these tests mean exactly one. All three groups pass. Seeing room 101 twice is harmless for this test.

An empty row in a spreadsheet can hide two meanings. A group might be outside the domain for this session, or the timetable might be incomplete. Write down the official roster separately. A scan for duplicate assignments can catch conflicting outputs while completely missing an absent group.

## Ask two different questions about the reverse direction

The outputs actually used make up the **image**. Here it is {101, 102}. A function is **onto**, or surjective, if its image fills the codomain. An unused room prevents that. A function is **one-to-one**, or injective, if distinct inputs always receive distinct outputs. Sharing 101 prevents that.

Now reverse every pair. Room 101 has two possible groups. Room 103 has none. An injective original function would rule out multiple answers and a surjective one would rule out missing answers. With both properties, the function is a **bijection** and its reverse is a function on the whole codomain.

Restricting the codomain to the used rooms can fix the missing-answer problem. It does nothing to separate A and C. A useful alternative is to change what a reverse lookup returns. Give every room its set of assigned groups. The empty set is a perfectly definite output for 103. This new function answers a different, often better, administrative question.

## Audit a set of badge assignments

Four members K, L, M and N need exactly one badge apiece from {7, 8, 9, 10}. Begin with the pairs K7, L7, M9. Each edit applies to the row above. Track which defects disappear.

| Edit | Every member has one? | Shared badges | Unused badges |
| --- | --- | --- | --- |
| Initial list | No, N missing | 7 | 8 and 10 |
| Add N10 | Yes | 7 | 8 |
| Add L8 | No, L has two | 7 | None |
| Remove L7 | Yes | None | None |

After the last edit, test a round trip. L maps to 8 and 8 leads back to L. The same is true of K, M and N. Checking only that all badges are in use would have approved the third row too soon. The forward assignment must first be a function.

## An unreliable test for uniqueness

A student is checking the pairs (a, 2), (b, 2), (c, 3) with domain {a, b, c} and codomain {2, 3}.

1. Since 2 occurs twice, the forward relation fails the function test.
2. Deleting (b, 2) will cure the repetition.
3. The remaining pairs now define a function on the given domain.

### Feedback

1. **First error.** The repeated value is in the output position. Every input has exactly one output. The repetition shows a failure of injectivity.
2. Deletion removes the repeated output but loses the only assignment for b. The proposed repair damages a valid function.
3. With b still in the domain, the remaining relation has a missing input. Check the roster again before classifying it.

## Recover a label through two lookups

A sensor table f sends P to 4, Q to 6 and R to 8. A second table g sends 4 and 8 to East, and 6 to West. Treat the listed values as the entire input and output sets for each table. Write the pairs of the composite g after f. Can you recover a sensor from a region? Prove whether any choice of a replacement g with the same two output labels could make recovery unique for all three sensors.

### Hint

Follow each sensor through both tables. Imagine reserving a distinct output label for each sensor in turn.

### Solution

The pairs are (P, East), (Q, West) and (R, East). Both regions occur, so this composite is onto. East leaves P and R indistinguishable. A rule that always picks P would return the wrong sensor on a trip beginning at R.

To make the composite injective, P and Q would need different labels. This uses both available labels. Whichever one R receives, it shares a label with a previous sensor. This counting argument excludes every possible replacement table. A third label could fix the problem here because the first lookup already keeps all three intermediate numbers distinct.
