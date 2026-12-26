# A study plan for eight terms

Use the [curriculum](https://dmoliveira.github.io/cs-atlas/#/curriculum) to select a year and open its schedule. The lessons introduce the ideas. The extended readings, practice and project work take most of the study time. For a five-week course, work on two lessons each week for the first three weeks. Use the fourth week to build and the fifth to test and present. Move ahead when you can explain a result and reproduce it on a fresh input.

## What to bring

Begin with a browser, a text editor and a notebook. A page with a script tag is enough to try the first JavaScript examples. Later projects use a language of your choice, a local SQL database and version control. Embedded exercises work in simulation. No hardware purchase is required.

| Term | First five weeks | Next five weeks | Final five weeks | Evidence to keep |
| --- | --- | --- | --- | --- |
| 1 | Programming | Discrete math | Digital logic | A tested function, a graph proof and an adder truth table |
| 2 | Data structures | Algorithms | Web engineering | A history model, a search comparison and a keyboard-friendly planner |
| 3 | Architecture | Systems programming | Operating systems | Instruction traces, a record decoder and scheduler timelines |
| 4 | Networks | Databases | Software design | Packet traces, consistent loans and module contracts |
| 5 | Linear algebra | Probability | Signals | An editor, queue statistics and a sampling experiment |
| 6 | Languages | Concurrent systems | Machine learning | Syntax trees, a retry timeline and a held-out comparison |
| 7 | Advanced algorithms | Graphics | Embedded systems | A recurrence proof, a rendered scene and controller traces |
| 8 | Performance | AI planning | Engineering capstone | Matched runs, a route planner and a public demonstration |

## Following a project through the years

Choose a [guided path](https://dmoliveira.github.io/cs-atlas/#/paths) and download the [workbook](https://dmoliveira.github.io/cs-atlas/workbook.pdf). Each four-page section follows one project. Fill in the boxes in a PDF viewer with form support and save your own copy, or print the pages and sketch on the grid. Use **Get worksheet** for an editable Markdown version of just your path. Neither file sends your answers to the site.

Try the [weather station](https://dmoliveira.github.io/cs-atlas/#/path/weather/1). First, trace changes to a reading. Keep the original unit next to every number. Then decode a packet, compare sampling frequencies and design a controller that avoids switching on every small fluctuation.

1. Open the two linked lessons, solve their checks and return via the stage link. Existing lesson completions count here.
2. Write your prediction before running the lab. Use **Open lab with these settings** to reproduce the scenario, then change one setting at a time.
3. Enter the prediction on the path page to check it. The progress bar counts two lesson checks and one prediction at each of four stages. Bookmarking a path will reopen its first unfinished stage. A link to a numbered stage always opens that specific stage.
4. Give your partner just the inputs and the assumption you changed. Compare results and revise the final project. Share a clean copy with personal details removed.

## Using a term challenge

Open the [eight challenges](https://dmoliveira.github.io/cs-atlas/#/terms) and select your term. Download its JSON dataset and make a working copy. Before reading a hint, predict the answer to each of the three questions on paper. Label the rows, units and assumptions you used. Write a small program or spreadsheet that reproduces one result. Change one input, predict the difference and run the experiment again.

The three checks record progress in this browser. Your final deliverable and extension are for peer review. Include the original data, your changed input and an explanation of what changed. If a classmate cannot reproduce the result, compare the first point at which your traces differ. Use the [glossary](https://dmoliveira.github.io/cs-atlas/#/glossary) to check terminology and bookmark terms for another pass.

## A sample week in the algorithms course

Use the week on [binary search](https://dmoliveira.github.io/cs-atlas/#/lesson/bisection) as a pattern.

1. **Predict.** Draw sorted keys 1, 3, 5, 7, 9, 11, 13. Trace a search for 12. Write down the inclusive bounds before each comparison.
2. **Study.** Read the worked example and use the course’s MIT reading to investigate search costs. Explain why sorted input is part of the contract.
3. **Experiment.** In the [lab](https://dmoliveira.github.io/cs-atlas/#/lab/search), try 12 and then 13. Explain why the diagram uses a longer list than your paper trace.
4. **Implement.** Write the search yourself. Test empty and singleton lists, both endpoints, a missing interior value and a target above the maximum. For duplicates, decide whether any match is acceptable.
5. **Review.** Close the code, solve the lesson check and add a note explaining how the interval shrinks. Try a [new interval size](https://dmoliveira.github.io/cs-atlas/#/drill/bisection) without looking at the previous answer. Save the test cases for the course project.

For the paper trace, the middle values are 7, 11 and 13. The new upper index is 5 while the lower index is 6. This empty interval establishes that 12 is absent.

## Choosing a practice mode

- Use [concept questions](https://dmoliveira.github.io/cs-atlas/#/practice) to distinguish similar ideas and retry the ones you missed.
- Use [calculation drills](https://dmoliveira.github.io/cs-atlas/#/drills) for four variations per lesson. Type just the number. Check the units on paper. A drill bookmark returns to the first unfinished variation. Solving a drill never moves a scheduled lesson review.
- On each lesson, stop at **Key term** before expanding it. Say what you think the word means, then compare your explanation with the example. Bookmark the card if you missed an important detail. The [saved flashcard deck](https://dmoliveira.github.io/cs-atlas/#/glossary?scope=saved) lets you practice those terms together.
- Use [coding exercises](https://dmoliveira.github.io/cs-atlas/#/code) to test an implementation. Try an input of your own before reading the reference solution.

## From a workshop to a project

1. Open a [project brief](https://dmoliveira.github.io/cs-atlas/#/project/programming). The smaller coding exercise gives you one function to test before assembling a complete project.
2. Choose **Workshop** to follow a hand-checked table. Write down your prediction before looking at the final row. Use **Open input in editor** to try that example in your own code.
3. Download the JSON inputs for the larger experiment. The optional starter file includes a smaller exercise and its test harness. With Node.js installed, open the file in a text editor, complete the function, then run the command shown in the project. For the first project the command is `node programming-starter.mjs`. The incomplete version deliberately fails checks.
4. Record a prediction, evidence and reflection in **My report**. The Markdown download contains only this project's report, experiment and milestone checklist. Read the file before sharing it. Use **My progress → Export** for a private backup of all study data.

## Project review rubric

Award each row 0 for missing evidence, 1 for a partial demonstration or 2 for a reproducible result. Keep the artifact and score together so you can repeat the assessment later.

| Criterion | Evidence for two points |
| --- | --- |
| Correctness | A hand-solved case and tests of a boundary and a failure |
| Explanation | A diagram or invariant that predicts what the implementation does |
| Comparison | An alternative evaluated on the same inputs with an explicit metric |
| Reproducibility | Another reader can repeat a small result from the instructions |
| Reflection | A limitation, its consequence and a follow-up experiment |

At the end of each term, choose the weakest row from the three projects and revise one submission. In the last term, combine the shuttle graph, scheduling experiment and route planner into the [campus transit capstone](https://dmoliveira.github.io/cs-atlas/#/project/capstone).
