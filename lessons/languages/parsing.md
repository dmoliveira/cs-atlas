# Why does a calculator return 14 on one screen and 20 on another?

Both calculators receive the same tokens for `2 + 3 * 4`. One evaluates operators from left to right. The other groups multiplication before addition. The scanner has done its job in both cases. Which design choice determines the meaning of the expression, and how can you represent that decision before evaluating anything?

## Use a grammar to choose a tree

An **abstract syntax tree** represents the operations an expression requests. Leaves hold literals or names. An internal node holds an operator with one child for each operand. A root addition with left leaf 2 and right subtree 3 times 4 gives fourteen. A root multiplication with left subtree 2 plus 3 and right leaf 4 gives twenty. The sequence of printed tokens alone does not tell a parser which tree to choose without rules for grouping.

Here is a small grammar. Quoted symbols are literal tokens. A pair of braces means repeat zero or more times. A vertical bar separates alternatives. The scanner for this language must recognize all the punctuation shown.

~~~text
expression = term { ("+" | "-") term }
term       = atom { "*" atom }
atom       = number | "(" expression ")"
~~~

An expression collects whole terms. Each term collects whole atoms joined by multiplication. This structure gives multiplication higher **precedence** because the multiplication tree is completed within a term before addition combines it with another term. Parentheses allow an entire expression to act as a single atom, temporarily changing that grouping.

## Choose the grouping of repeated operators

Precedence resolves interactions between different levels. **Associativity** decides how operators at the same level group. For subtraction use left association. Begin with the first term, then combine the tree built so far with the next term whenever another minus appears. The text `10 - 3 - 2` becomes (10 − 3) − 2 = 5. Right grouping would give 10 − (3 − 2) = 9.

~~~text
parseExpression()
  tree = parseTerm()
  while next token is plus or minus
    op = consume()
    right = parseTerm()
    tree = node(op, tree, right)
  return tree
~~~

A recursive descent parser can use a function for each grammar rule. Inside parseAtom, an opening parenthesis leads to another call to parseExpression followed by a required closing parenthesis. Each nested call must consume input or report a failure. At the outermost level require the end of input. Otherwise a valid prefix such as 12 could conceal a stray closing parenthesis or another number.

The tree can be evaluated, translated into instructions or inspected for errors. Keeping parsing distinct from evaluation lets you show students the chosen structure even when an expression contains unknown variable values.

## Parse a nested arithmetic expression

Use `8 - 2 * (3 + 1)`. The tree below is built from the inside of each completed operation toward the root. In the table, the notation mul(a,b) is one node whose left and right children are a and b.

| Completed part | Tree created | Value if evaluated |
| --- | --- | --- |
| Inner expression | add(3,1) | 4 |
| Parenthesized atom | Same add node | 4 |
| Product term | mul(2,add(3,1)) | 8 |
| Outer subtraction | sub(8,mul(2,add(3,1))) | 0 |

The parentheses affect the tree shape without requiring an arithmetic instruction of their own. Remove them and the expression becomes 8 − 2 × 3 + 1. Multiplication still binds first, and left grouping of subtraction and addition gives (8 − 6) + 1 = 3.

## A convincing partial result

A student parser receives the token sequence number 4, plus, number 5, number 6. The grammar has no implicit multiplication.

1. The initial expression can build add(4,5) before encountering the final number.
2. Since that partial tree evaluates to nine, the entire input is valid.
3. The calculator may safely ignore the last token.

### Feedback

1. The expression procedure can finish a valid prefix. Its caller must still check where parsing stopped.
2. **First error.** Parsing the entire input requires consuming every token. A second number directly after 5 is outside the grammar.
3. Ignoring the final number could silently change a user’s intended calculation. Highlight its source position and explain that an operator or the end of input was expected.

## Make exponentiation group to the right

Extend the grammar with a power operator written `^` that binds more tightly than multiplication and associates to the right. Build the tree and calculate `2 * 3 ^ 2 ^ 2`. Use a second expression to demonstrate that right and left grouping can produce different answers. Assume only nonnegative integer exponents.

### Hint

Insert a rule between term and atom. An optional suffix can call the same power rule for its right operand after consuming the operator.

### Solution

~~~text
term  = power { "*" power }
power = atom [ "^" power ]
~~~

Square brackets here mean an optional part. The recursive call consumes the rest of a power chain as the right operand. The requested tree is mul(2,pow(3,pow(2,2))). Its value is 2 × 3⁴ = 162. This particular chain would also give 162 under left grouping because (3²)² = 3⁴.

Use `2 ^ 3 ^ 2` to expose the difference. Right grouping gives 2⁹ = 512, while left grouping gives (2³)² = 64. This second test distinguishes parsers that the first example cannot.
