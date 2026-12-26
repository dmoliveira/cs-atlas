# Which variable does a function remember when it leaves home?

A game engine creates a scoring function for each player. Each function refers to a variable called bonus. Later a tournament manager calls one of the functions from a block where bonus has a different value. The score uses the player’s bonus. What rule made that happen, and can a future change to the player’s bonus affect a function that already exists?

## Follow the lexical environment outward

Under **lexical scope**, the source location of a name determines which declaration it refers to. Begin in the innermost region containing the use. If the name is absent, move outward through the surrounding regions where the code was defined. An inner declaration with the same spelling can shadow an outer one. The caller’s local variables need not be part of that chain.

~~~js
const bonus = 100

function makeScore(bonus) {
  return points => points + bonus
}

function tournament(score) {
  const bonus = 30
  return score(7)
}

const red = makeScore(4)
const blue = makeScore(9)
const totals = [tournament(red), tournament(blue)]
~~~

~~~try
// Change only the bonus inside tournament. Then change the argument used to create red. Which edit reaches the returned function?
console.log(totals)
~~~

The occurrence of bonus in the arrow function lies inside makeScore. Its nearest declaration is the parameter of makeScore. Calling the factory twice creates two different parameter bindings. The functions red and blue use 4 and 9 respectively. Calling tournament does not insert its bonus into their lexical surroundings. The two answers are 11 and 16.

You can mark lexical bindings on paper without running the program by drawing an arrow from every use to its declaration. To know which particular invocation supplies the value, also draw the runtime environments created by the calls.

## Distinguish a captured binding from a frozen value

A **closure** combines a function with access to the environment in which it was created. Several functions created during the same factory call may share a binding. A later update through one function can therefore change the result observed through another.

~~~js
function player(initial) {
  let bonus = initial
  return {
    score: points => points + bonus,
    increase: amount => { bonus += amount },
  }
}
~~~

~~~try
// Give two players equal starting bonuses. Increase one bonus and predict which scores will change.
const a = player(3)
const b = player(3)
a.increase(4)
console.log(a.score(10), b.score(10))
~~~

When `player(4)` returns, its local name cannot be used directly by the caller. Both returned methods can still access their shared binding. A second call to player creates a separate binding. Copying the first player object reference into a second variable, in contrast, gives both variables the same methods and state.

If you want a snapshot, create an independent binding containing the current numeric value before returning the callback. For an object, binding a second name to the same object would still allow its contents to change. The difference between binding identity and object identity is crucial when a callback runs long after registration.

## Trace two environments and an alias

Create `const a = player(2)`, `const b = player(5)` and `const alias = a`. Treat each call in the table as occurring after the row before it. Predict whether the other player will notice each increase.

| Call | A bonus | B bonus | Returned score |
| --- | --- | --- | --- |
| a.score(10) | 2 | 5 | 12 |
| alias.increase(3) | 5 | 5 | No score |
| b.increase(2) | 5 | 7 | No score |
| a.score(10) | 5 | 7 | 15 |
| alias.score(1) | 5 | 7 | 6 |
| b.score(1) | 5 | 7 | 8 |

After the second row both bonuses happen to equal five. The third row proves they remain independent bindings. The alias and a always use the same closure environment. Equal values at one instant tell you little about which future updates will be shared.

## A lookup based on the call stack

A student traces tournament(red) from the first example.

1. The call to tournament creates a local bonus equal to 30.
2. tournament calls red with the argument 7.
3. Red looks for bonus in its caller and therefore returns 37.

### Feedback

1. The local declaration is evaluated when tournament executes. That binding is accessible within its own lexical region.
2. The parameter score refers to the returned function red, and points receives 7.
3. **First error.** The function’s free name bonus resolves through makeScore’s environment. Red retains the binding initialized to 4, so the result is 11.

## Capture a value for each callback

A loop uses one mutable variable i initialized to zero outside the loop. For each i below three it pushes the function `() => i` into an array and then increments i. All callbacks run after the loop finishes. Predict their results, then give two ways to make them return 0, 1 and 2. Explain which binding each callback reaches in both repairs.

### Hint

Count the number of distinct bindings before counting functions. One repair can create an explicit local constant inside the loop body. The other can use a factory parameter.

### Solution

All three original functions reach the same binding. Its value is three by the time the callbacks run, so the result is [3, 3, 3].

~~~js
const captured = []
const manufactured = []
function remember(value) {
  return () => value
}
let i = 0
while (i < 3) {
  const snapshot = i
  captured.push(() => snapshot)
  manufactured.push(remember(i))
  i++
}
~~~

~~~try
// Change the first closure to return i directly. Which callbacks now read the final value from the loop?
console.log(captured.map(read => read()))
console.log(manufactured.map(read => read()))
~~~

Each entry into the loop body creates a new snapshot binding. Each call to remember creates a fresh parameter binding. Both arrays therefore contain three functions with independent numeric references, giving [0, 1, 2] when invoked afterward.
