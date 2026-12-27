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

## Keep diagnostic positions stable when a comment changes

A student writes a calculator expression containing an unfamiliar character. The editor uses the scanner’s integer result to underline that character. If scanning succeeds, it uses the returned half-open spans to highlight individual tokens.

Start with a four-character line. The third character is an at sign. Replacing it with a hash introduces a comment that consumes the rest of the line. The scanner can now finish even though the surviving expression ends with a plus operator.

Add a second line to supply an operand. A Unix newline occupies one position in the source. Every skipped character still counts toward the next token’s starting position. This lets the editor highlight the original text directly.

In the last run, an at sign appears just after a valid product on the second line. A scanner that accidentally kept the comment open across the newline would miss it.

### Inputs

~~~json
[
  ["Unknown character",["4+@2"]],
  ["Start a comment",["4+#2"]],
  ["Add a line",["4+#2\n6*7"]],
  ["Error after the product",["4+#2\n6*7@"]]
]
~~~

### Predict

Insert a single tab immediately before the six in the last run. At what index will the scanner report the at sign?

### Hint

Count the tab as one character even if the editor displays it as several columns.

### Answer

**9**. The insertion moves every character from the six onward one position to the right. The previous error at index eight moves to nine.

### Observations

~~~json
[
  [2,"The at sign is at index two. Scanning stops before the final digit."],
  [[["4",0,1],["+",1,2]],"The hash and the following digit are skipped. Checking whether the plus has a right operand belongs to the parser."],
  [[["4",0,1],["+",1,2],["6",5,6],["*",6,7],["7",7,8]],"The newline ends the comment. The first token on the second line starts at index five."],
  [8,"The new at sign is outside the comment. The scanner returns its absolute position."]
]
~~~

### Transfer

A formatter expands each tab to four spaces before scanning. The editor still highlights the original text. For the modified last run, what index does the formatter report and how should the editor recover the original location?

### Worked solution

The four spaces add three positions compared with one tab, so the formatter reports twelve. Subtract three for this tab to recover index nine. For general edits, record a mapping from positions in the expanded text back to the original source, or scan the original before formatting. Visual column numbers and source offsets serve different purposes.
