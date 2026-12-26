# Who pays at the boundary?

A museum charges 12 credits for admission. Children under six enter free. Students aged six and above pay 8. A parent asks what happens when a five-year-old brings a student card. Both descriptions sound relevant. Turning policy into a program forces you to settle which cases overlap and which rule has priority.

## Separate the question from the action

A comparison produces one of two Boolean values, `true` or `false`. A branch uses that result to choose a path. Write the question out loud before translating it. “Has not reached the sixth birthday” becomes `age < 6` when age is measured in completed years. On the sixth birthday the comparison becomes false.

~~~js
const age = 5
const hasCard = true
let price = 12
if (age < 6) {
  price = 0
} else if (hasCard) {
  price = 8
}
~~~

~~~try
// Keep the card and change the age from five to six. Which rule sets the price now?
console.log("Price", price)
~~~

The starting price covers everyone for whom neither discount applies. When the first question succeeds, the program executes the free-entry block and skips the rest of the chain. When it fails, the student question gets a turn. Under the stated policy a card can matter only after the age check has failed.

Write a second, independent `if` in place of `else if` and trace the same input. The second check now runs even after the price was set to zero. It replaces the free ticket with an eight-credit one. Each comparison still reports a truthful fact. The mistake lies in how the actions fit together.

## Test where the decision changes

Imagine age as a number line and put a mark at 6. For whole years the immediately adjacent cases are 5 and 7. Include 6 itself because that is where `<` and `<=` disagree. A suite containing only ages 2 and 30 cannot tell those operators apart.

The card is a second dimension. Hold age fixed while changing the card, then hold the card fixed while changing age. That lets you identify which condition caused a change. For a child aged five, toggling the card should have no effect. At six it should change the price by four.

One assumption still needs attention. This program expects a valid nonnegative whole number. A value of −1 also passes the “under six” comparison. Decide how invalid input is handled before applying a discount. Otherwise an input error becomes a perfectly ordinary free ticket.

## Read a decision table for a delivery fee

A shop offers free delivery on any order of at least 50 credits. For smaller orders, members pay 2 and everyone else pays 6. A row records the path taken, including questions the program never needs to ask.

| Order | Member | First successful rule | Fee |
| --- | --- | --- | --- |
| 49 | No | Neither discount applies | 6 |
| 49 | Yes | The order is small and membership applies | 2 |
| 50 | No | The order reaches the free threshold | 0 |
| 50 | Yes | Free delivery takes priority over membership | 0 |
| 51 | Yes | The first comparison still succeeds | 0 |

Compare the two rows for 49 to check membership. Compare 49 and 50 for a nonmember to isolate the threshold. The last row protects against an implementation that checks equality with 50 instead of allowing all larger orders.

## A scholarship rule under review

A student qualifies with a score of at least 80 **and** a submitted application. Review this proposed evaluation for a score of 80 and a missing application.

1. The score test is true because 80 reaches the minimum.
2. Since one requirement has passed, the conjunction is true.
3. Award the scholarship.

### Feedback

1. The comparison is inclusive. Exactly 80 passes the score test.
2. **First error.** A conjunction requires both inputs to be true. With a missing application the second input is false, so the combined condition is false.
3. The award is wrong, but the mistake occurred while combining the requirements. Recompute that result before acting on it.

## Build a rule that cannot charge twice

A locker is free for the first 30 minutes. From minute 31 through minute 90 it costs 3 credits. After minute 90 it costs 7 credits. Members receive a discount of 2 on any positive fee. Inputs are nonnegative whole minutes and a Boolean membership flag. Write the rules and name four durations that distinguish the bands.

### Hint

Select exactly one base fee. Apply the membership adjustment in a separate pass because it can apply to either paid band.

### Solution

~~~js
const minutes = 91
const member = true
let fee = 0
if (minutes > 90) {
  fee = 7
} else if (minutes > 30) {
  fee = 3
}
if (member && fee > 0) {
  fee = fee - 2
}
~~~

~~~try
// Try 90 and 91 minutes with the same membership. How much does one extra minute change the fee?
console.log("Fee", fee)
~~~

At 30, 31, 90 and 91 minutes the ordinary fees are 0, 3, 3 and 7. Members pay 0, 1, 1 and 5. Checking the longest stay first is essential here. If `minutes > 30` came first, a 91-minute stay would enter that block and skip the higher fee. An equivalent ascending chain could test upper bounds using `<=` instead.
