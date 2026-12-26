# Why does a compiler need to know where a word ends?

A calculator receives the text `rate12 >= 30`. The author expects a name, a comparison and a number. A naive character-by-character reader produces letters, two single digits, two punctuation marks and two more digits. How can a compiler turn the sequence into useful units while preserving enough information to point to an error later?

## Define a miniature lexical language

A **token** describes a category and a specific occurrence in the input. The original slice of text is its lexeme. The token for 30 might have kind number, lexeme “30”, numeric value 30 and a source interval. Keeping the interval allows an error message to highlight the actual characters even after spaces have been discarded.

Give this teaching language precise rules. An identifier starts with an ASCII letter and can continue with ASCII letters or decimal digits. A number is one or more decimal digits. The operators are +, >, >= and =. Spaces and tabs separate tokens but produce none. Every other character is an error. Count source positions from zero and use half-open intervals [start, end).

At each position choose the longest valid token beginning there. This **maximal munch** rule turns rate12 into one identifier and >= into a single comparison. It cannot combine characters separated by whitespace. The text `> =` therefore gives two tokens. Whether that token sequence makes a legal expression is a later question for the parser.

## Advance the cursor on every successful branch

~~~js
function tokens(source) {
  let i = 0
  const out = []
  while (i < source.length) {
    if (/[ \t]/.test(source[i])) { i++; continue }
    const start = i
    let kind
    if (/[A-Za-z]/.test(source[i])) {
      kind = 'name'
      while (i < source.length && /[A-Za-z0-9]/.test(source[i])) i++
    } else if (/[0-9]/.test(source[i])) {
      kind = 'number'
      while (i < source.length && /[0-9]/.test(source[i])) i++
    } else if ('+>='.includes(source[i])) {
      kind = 'operator'
      i += source.startsWith('>=', i) ? 2 : 1
    } else throw new Error('Unexpected character at ' + i)
    out.push({ kind, text: source.slice(start, i), start, end: i })
  }
  return out
}
~~~

~~~try
// Insert a space between the greater-than and equals signs. How do token count and source ranges change?
console.log(tokens('n2 >= 15'))
~~~

The punctuation branch checks the two-character alternative before taking one character. The number and name loops stop at the first character outside their category, leaving that character for the next iteration. Every pass advances or reports an error, which rules out an infinite loop on unexpected input.

This scanner retains numeric text. Converting it later lets a compiler diagnose an unsupported range separately from a malformed token. Source positions here count JavaScript string units, which agree with character positions for the accepted ASCII alphabet. A language with a wider alphabet would need to specify its position convention for editors and diagnostics.

## Preserve positions across ignored spaces

Scan `a9 >= 120+7`. The blanks occur at positions two and five. Write the exclusive end of each token, then check that taking the corresponding slice reproduces the exact text.

| Kind | Text | Start | End | Why it stops |
| --- | --- | --- | --- | --- |
| Name | a9 | 0 | 2 | Space follows |
| Operator | >= | 3 | 5 | Longest operator |
| Number | 120 | 6 | 9 | Plus follows |
| Operator | + | 9 | 10 | Single symbol |
| Number | 7 | 10 | 11 | End of input |

The final end equals the length of the input. The token lengths add to nine because the two spaces were skipped. If the last character were an unsupported symbol, the correct error position would still be ten, even though there are only four earlier tokens.

## The keyword hidden inside a name

The language is extended with a reserved word `if`. A student checks for that prefix before scanning an identifier.

1. Any occurrence of the letters `if` at the beginning of a candidate name must be a separate token.
2. The first two letters of `ifReady` spell `if`.
3. Emit a keyword followed by an identifier named `Ready`.

### Feedback

1. **First error.** The longest valid identifier can extend beyond a keyword prefix. First scan all permitted name characters, then compare the entire spelling against the reserved words.
2. The prefix comparison succeeds, but the following uppercase R is also a legal identifier character. The token boundary has not been reached.
3. This split follows the earlier prefix rule. The correct token is one identifier named `ifReady`. In `if Ready`, a space would end the first candidate and make it a keyword.

## Introduce decimals without swallowing a range operator

Add the operator `..` for ranges and decimal numbers that require at least one digit on both sides of a single decimal point. Give the tokens and positions for `3..12.5`. Explain how much lookahead is needed after a run of digits. Decide what happens to `7.` when a bare point is illegal, and give a test for a range followed by a whole number.

### Hint

After the whole-number digits, inspect both the next character and the one after it before consuming a decimal point.

### Solution

The tokens are number 3 at [0, 1), range operator .. at [1, 3) and decimal 12.5 at [3, 7). Consume a decimal point as part of a number only if a digit immediately follows. Seeing a second point instead leaves the range operator for the punctuation branch.

For `7.` the scanner emits 7, then reports the unsupported single point at position one. A test such as `10..20` should yield exactly three tokens, with the two-character range at [2, 4). Also test `10.2..20` to verify that a completed fractional part can be followed by a range.
