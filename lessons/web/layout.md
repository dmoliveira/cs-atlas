# When should three columns become two?

A study dashboard shows course cards in a row. A card needs about 220 pixels to fit its sample code comfortably, and neighboring cards need a 16-pixel gap. A tablet has room for three cards until a learner opens a side panel. The screen size has stayed the same. What width should the layout actually use when making its decision?

## Work inward from the available space

Start at the container that holds the cards. Let W be its **content width** after accounting for its own padding and borders. Each of k columns needs at least m pixels. Only adjacent pairs need a gap, so k columns create k − 1 gaps of width g. The row fits when the following inequality holds.

~~~text
k × m + (k − 1) × g ≤ W
k × (m + g) ≤ W + g
k ≤ (W + g) / (m + g)
~~~

Use the largest whole number that satisfies this bound when enough cards are available. At W = 720, m = 220 and g = 16, three cards need 692 pixels. The remaining 28 pixels can be shared equally. At W = 680, three would overflow, so two cards share 664 pixels after their single gap is removed.

If W falls below the desired minimum, even one card cannot fit at that width. Decide what may shrink. Ordinary text can wrap. A long unbroken identifier may need an explicit wrapping rule. A diagram may need a narrower presentation. A minimum that makes the entire page scroll sideways can hide the very data it was meant to protect.

## Translate the constraint into CSS

~~~css
.courses {
  display: grid;
  gap: 16px;
  grid-template-columns:
    repeat(auto-fit, minmax(min(100%, 220px), 1fr));
}
.course {
  min-width: 0;
  overflow-wrap: anywhere;
  box-sizing: border-box;
}
~~~

The repeated track pattern allows the grid to choose how many columns fit. The inner minimum lets one card shrink below 220 pixels in a narrow container. The flexible upper limit distributes remaining width, and auto-fit collapses unused repeated tracks when there are fewer cards than available positions.

Box sizing matters when you reason about a stated width. Under content-box sizing, a declared width describes the content and horizontal padding and borders add to the outside size. With border-box sizing those extras fit inside the declared width. Margins remain outside in either case. Measure the actual content area before calculating the width available to titles.

A layout can pass the calculation and still be difficult to read. Zoom the text, try a long translation and tab through the links. A visible keyboard outline needs space too. Check the reading order when the cards wrap to a new row.

## Shrink a dashboard one element at a time

The outer dashboard is 960 pixels wide including 24 pixels of padding on both sides and no borders. A side panel, when present, takes 220 pixels plus a 20-pixel separation. Use the same card sizes and assume at least four cards.

| Change | Grid width | Columns | Width per card |
| --- | --- | --- | --- |
| Panel closed | 912 | 3 | 880 / 3 ≈ 293.3 |
| Panel open | 672 | 2 | 656 / 2 = 328 |
| Dashboard shrinks to 760, panel open | 472 | 2 | 456 / 2 = 228 |
| Dashboard shrinks to 720, panel open | 432 | 1 | 432 |

Opening the panel at the original size makes each card wider because a whole column disappears. Check the switch from two to one. Two minimum cards and one gap require 456 pixels. The last row falls short even though the browser window itself is much wider than that threshold.

## Unexplained horizontal scrolling

A designer fits three fixed cards into a 700-pixel content area with two 20-pixel gaps. Each card has width 220px, content-box sizing, 10 pixels of padding on each side and no border.

1. Each card occupies 220 pixels including its padding.
2. The three cards and gaps occupy exactly 700 pixels.
3. Any overflow must come from the text.

### Feedback

1. **First error.** Content-box sizing leaves padding outside the declared width. Each card occupies 220 + 10 + 10 = 240 pixels.
2. The actual total is 3 × 240 + 40 = 760 pixels. The layout is already 60 pixels too wide before any content is measured.
3. Fix or account for the outer widths first. Border-box sizing would make the declared widths include the padding, leaving 200 pixels for the content of each card.

## Find the failure just below a breakpoint

A gallery needs four equal tracks, each at least 168 pixels wide, with 12-pixel gaps. Its enclosing panel has 18 pixels of horizontal padding on each side and a one-pixel border on each side. Find the smallest outer panel width that fits four tracks. Compute the track count and width one pixel below that threshold if the grid can reflow. Give a test that would catch a layout tied only to the viewport.

### Hint

First find the width the grid itself needs. Add the padding and both borders only after counting the three gaps.

### Solution

The content needs 4 × 168 + 3 × 12 = 708 pixels. The surrounding panel adds 36 pixels of padding and two pixels of border, so the threshold is 746 pixels. At outer width 745 the content width is 707. Four tracks no longer fit. Three tracks share 707 − 24 = 683 pixels, about 227.7 each.

Hold the browser width fixed and change an adjacent panel so the gallery crosses from 746 to 745. Confirm that the row loses a column and the page stays within its width. Repeat with long text and check that every focusable item is reachable.
