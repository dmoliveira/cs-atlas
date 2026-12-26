# Can you reconstruct yesterday’s balance?

A club lends out portable chargers. At opening time there are 12 on the shelf. A student takes three, another returns one, and the display now says 10. The organizer wants two numbers at closing time. How many are available, and how many fewer are there than at opening time? The display alone cannot answer the second question. Work out what the program has to remember before writing any arithmetic.

## Draw the state before you change it

A value is a piece of information such as the number 12. A name gives the program a way to retrieve a value later. At a particular moment the collection of current bindings between names and values is part of the program’s **state**. Draw two columns headed “name” and “current value”. Each time you encounter a declaration, add a row. Each time a name is reassigned, replace its entry.

~~~js
const opening = 12
let available = opening
available = available - 3
available = available + 1
const missing = opening - available
~~~

~~~try
// Change the return from one charger to four. Predict which count will become negative and explain what that sign means.
console.log("Opening", opening)
console.log("Available", available)
console.log("Missing", missing)
~~~

The first line binds `opening` to 12. The keyword `const` prevents reassignment of that name. The second line reads 12 from `opening` and gives `available` that numeric value. The keyword `let` permits reassignment. At this point two rows happen to contain the same number. There is no instruction to keep those rows in sync.

Read the third line from the inside out. Evaluate the expression on the right using the current state. Temporarily hold the result, 9. Only then replace the value in the row named on the left. If you read the line as a mathematical claim that a number equals itself minus three, it looks impossible. As an instruction describing two moments in time, it makes sense.

## Decide which facts deserve their own names

At closing time, `opening` still holds 12, `available` holds 10 and `missing` holds 2. Ask what this last number means. Three chargers left the shelf and one came back. A difference of two describes the **net change**. It cannot tell you how many individual loans happened. A single loan of two would produce the same closing state.

Suppose you also need the total number lent. Keep a separate counter that increases on each loan and stays unchanged on a return. Choosing the right state begins with the questions the program must answer. An extra name costs little here. Recovering events you never recorded may be impossible.

For numbers in this example, copying a value gives an independent snapshot. Later you will see that two names can refer to the same mutable object. The test to ask then is whether an operation replaces a binding or changes the object it refers to.

## Transfer supplies between two rooms

Room A starts with 9 cables and room B with 4. Move 3 from A to B and then 2 back. Cover the next row and predict both counts. The transfer amount stays fixed during each pair of updates.

| Operation | A | B | Why the numbers changed |
| --- | --- | --- | --- |
| Open | 9 | 4 | There are 13 cables in total. |
| Remove 3 from A | 6 | 4 | Three cables are in transit. |
| Deliver 3 to B | 6 | 7 | The receiving room gains the same three. |
| Remove 2 from B | 6 | 5 | Two are now in transit. |
| Deliver 2 to A | 8 | 5 | Both transfers are complete. |

Adding the columns after each complete transfer gives 13. This is an **invariant**, a fact that must hold at specified points in the computation. Checking it halfway through a transfer would raise a false alarm unless you also counted the cables in transit.

## Did the snapshot change?

A classmate traces `let a = 5`, `let b = a`, then `a = a + 2`. Which step first goes wrong?

1. After the first declaration, a holds 5.
2. Reading a for the second declaration gives b the value 5.
3. The last assignment raises both a and b to 7.

### Feedback

1. The literal 5 gives a its initial value. No other names have been introduced.
2. The right side reads the value that a has at this moment. This correctly creates a second binding.
3. **First error.** Only a is assigned on the last line. The final rows are a = 7 and b = 5. An extra assignment to b would be required to update its snapshot.

## Swap the two scores

A scoreboard has `home = 14` and `away = 9`, but the teams are shown on the wrong sides. Exchange the values using one temporary name. Explain why assigning `home = away` followed by `away = home` fails. Give a test that would accidentally let the broken version pass.

### Hint

After the first assignment in the broken version, point to the place where 14 is stored. Save that value before overwriting it.

### Solution

~~~js
let home = 14
let away = 9
const previousHome = home
home = away
away = previousHome
~~~

~~~try
// What happens if the final assignment reads from home instead of previousHome? Try it, then restore the swap.
console.log(home, away)
~~~

The temporary name preserves 14 while the two display names briefly both hold 9. The final assignment restores 14 on the away side. The broken version reads the new 9 a second time and produces two nines. Equal starting scores hide that fault. Test a pair of unequal scores and check both positions, then repeat the swap and verify that the original pair returns.
