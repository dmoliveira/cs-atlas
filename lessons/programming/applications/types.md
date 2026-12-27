# Can you tell a missing ticket count from zero?

A ticket counter receives a string from a form. A zero means the passenger explicitly reported no trips. An empty box means the passenger has supplied no count yet. Both can lead to the number zero if the program converts the text too early.

Take the text `" 04 "`. The spaces come from copying a value into the form. Removing them leaves two characters. If the field records a trip count, the number four is the useful value. If the same text represents a route label, `"04"` and `"4"` could identify different routes. The conversion has to depend on the question being asked.

For a count, agree on a small grammar. Accept one or more decimal digits after trimming whitespace. Allow leading zeros. Reject signs, letters, separators, decimal points and an empty string. Keep the allowed range between 0 and 99. This policy is deliberately narrower than JavaScript’s general number syntax.

~~~js
const text = " 04 "
const digits = text.trim()
const valid = /^[0-9]+$/.test(digits)
const count = valid ? Number(digits) : null
~~~

The pattern starts at the beginning of the string and ends at its end. The character range accepts a single ASCII digit. The plus after the range requires one or more such characters. A string with a space inside the digits fails because the pattern needs an uninterrupted sequence.

Try the same conversion with `"4.0"`. It has a perfectly ordinary numeric interpretation. It still fails the agreed grammar. Decide whether you want to accept such forms before you write the validation code. A later change to the policy should change the tests too.

### Predict

How many of these six entries pass the stated count policy? The inputs are `"0"`, `" 09 "`, `"1e1"`, `"5.0"`, `"100"` and `""`.

### Hint

Apply the digit rule first. Then check whether the surviving numbers fit in the allowed range.

### Answer

**2**. The first two strings represent 0 and 9. The next two contain a letter or punctuation. The string 100 contains only digits but is above the limit. The final string has no digits.

## Find the source of an unexpected total

A clerk enters counts of two and five for separate days. The application displays 25 trips. The evidence fits a program that uses `+` while the values are still strings. The operation joins the characters, producing `"25"`.

~~~js
const monday = "2"
const tuesday = "5"
const wrong = Number(monday + tuesday)
const right = Number(monday) + Number(tuesday)
~~~

Both results have type number. Their paths are different. In the first expression the program joins two strings, then interprets the joined string as a number. Once it has produced 25, the original boundary is gone. The same text could have come from the single entry `"25"`.

A type check at the end of the calculation would miss this. Inspect values immediately before the first addition. The expression `typeof monday` returns `"string"`. A good logging statement shows the value and its type together. If you only print the value, a string of digits can look just like a number.

The fare policy adds another complication. Even correct numeric values must be grouped by day. Two and five trips priced at three credits give daily totals of 6 and 12 after capping. The weekly total is 18. A single call with seven trips would produce 12. A test should check the type conversion and grouping in separate examples so that the cause of a failure is clear.

### Predict

The form sends `"3"` and `"4"`. Enter the result of converting their joined text to a number, followed by the result of converting each separately and adding. Use a comma between the two results.

### Hint

Use the parentheses to decide which operation sees the strings. Trace the string value before applying any numeric conversion.

### Answer

**34, 7**. The joined text is `"34"` and converts to 34. Separately converted inputs give 3 + 4 = 7. Both results are numbers, so a final type check cannot distinguish them.

## Read a trip count at the boundary

Write `readTrips(text)` using the decimal policy above. Return an integer for a valid string. Return `null` for a missing value, an invalid spelling, an out-of-range count or an input that is already a number. A zero count returns the number zero.

Run the starter on the empty string and on the exponent notation. Identify which check has been performed too late.

### Starter

~~~js
function readTrips(text) {
  const count = Number(text)
  if (!Number.isInteger(count)) return null
  return count
}
~~~

### Test cases

~~~json
[
  [["0"],0],
  [[" 09 "],9],
  [["99"],99],
  [["100"],null],
  [["  "],null],
  [["4.0"],null],
  [["1e1"],null],
  [[3],null]
]
~~~

### Hint

Check the input type before calling `trim`. Check the spelling before converting the trimmed text.

### Solution

~~~js
function readTrips(text) {
  if (typeof text !== "string") return null
  const digits = text.trim()
  if (!/^[0-9]+$/.test(digits)) return null
  const count = Number(digits)
  return count <= 99 ? count : null
}
~~~

The pattern rejects the empty string and excludes the minus sign, so the parsed number cannot be negative. The final test enforces the upper limit. A valid spelling with many leading zeros can still represent a small count.

The caller should use `count === null` to detect failure. A shortcut such as `if (!count)` also catches zero because zero is false in a Boolean context. Keep the valid zero case as a regression test.

Try `"007"` and then `"7 0"` in a console. The first should become seven and the second should fail. The boundary between accepting text and doing arithmetic is a good place to report exactly what the input rule requires.

## Find what a validator can safely forget

An operator copies trip counts from a text file into a form. Some entries are padded with leading zeros. A second import uses a decimal point. A third file stores numbers as JSON values instead of strings.

The form contract accepts only trimmed strings of decimal digits, with a value from zero through ninety-nine. The converted integer is used for arithmetic. The original spelling can be retained separately for a human audit.

JavaScript's number conversion makes all four inputs below equal to seven. Try evaluating them using the stricter reader. The output will tell you which spellings are allowed and which values must be rejected before conversion.

This is a small experiment in information loss. After conversion to a number, the program cannot recover whether the original was a string or a number, or whether the string contained punctuation. Validation has to inspect the input before discarding that information.

### Inputs

~~~json
[
  ["Plain digits",["7"]],
  ["Padded text",[" 007 "]],
  ["Decimal notation",["7.0"]],
  ["Already a number",[7]]
]
~~~

### Predict

How many entries are accepted by the form?

### Hint

Check the input type, the spelling after trimming and the range. All three must pass.

### Answer

**2**. The first two entries satisfy the grammar and give the same count. The decimal spelling has punctuation, and the last entry arrives with the wrong type.

### Observations

~~~json
[
  [7,"A single decimal digit is a valid string in range."],
  [7,"Trimming leaves three digits. Leading zeros are allowed."],
  [null,"The decimal point is outside the accepted grammar."],
  [null,"The reader requires a string, even when the numeric value is in range."]
]
~~~

### Transfer

An import receives the values `"0"`, `""` and `"000"`. A developer filters results using `if (count)`. Which entries would disappear, and how can the developer keep exactly the valid counts?

### Worked solution

The reader returns zero, null and zero. All three are falsy, so the condition drops every entry. Use `count !== null` to keep the first and third. A genuine report of zero trips might be essential when counting how many people completed a survey.
