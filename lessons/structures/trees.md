# How much work can one comparison save?

A library files numbered repair tickets. A volunteer looks for ticket 37 without reading every entry. The first folder says 50 and points to two smaller collections. What must be true about every ticket in those collections before the volunteer can safely ignore one whole side? A label on the first folder alone cannot justify that shortcut.

## Make a promise about entire subtrees

A binary tree consists of a root node and up to two children per node. Each child is itself the root of a smaller tree. A **binary search tree** with unique keys promises that all keys in the left subtree are less than the current key and all keys in the right subtree are greater. The promise applies again at every node. In this library a repeat ticket number updates its existing record.

Insert 50, 30, 70, 20, 40, 35 and 45 in that order. At each comparison take the required branch until you reach an empty link. For 35 the route is left at 50, right at 30 and left at 40. The last comparison only tells you 35 is below 40. The earlier turns also require it to be greater than 30 and less than 50.

~~~text
        50
       /  \
     30    70
    /  \
   20  40
      /  \
     35  45
~~~

Search for 37. The route reaches 35 and then an empty right link. Every discarded branch was excluded by a comparison. That empty link is therefore evidence of absence and also tells you exactly where a new 37 could go.

## Measure height separately from size

Seven tickets can form a tree with just three occupied levels if you choose a median root and repeat the choice on each side. They can also form a chain seven nodes long if you insert distinct keys in increasing order into an ordinary unbalanced tree. Both structures obey the search rule.

~~~js
function lookup(root, wanted) {
  let node = root
  while (node) {
    if (node.key === wanted) return node
    node = wanted < node.key ? node.left : node.right
  }
  return null
}
~~~

~~~try
// Move the smaller key to the right child. What does the search report about a key that is still present?
const tree = { key: 5, left: { key: 2 }, right: { key: 9 } }
console.log(lookup(tree, 2), lookup(tree, 7))
~~~

Each iteration visits one level. The height controls the worst search cost. If every split keeps the larger side around half the remaining size, repeated halving gives logarithmic depth. The chain gives linear depth. Balanced tree designs do extra work during updates to limit how uneven the structure can become.

A different way to use the same promise is to visit the left subtree, then the root, then the right subtree. This **inorder traversal** emits sorted keys because the two recursively sorted lists belong entirely on opposite sides of the root.

## Find the first ticket at or above a threshold

Using the library tree, find the smallest key at least 36. Keep a candidate when a key qualifies, but try its left subtree in case something smaller also qualifies. A key below the threshold rules out its whole left side.

| Visit | Qualifies? | Candidate | Next move |
| --- | --- | --- | --- |
| 50 | Yes | 50 | Left to 30 |
| 30 | No | 50 | Right to 40 |
| 40 | Yes | 40 | Left to 35 |
| 35 | No | 40 | Right to empty |
| Empty | Search ends | 40 | Return candidate |

An unsuccessful exact lookup for 36 could only report absence. Retaining a candidate turns the same path into a useful range query. Check by sorting the keys. They read 20, 30, 35, 40, 45, 50, 70. If the threshold were 71, no candidate would ever be recorded.

## A deceptively legal child

A tree has root 20. Its left child is 10 and the right child of 10 is 25.

1. The edge from 20 to its left child obeys 10 < 20.
2. The edge from 10 to its right child obeys 25 > 10.
3. These comparisons establish that the whole tree is a valid search tree.

### Feedback

1. The first comparison is correct. Every descendant on that same side must also be below 20.
2. The immediate right-child rule is satisfied. This node also inherited a bound from the root.
3. **First error.** The key 25 is in the left subtree of 20 and violates its upper bound. A search for 25 would turn right at the root and miss the stored key.

## Remove a ticket with two children

Delete ticket 30 from the original library tree. Replace it with the smallest key in its right subtree, moving the complete record. Describe each changed link, give the new inorder sequence and justify why the replacement preserves both bounds. How would you handle a right child of the replacement in its old position?

### Hint

Starting at 40, follow left children until none remains. The node found there cannot have a left child, which makes removing its old occurrence simpler.

### Solution

The smallest key in the right subtree of 30 is 35. Move the record for 35 into the old 30 position. The link from 40 to its left child becomes empty in this example. The replacement has 20 on its left and 40 with right child 45 on its right. The sorted sequence becomes 20, 35, 40, 45, 50, 70.

All old left keys were below 30 and hence below 35. Every remaining right key exceeds 35 by the minimum choice and uniqueness. The replacement also stays below 50. If the old minimum had a right child, reconnect its parent to that child to preserve the intervening keys.
