# Can a visitor find the timetable with the styles turned off?

A workshop page looks clear on a large screen. The schedule is in a bold box, the room number appears in blue and a bright rectangle says “Save session”. With styles disabled the page becomes a string of anonymous lines. How can the document itself communicate where to go, what belongs together and which controls do something?

## Turn the reading order into a tree

Start with the order a visitor should encounter the information. A site header identifies the event. The main content introduces the workshop and contains a schedule. Each session has a time, a destination and an action. Indent the elements to show which pieces have the same parent.

~~~html
<header><a href="/">Open workshop</a></header>
<main>
  <h1>Build a weather station</h1>
  <section>
    <h2>Morning schedule</h2>
    <ul>
      <li>
        <time datetime="09:30">9.30 am</time>
        <a href="#sensors">Choose a sensor</a>
        <button type="button">Save sensor session</button>
      </li>
    </ul>
  </section>
  <h2 id="sensors">Choose a sensor</h2>
  <p>Meet in the electronics studio.</p>
</main>
~~~

The browser represents the parsed document as a tree called the **Document Object Model**, or DOM. Elements, text and comments can be different kinds of nodes. The list has one direct element child, the list item. Its descendants also include the time, link and button. Indentation can produce whitespace text nodes, so counting every node and counting elements may give different totals.

The heading levels communicate that two topics belong under the workshop title. Someone scanning headings can find the schedule. A navigation tool that lists links can present “Choose a sensor” out of context and still give a useful clue about the destination.

## Give navigation and actions different controls

A link with an href provides a destination. Following the link in this example moves to the element with the matching id. A button describes an action on the page. The browser supplies keyboard focus and activation behavior. Saving a session still requires application code. Choosing a button gives that code a control people already know how to operate.

Check an interactive element’s **accessible name**, the label exposed to assistive software. A button with visible words usually gets its name from those words. A row of identical “Save” buttons can be hard to distinguish when heard in a list. Including the session name makes the intended action clearer. If you include a decorative icon beside the text, make sure it does not add a second confusing label.

Read the document without the visual styling, use Tab to visit controls and activate each with a keyboard. These checks reveal lost structure and awkward order. Testing with actual assistive technology adds evidence that a visual inspection alone cannot supply.

## Inspect a second document by hand

A study page contains a main element. Inside are one h1 and one ordered list. The list contains two list items. Each item contains a link and a paragraph. Ignore text nodes. Predict the direct child count and the full descendant count for each selected element.

| Selected element | Direct children | All descendants | How to count |
| --- | --- | --- | --- |
| First link | 0 | 0 | Only words inside |
| First list item | 2 | 2 | Link and paragraph |
| Ordered list | 2 | 6 | Two items plus four nested elements |
| Main | 2 | 8 | Heading, list and its six descendants |

A selector such as `main > a` would find no links in this tree because the greater-than sign demands a direct child. The selector `main a` reaches both. Use the distinction to diagnose a style that works on a flat prototype and disappears when you group related information in a list.

## A clickable drawing

A classmate wants to replace “Save sensor session” with a star inside a plain span that has only a click listener.

1. The star can be styled to look like the existing button.
2. Matching its appearance automatically gives the span the same keyboard behavior and role.
3. A successful mouse click completes the interaction test.

### Feedback

1. CSS can make the two elements look very similar. Appearance is only one observation about the control.
2. **First error.** A plain span with a click listener lacks the native button’s keyboard and role behavior. Retain the button, give it a useful name and style its contents.
3. A mouse test covers one path. Also check the keyboard route, the accessible name, the focus indicator and the change announced after activation.

## Mark up a reading list with two kinds of action

A library card needs a title that opens the book page, a short author line and a control that toggles whether the book is saved. Sketch the markup for one item. How will you distinguish the saved state without relying on color? What should happen to focus after the user toggles the state?

### Hint

Put navigation and the local action beside each other. Give the toggle a stable name and expose whether it is pressed.

### Solution

~~~html
<li>
  <h2><a href="/books/river">The River Map</a></h2>
  <p>By Ada Lin</p>
  <button type="button" aria-pressed="false">
    Save The River Map
  </button>
  <span>Available to save</span>
</li>
~~~

Place the item inside a list under the page heading. The link and button are separate focus stops. On a successful toggle, set the pressed state to true and change the adjacent text to “Saved”. Keep the button name stable and focus on the same button so the action can be reversed. If saving fails, keep the earlier state and display a clear error near the control.
