# Why does a ticket machine say 123 when it owes you 15?

A passenger types 12 into a form. The machine adds a fee of 3. The receipt displays 123. Repeating the test with a passenger who enters 4 gives 43. These results are consistent enough to tell us something. The machine is joining characters where the designer expected addition.

## Ask what a value means to the operation

In JavaScript, `12` is a number and `"12"` is a string containing two characters. Both can look like 12 on a display. Use `typeof` to ask the language which kind of value it is handling. The result of `typeof "12"` is `"string"`. The result of `typeof 12` is `"number"`.

The plus operator has two common jobs. With two numbers it adds. With a string and a number, it converts the number to text and joins the strings. So `"12" + 3` gives `"123"`. Multiplication follows different rules. The expression `"12" * 3` produces 36 because multiplication tries a numeric conversion. A passing multiplication test therefore tells you little about how the next addition will behave.

~~~js
const typed = "12"
const fee = 3
const joined = typed + fee
const charged = Number(typed) + fee
~~~

~~~try
// Replace the typed text with "004". Which operation keeps the leading zeros? Check both values and types.
console.log(joined, typeof joined)
console.log(charged, typeof charged)
~~~

The call `Number(typed)` produces a number for the outer addition. It leaves the original text available for a helpful error message or for a comparison with the input format.

## Convert once and check the contract

Suppose the machine sells from 1 through 12 tickets per order. Write this contract down before choosing a conversion. Do you accept spaces? A leading zero? Scientific notation? The conversion function accepts more spellings than a ticket office might want.

Start with a clear policy. Trim spaces at either end. Accept only a nonempty sequence of decimal digits, including leading zeros. Then convert and check the range. The expression `/^[0-9]+$/` is a pattern. The anchors require a match across the entire input, the brackets permit a decimal digit and the plus requires at least one digit.

~~~js
function tickets(text) {
  const clean = text.trim()
  if (!/^[0-9]+$/.test(clean)) return null
  const n = Number(clean)
  if (n < 1 || n > 12) return null
  return n
}
~~~

~~~try
// Add inputs with a decimal point and a leading zero. Which pass the spelling check but fail the range check?
console.log([" 7 ", "0", "12", "13", "+2"].map(tickets))
~~~

Here `null` means “no accepted count”. The caller must check for it before doing arithmetic. In JavaScript, adding a number to `null` can produce an ordinary number and conceal the failure. A conversion policy is useful only if the next piece of code respects its result.

## Follow five entries through the same machine

Assume the values arrive as strings. The last column explains why a value is accepted or where it leaves the computation.

| Input text | Cleaned text | Returned value | Decision |
| --- | --- | --- | --- |
| Two spaces | Empty | null | At least one digit is required. |
| 03 | 03 | 3 | Leading zeros are permitted. |
| 2.0 | 2.0 | null | A decimal point violates the format rule. |
| 13 | 13 | null | The number exceeds the order limit. |
| 1e1 | 1e1 | null | Exponent notation is outside the agreed format. |

A different design could accept 2.0 and 1e1. Both describe whole numeric values. The important distinction is between checking the spelling of an input and checking the value it represents. Once converted, 03 and 3 have the same numeric value, so any decision that depends on the spelling needs to happen first.

## Why did an empty field become an order?

A developer wants a quantity field where zero is valid but leaving the field blank is an error. They use `Number(text)` on a string containing only spaces.

1. Converting the whitespace gives the number zero.
2. Zero passes a check for nonnegative whole numbers.
3. Passing that check proves the user entered a quantity.

### Feedback

1. This is a real JavaScript conversion rule. Try the expression on a blank string and on a string containing the digit zero.
2. Zero really is a nonnegative integer. The problem lies in what the developer concludes from the test.
3. **First error.** Conversion erased the evidence of an empty input. Check trimmed text for emptiness before converting it so an explicit zero can still be distinguished.

## Keep an identifier intact

A library scans a four-digit shelf code and a quantity into two text fields. The shelf code can begin with zero. The quantity must be an integer from 1 through 99 written using digits. Write a function that returns the shelf code and the total price at 7 credits per item, or `null` on failure. Explain how to handle the pair `"0042"` and `"03"`.

### Hint

Decide which field is a label and which supports arithmetic. The pattern `[0-9]{4}` means exactly four digits when anchored at both ends.

### Solution

~~~js
function order(shelf, quantity) {
  if (!/^[0-9]{4}$/.test(shelf)) return null
  if (!/^[0-9]+$/.test(quantity)) return null
  const count = Number(quantity)
  if (count < 1 || count > 99) return null
  return [shelf, count * 7]
}
~~~

~~~try
// Try a quantity of "007" and a shelf of "007". Explain why the same characters play different roles.
console.log(order("0007", "3"))
console.log(order("7", "3"))
~~~

The result is `["0042", 21]`. Converting the shelf label would lose two zeros and change the label printed on the receipt. A shelf of `"42"` fails the format check even though its numeric value would be the same. A quantity of `"00"` passes the spelling check and fails the range check.
