# How many badges should the conference print?

The robotics club sends a spreadsheet with 18 rows. The programming club sends another with 14. Four people appear on both lists, and one robotics member submitted twice. Ordering 32 badges wastes money. Subtracting four still leaves one extra. To compute the right number, decide what counts as one object before you count anything.

## Choose what makes two entries the same

A **set** records membership. It forgets the order in which members arrived and how many times they appeared. In the set of student numbers, writing {17, 42, 17} names the same set as {42, 17}. Its size, or cardinality, is two. A list of check-ins has a different purpose. The second appearance of 17 might be an important event.

For badges, use a stable student number. Names are risky identifiers. Two people can share one name and the same person can use a nickname on one form. State your assumption explicitly. Each person has exactly one number and each number belongs to one person. Without that assumption you can count numbers accurately and still print the wrong number of badges.

Let A and B be the sets of numbers after removing duplicate entries within each club. A has 17 elements and B has 14. Write `x ∈ A` to say that number x belongs to A. An element that belongs to both sets lies in the intersection, written `A ∩ B`. The union `A ∪ B` contains everyone who belongs to at least one club.

## Derive the correction for overlap

Divide the people into three disjoint regions. Thirteen are in A alone, four are in both, and ten are in B alone. The word disjoint means no person belongs to two of these regions. That lets you add their sizes directly to get 27.

Now look at the shorter calculation. Adding 17 and 14 counts each person in an exclusive region once and each person in the intersection twice. Removing one copy of the intersection leaves everybody counted exactly once.

~~~text
size(A ∪ B) = size(A) + size(B) − size(A ∩ B)
            = 17 + 14 − 4
            = 27
~~~

Two extreme cases help check the sign. If the clubs share nobody, the correction should be zero. If the smaller club is contained in the larger one, the answer should be the larger size. Adding the intersection would violate the second check.

## Compare access lists one person at a time

A lab has training records T = {2, 3, 5} and signed agreements S = {3, 4, 5}. Only someone in both sets can use a machine. The coordinator also wants to contact anyone missing exactly one requirement. Consider the universe of registered people U = {1, 2, 3, 4, 5}.

| Person | In T | In S | Action |
| --- | --- | --- | --- |
| 1 | No | No | Needs both steps. |
| 2 | Yes | No | Request the agreement. |
| 3 | Yes | Yes | Grant access. |
| 4 | No | Yes | Arrange training. |
| 5 | Yes | Yes | Grant access. |

The contact set is {2, 4}. This operation is called symmetric difference. Person 1 is missing requirements but falls outside the contact rule. Notice why U matters. You could never discover person 1 by examining the two completed lists alone. A complement such as “everyone without training” needs a specified population.

## A surprising mailing list

For clubs A and B, a volunteer wants everyone in A who is absent from B. They propose the following method.

1. Start with the union because it contains everyone who might be wanted.
2. Remove the intersection to leave exactly the people in A alone.
3. Send the message to everyone left.

### Feedback

1. Starting with a superset can work if a later operation removes every unwanted member.
2. **First error.** Removing the overlap from the union also leaves members of B alone. Start with A and remove every member of B, or remove all of B from the union.
3. Sending to the result would reach the wrong group. The set was already too large before the send step.

## Count people in three workshops

Attendance sets R, S and T have sizes 10, 9 and 8. Pairwise intersections have sizes 4, 3 and 2, and one person attended all three. Pairwise counts include that person. How many people attended at least one workshop? Explain your adjustment for the person in all three.

### Hint

Trace that one person through the sum of the individual sizes and the three subtractions. How many copies are left?

### Solution

Adding the three sizes gives 27 appearances. Subtracting 4, 3 and 2 leaves 18. A person in exactly two workshops contributed twice and lost one copy. The person in all three contributed three times and lost three copies, leaving zero. Add that person back once. The result is 19.

As a check, the counts belonging to exactly two workshops are 3, 2 and 1 after removing the shared person from each pair. Those six people account for twelve appearances. The triple member accounts for three more. That leaves twelve single-workshop attendees. The distinct total is 12 + 6 + 1 = 19.
