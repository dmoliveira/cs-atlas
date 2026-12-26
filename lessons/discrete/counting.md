# How many cases must a test suite cover?

A form has three languages, two themes and four font sizes. The team wants to test every configuration once. A colleague adds 3, 2 and 4 and budgets nine runs. Another multiplies and gets 24. Before choosing, describe a single test. If a test needs one choice from every category, a configuration is a tuple, and the structure of that tuple determines how to count.

## Build a tree of choices

Begin with one empty configuration. Draw three branches, one per language. Each branch has two children for the themes. Six partial choices now exist. Give each partial choice four possible sizes and count the leaves. The product `3 × 2 × 4 = 24` follows because every partial configuration at a given depth has the same number of children.

The product rule does not require the choices themselves to be identical on every branch. A route planner might offer three different onward destinations from each of two stations. The six routes still split into two groups of three. What matters is how many continuations each prefix has.

Suppose one language lacks the largest size in either theme. Two languages still contribute `2 × 2 × 4 = 16` complete choices. The restricted language contributes `1 × 2 × 3 = 6`. Add the two counts because the groups are disjoint. The new total is 22. Multiplying by four across every branch would include configurations that cannot exist.

## Decide whether order and repetition matter

Assign three distinct jobs to five volunteers, one job per person. Choose the coordinator in five ways, then a recorder in four, then a reviewer in three. There are 60 assignments. Exchanging the coordinator and recorder changes the result even if the same people participate.

Now choose a committee of three without distinct roles. Each committee appears six times among the assignments because its three people can fill the three roles in `3 × 2 × 1` orders. Dividing 60 by 6 gives 10 committees. Division is justified because every committee was counted the same number of times.

If people could hold multiple roles, there would be five choices at every stage and 125 assignments. Dividing that by six would make no sense. The assignment where one person holds all three roles has only one distinct ordering. Always identify the copies you intend to remove before dividing.

## Count valid two-character tags

Use the characters A, B and 7. Repetition is allowed, but a valid tag must contain at least one letter. Partition the space by its first character so that no tag appears in two rows.

| First character | Allowed endings | Tags produced | Running count |
| --- | --- | --- | --- |
| A | A, B, 7 | AA, AB, A7 | 3 |
| B | A, B, 7 | BA, BB, B7 | 6 |
| 7 | A, B | 7A, 7B | 8 |

A second method counts all nine strings and subtracts the only tag with no letters, 77. This is **counting by complement**. It works particularly well when avoiding a property is easier to describe than meeting it.

For a tag of length five there are `3⁵` possible strings. Exactly one consists entirely of digits under this alphabet. A valid tag count of 242 should follow even though drawing all 243 leaves would take time.

## Two paths to the same pair

A team has four people. Two must be chosen for an unordered review pair. Nobody may review alone.

1. Choose the first person in four ways.
2. Choose the second in three ways.
3. There are twelve distinct review pairs.

### Feedback

1. Naming a first person is a useful intermediate counting device, even when the final pair has no order.
2. Three people remain after the first selection. This gives twelve ordered selections.
3. **First error.** Each unordered pair occurs twice. Ana then Rui and Rui then Ana describe the same pair. Divide twelve by two to obtain six.

## Count schedules with a forbidden transition

A screen shows one of three colors at each of four time slots. Adjacent slots cannot have the same color. How many schedules are possible? How many of them end with the same color they started with? Explain why fixing the first color is safe.

### Hint

With the first color fixed, inspect the third slot. If it matches the first, can the fourth return to the first immediately? If it differs, how many choices at the second slot made this possible?

### Solution

There are three choices for the first slot and two after each chosen color. That gives `3 × 2³ = 24` schedules. To return to a fixed starting color A, the second slot can be either B or C. The third must differ from the second and from A, leaving exactly one choice. The final A is forced. The two schedules are ABCA and ACBA.

Every color has the same restrictions, so the other two starting colors each contribute another two schedules. Six schedules return to their starting color. As a check, the remaining 18 finish elsewhere. If one color had a special restriction, the symmetry argument would need to be revisited.
