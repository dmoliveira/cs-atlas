# Why does the second click add two books?

A reading list has an Add button and a counter. The first click adds a book. The second adds two and the third adds four. A student suspects the mouse. You notice the page registers another click handler each time it redraws the counter. How can you trace the difference between a user gesture, a handler call and a change in application state?

## Give each piece of the interaction one job

An **event** reports something that happened, such as a button activation. A listener is a function registered to respond. The page may have several listeners for the same event. A listener can decide what the event means for the application, update the stored data and request a redraw. Keep the registration outside that redraw so repeated rendering leaves the number of listeners unchanged.

Consider a tiny list where the same title may be added more than once. Start with a button whose id is add and a paragraph whose id is count. Run the following script after those elements have been created.

~~~js
const add = document.querySelector('#add')
const label = document.querySelector('#count')
const books = []

function render() {
  label.textContent = String(books.length)
}

add.addEventListener('click', () => {
  books.push('City trees')
  render()
})
render()
~~~

The array holds the information the application needs. The label is a view of it. Calling render twice with the same array yields the same label. If the total were stored separately and changed in a second handler, deleting a title later could leave the list and the total disagreeing. Derive the count whenever you can.

## Follow the event through the document

A button may contain a small icon. A click on that icon can **bubble** from the element where it began through its ancestors. In a listener attached to the button, `event.target` can be the icon, while `event.currentTarget` identifies the button whose listener is running. A listener on the surrounding list can also see the click as it travels upward.

This makes delegation possible. Attach one listener to a stable parent and look for the closest relevant button to the original target. Check that it belongs to the parent and read a stable record identifier. Newly created list items can then use the same listener. If each child already handles the action, adding a delegated handler for the same work can duplicate the update.

The browser can also perform a default action such as following a link. Preventing a default action and stopping propagation solve different problems. Before changing either, log the event type, target, current listener and old and new state. The trace usually shows which behavior needs attention.

Try a small model of one click. List the handlers in the order the event reaches them. A handler that records a log entry should have no effect on the book count. A handler that adds the book should run once per gesture.

~~~js
function afterClick(handlers) {
  let added = 0
  for (const action of handlers) {
    if (action === 'add') added++
  }
  return added
}
~~~

~~~try
// The button and its parent both receive the click. Change the parent from logging to adding. What should the count be after one gesture?
const button = 'add'
const parent = 'log'
console.log(afterClick([button, parent]))
~~~

## Reproduce the doubling bug

An initial setup adds one listener. Each listener appends one book and registers a fresh anonymous listener on the same button during its callback. Assume each new listener first runs on the next click. Count the callbacks that run during each activation.

| Click | Listeners before | Books added | Total books | Listeners after |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 2 |
| 2 | 2 | 2 | 3 | 4 |
| 3 | 4 | 4 | 7 | 8 |
| 4 | 8 | 8 | 15 | 16 |

The user made four gestures and the application performed fifteen mutations. Each new anonymous function is a different listener. Move registration to a setup step that runs once, then repeat the four clicks. The expected counts become 1, 2, 3 and 4 even if the view is redrawn many times between clicks.

## A missing identifier

A delete button has a record id in `data-id`. Its child is an icon with no id. A listener attached directly to the button runs after a click on the icon.

1. The icon is the original target of the click.
2. The event bubbles up to the listener attached to the button.
3. By the time the listener runs, `event.target.dataset.id` must contain the button’s record ID.

### Feedback

1. The icon received the click in this example. Its parent button contains the record ID.
2. Bubbling lets the button handle a click that started inside it. The handler can read `currentTarget` to identify the button.
3. **First error.** The original target remains the icon, which has no record ID. Bubbling changes where the listener runs. In this directly attached handler use `event.currentTarget.dataset.id`.

## Keep two views in agreement

A study page lists saved lessons and displays their total in a header. Every lesson has one stable string id. Write a function that toggles an id in a set, then design a render rule for both the header and the lesson buttons. Trace toggles A, B, A, A. Explain what should happen after an extra render with no user action.

### Hint

Write down the members of the set after every toggle. Which pieces of visible information can you compute from membership alone?

### Solution

~~~js
function toggle(saved, id) {
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  return saved.size
}
~~~

~~~try
// Toggle the same book twice with another book in between. Predict both the count after each action and the final list.
const saved = new Set()
console.log(['A', 'B', 'A'].map(id => toggle(saved, id)))
console.log([...saved])
~~~

Starting from an empty set, the memberships are {A}, {A, B}, {B} and {B, A}. The totals are 1, 2, 1 and 2. After each toggle draw the header from `saved.size` and set each toggle button’s pressed state from `saved.has(id)`. Preserve a stable accessible name for each control.

An extra render reads the same set and must leave it unchanged. Test that property by rendering five times, then activating one control with the keyboard. Exactly one membership should change, and the visible total should match the number of pressed buttons.
