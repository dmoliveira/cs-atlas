# Can a value outlive the name that created it?

A drawing program has a function that constructs a palette and returns it. After the call finishes, the debugger no longer shows the function’s local variable. The caller can still edit the colors. In a second experiment, two open windows unexpectedly change together when the editor replaces one color. What survived the call, and how many palettes actually exist?

## Draw the names and objects on different sides

The **scope** of a name tells you which places in the source code can use that name to refer to a particular binding. The **lifetime** of an object concerns the period during execution when the object exists and can be used according to the language rules. A name in a small region of source code can give another part of the program access to a longer-lived object.

~~~js
function newPalette() {
  const colors = ['gray', 'blue']
  return colors
}

const left = newPalette()
const right = left
right[0] = 'gold'
~~~

~~~try
// Change right to a new array made with [...left]. Predict which names still show the gold color.
console.log(left, right, left === right)
~~~

Draw one box for the array. Inside the call, the binding named colors refers to it. The returned value lets left refer to the very same box. Assigning left to right creates another reference. Replacing the first element through right changes the array that left also reaches. Both windows now show gold and blue.

The local name colors cannot be used by the caller. That is a scope fact. The array remains reachable through left and right. That is a fact about the object graph during execution. Calling newPalette a second time would create a second array, even though both calls use the same local spelling.

## Compare a copy with a captured binding

Copying with `const copy = [...left]` creates a new outer array. Because the entries here are immutable strings, changing a slot in the copy leaves the original palette intact. If each entry were a mutable object describing a color, the new array would initially contain references to those same color objects. A shallow copy separates the containers and can leave their contents shared.

A function can also retain access to a local binding from the surrounding call. This combination of a function and its surrounding lexical environment is a **closure**.

~~~js
function makeCounter() {
  let value = 0
  return () => ++value
}
const a = makeCounter()
const b = makeCounter()
const readings = [a(), a(), b(), a()]
~~~

~~~try
// Replace the second makeCounter() call with a reference to a. Will the third reading start at one?
console.log(readings)
~~~

Each call to makeCounter creates a fresh binding. The readings are 1, 2, 1 and 3. The returned functions continue to access their own bindings. In a garbage-collected language, unreachable objects may be reclaimed later. Losing a local name is no reliable schedule for releasing a file or another external resource. Such resources need an explicit owner and cleanup rule.

## Trace a shallow copy of a collection

Start with `const x = [{level: 1}]`. Use boxes X and Y for outer arrays and P and Q for inner records. Record the level visible through each name. The table uses plain assignment syntax.

| Operation | x sees | y sees | Shared record? |
| --- | --- | --- | --- |
| Create x | 1 | Absent | Only X points to P |
| const y = [...x] | 1 | 1 | X and Y point to P |
| y[0].level = 4 | 4 | 4 | P was changed |
| y[0] = {level: 8} | 4 | 8 | Y now points to Q |
| x[0].level = 6 | 6 | 8 | Only P changes |

To verify the diagram in a console, compare `x === y` and `x[0] === y[0]` immediately after the copy. The first is false and the second is true. Repeat after replacing the element in y. The two inner references now differ as well.

## The scope argument

A teammate reviews newPalette and predicts the caller’s behavior.

1. After the call, the caller cannot directly use the function’s local name `colors`.
2. The value returned by `newPalette()` is a reference to the array it created.
3. Once the local name goes out of scope the array is destroyed, making `left[0]` invalid.

### Feedback

1. The declaration lies inside the function. That determines where its spelling resolves to this binding.
2. Returning the reference gives `left` a way to reach the very array the function created.
3. **First error.** The caller still holds the reference. `left` and `right` reach one array, so the write through `right` also makes `left[0]` read gold. Scope alone does not determine object lifetime.

## Make an independent editing draft

An application stores `[{name: 'Ink', rgb: [1, 2, 3]}]`. A draft editor may change both a name and any channel of the rgb array. Produce a copy that allows both changes without affecting the saved data. State which assumptions about the record shape make your solution sufficient. Design a test that would catch a shallow copy of just the records.

### Hint

Trace every path the editor might mutate. Count the separate mutable containers along the path from the outer array to a color channel.

### Solution

~~~js
function draftOf(palette) {
  return palette.map(color => ({ name: color.name, rgb: [...color.rgb] }))
}
~~~

~~~try
// Remove the spread copy of rgb and use color.rgb directly. Which change crosses the draft boundary now?
const original = [{ name: 'fern', rgb: [0, 150, 40] }]
const draft = draftOf(original)
draft[0].rgb[1] = 10
draft[0].name = 'pine'
console.log(original, draft)
~~~

The mapping creates a new outer array and a fresh record for every color. Each spread creates a new channel array. The name is a string and the channels are numbers, so no deeper mutable data remain in this specified shape.

Create a draft, rename its first record and change its first red channel to 99. Verify the saved name is still Ink and its first channel is still 1. Copying only the records would pass the name test and fail the channel test. If future records contain nested metadata, review the copy policy for that new path too.
