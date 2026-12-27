# Recognize a number one character at a time

An expression editor should accept unsigned decimals such as 3, 3.5 and 0.25. Require at least one digit before a decimal point and at least one after it if present. A student types 12. and pauses. The editor can distinguish an incomplete number from a prefix that can never become a number by appending more characters.

Use five states. Start has consumed nothing. Whole has seen only digits. Point has just seen the first decimal point. Fraction has seen one or more digits after that point. Dead marks a rule violation.

~~~text
State       Digit      Dot       Other     Complete?
Start       Whole      Dead      Dead      no
Whole       Whole      Point     Dead      yes
Point       Fraction   Dead      Dead      no
Fraction    Fraction   Dead      Dead      yes
Dead        Dead       Dead      Dead      no
~~~

Follow 12.5 from left to right. The states are Whole, Whole, Point, Fraction. The third step temporarily loses acceptance, but one more digit restores it. For 12..5 the second dot enters Dead. Later digits cannot repair the misplaced dot.

When building the editor, use the accepting states to decide whether the number can be submitted now. Use the states that can still reach acceptance to decide whether to keep waiting for another character. A user who deletes a character changes the prefix, so recompute the state from that edited text.

### Predict

After typing 0., how many more characters are required at minimum to produce a complete number?

### Hint

Look for the shortest path from Point to either accepting state.

### Answer

**1**. One digit reaches Fraction. For example, 0.0 is complete.

## Decide whether a state can be removed

Both Whole and Fraction accept when the input ends. Could a smaller machine combine them? Append the same suffix .7 to each of the histories 3 and 3.5. The first produces 3.7, which is valid. The second produces 3.5.7, which is invalid.

This suffix distinguishes the two states. A deterministic machine that merged them would have to make the same decision for both continuations. At least one would be wrong.

Start and Point also look similar. Both reject an empty continuation and accept a single digit. Append 2.1 to the empty string and to 3. instead. The first is valid, while the second has two points. Dead can be distinguished from both by appending a digit, which can rescue either incomplete history.

These tests account for every pair. An empty suffix distinguishes an accepting state from a rejecting state. The other suffixes separate states within those groups. All five are reachable, so the complete machine needs at least five states under these rules.

### Predict

Can a machine replace Point and Dead with a single state and still classify every final string correctly? Answer yes or no.

### Hint

Compare what happens when you append 4 to the histories 3. and 3..

### Answer

**no**. The first history can become 3.4. The second cannot be repaired by appending a digit.

## Report whether the current token is ready

Implement `numberStatus(text)` for a whole candidate token. Return `"ready"` for an accepted decimal, `"waiting"` for an incomplete prefix that could still become valid, or `"invalid"` for a prefix that cannot. Use only ASCII digits and the dot. The empty string is waiting.

### Starter

~~~js
function numberStatus(text) {
  return text === "" ? "waiting" : "ready"
}
~~~

### Test cases

~~~json
[
  [[""],"waiting"],
  [["0"],"ready"],
  [["003.20"],"ready"],
  [["12."],"waiting"],
  [[".5"],"invalid"],
  [["1.2.3"],"invalid"],
  [["7 "],"invalid"]
]
~~~

### Hint

Store one state. A digit starts or continues a whole number unless you have already crossed the point. A dot is legal only in Whole.

### Solution

~~~js
function numberStatus(text) {
  let state = "start"
  for (const ch of text) {
    if (ch >= "0" && ch <= "9") {
      state = state === "start" || state === "whole" ? "whole" : "fraction"
    } else if (ch === "." && state === "whole") {
      state = "point"
    } else {
      return "invalid"
    }
  }
  return state === "start" || state === "point" ? "waiting" : "ready"
}
~~~

An invalid transition can return immediately because every transition from Dead would stay there. All other states are represented explicitly. The work grows with the number of characters, and the state fits in a fixed amount of memory.

The interpreter’s core grammar uses integers. When experimenting with this decimal extension, check the lexical rule independently before deciding how the evaluator should handle fractional results.
