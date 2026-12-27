# Locate a bad character after a comment

Extend the expression language with line comments. A hash marks the start of a comment that ends at the next newline or the end of the file. The tokenizer ignores spaces, newlines and comments, but each still occupies source positions.

Consider this input, with the first line ending in a single newline.

~~~text
20 + # tax
  7 * ?
~~~

The first line contains ten characters. Its newline occupies position ten. On the second line, positions eleven and twelve are spaces. The digit seven begins at position thirteen. The star is at fifteen and the question mark at seventeen.

The token for 20 spans [0, 2). The plus spans [3, 4). A parser will also receive seven and the star, then a lexical error for the question mark. Reporting the position as four because four tokens have already been emitted would highlight the wrong place.

It helps to keep the original source and a cursor into it. When scanning a comment, advance over the entire comment while leaving the source untouched. Later you can convert an absolute offset to a line and column by counting newlines and measuring the distance from the previous newline.

### Predict

Using one-based line and column numbers, where should the editor highlight the question mark? Enter line and column in order.

### Hint

Count the two spaces at the start of the second line. The question mark follows the spaces, the digit, another space, the star and one more space.

### Answer

**2, 7**. The error is on the second line. Six characters precede it on that line, so the column is seven.

## Preserve the gap between two numbers

Suppose a user enters 4, a comment and then 2 on the next line. If a preprocessor erases both the comment and its newline, the surviving characters might become 42. That is a single integer and the interpreter would silently accept it.

Scanning the original source instead gives two separate number tokens. The first ends as soon as the scanner encounters the hash. After skipping the comment, the scanner starts a fresh token on the next line. The parser then reports that an operator is missing before the second number.

This example separates two levels of error reporting. The tokenizer can recognize both integers without trouble. Only the grammar determines whether neighboring integers form a valid expression.

For an expression with a missing closing parenthesis, a parser can use the end offset of the source as the position of the expected token. That position may lie beyond the last emitted token when the line ends with a comment.

### Predict

The source contains 4, a hash, the letters ok, one newline and 2, with no spaces. What zero-based position begins the second number?

### Hint

Count the digit, hash, two letters and newline.

### Answer

**5**. The characters before 2 occupy offsets zero through four. The first token has already ended at the hash.

## Return a token stream with source spans

Write `scan(source)` for ASCII text with Unix newlines. Recognize runs of digits, single characters from +, *, ( and ), and skip spaces, tabs, newlines and hash comments. Return a list of [text, start, end] triples with zero-based half-open spans. On the first unknown character, return its position as an integer.

### Starter

~~~js
function scan(source) {
  return source.split(" ").filter(Boolean)
}
~~~

### Test cases

~~~json
[
  [["12 + 4"],[["12",0,2],["+",3,4],["4",5,6]]],
  [["20 + # tax\n  7 * ?"],17],
  [["4#ok\n2"],[["4",0,1],["2",5,6]]],
  [["(3*12)"],[["(",0,1],["3",1,2],["*",2,3],["12",3,5],[")",5,6]]],
  [["# ?"],[]],
  [["\t7.2"],2]
]
~~~

### Hint

Save the token’s start before consuming it. A comment can be skipped by moving the cursor up to the newline and letting the whitespace rule handle that newline.

### Solution

~~~js
function scan(source) {
  const result = []
  let i = 0
  while (i < source.length) {
    if (" \t\n".includes(source[i])) {
      i++
      continue
    }
    if (source[i] === "#") {
      while (i < source.length && source[i] !== "\n") i++
      continue
    }
    const start = i
    if (/[0-9]/.test(source[i])) {
      while (i < source.length && /[0-9]/.test(source[i])) i++
    } else if ("+*()".includes(source[i])) {
      i++
    } else {
      return i
    }
    result.push([source.slice(start, i), start, i])
  }
  return result
}
~~~

Each successful pass advances the cursor, including a comment that runs right to the end. Every emitted span can be used to recover the original characters with `slice`. The scan takes linear time in the length of the source.

Try passing the resulting text fields to the parser and retaining the two positions for each diagnostic. The parser can then point to a misplaced operator even when a long comment precedes it.
