# A study plan for eight terms

Use the [curriculum](https://dmoliveira.github.io/cs-atlas/#/curriculum) to select a year and open its schedule. The reading time on each chapter estimates the text alone. Leave time for predictions, experiments, problems and project work. For a five-week course, work on two lessons each week for the first three weeks. Use the fourth week to build and the fifth to test and present. Move ahead when you can explain a result and reproduce it on a fresh input.

## What to bring

Begin with a browser and a notebook. Use **Edit and run** for the first JavaScript examples. Later projects use a language of your choice, a local SQL database and version control. Embedded exercises work in simulation. No hardware purchase is required.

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

## Your first study session

Open [the charger inventory](https://dmoliveira.github.io/cs-atlas/#/lesson/values). The setup is small enough to trace on paper. Start with 12 chargers, lend three and take one back.

1. **Predict what survives.** Make columns for `opening`, `available` and `missing`. After each line, change only the value the program assigns. Compare your paper result with **Edit and run → Run example**.
2. **Try a different return.** Replace `available + 1` with `available + 4`. Would you still label the last number “missing”? Find a better label that makes sense for both signs.
3. **Follow the cables.** In the [walkthrough](https://dmoliveira.github.io/cs-atlas/#/lesson/values?part=walkthrough), predict the next row before revealing it. Find the two moments when the rooms alone account for fewer than 13 cables. Explain where the rest are.
4. **Check a classmate’s trace.** In [Find the first mistake](https://dmoliveira.github.io/cs-atlas/#/lesson/values?part=diagnosis), select the earliest unjustified step. Read the feedback, repair that step and see which later claims still hold.
5. **Try a new problem.** Write down how you would swap two scores before opening the hint. Test equal scores as well as different ones. Check the solution, then solve the [numeric knowledge check](https://dmoliveira.github.io/cs-atlas/#/lesson/values?part=checks).
6. **Reason backward.** Try recovering the initial value from the final result. Decide whether replacing the middle instruction with a fixed assignment changes your answer. Open **Compare your reasoning** and write one remaining question in **My notes**.

## Apply the lesson to a fare calculator

Open [the first worked case](https://dmoliveira.github.io/cs-atlas/#/lesson/values?part=case). A rider pays three credits per trip until reaching a daily cap of twelve. The machine must report both what the rider paid on this trip and the updated balance.

1. **Predict the state.** Draw a row for each trip. With six credits already paid, what balance enters the second trip? Type your answer without units. Use **Show hint** when you need a smaller first step.
2. **Change an assumption.** In [the second case](https://dmoliveira.github.io/cs-atlas/#/lesson/values?part=variation) the prices vary. Enter the three charges in order, separated by commas. Check whether their sum matches the change in balance.
3. **Run the starter.** Open [the lesson exercise](https://dmoliveira.github.io/cs-atlas/#/lesson/values?part=implementation) and choose **Run tests**. Compare the expected and received arrays for the first failure. Identify which value can be wrong even when the final balance looks right.
4. **Repair it.** Change the function and use Ctrl/⌘ Enter to run the tests. Try another case on paper, such as a rider who has already paid the cap. Use **Show reference solution** to compare approaches.
5. **Predict before running.** Open [the fare investigation](https://dmoliveira.github.io/cs-atlas/#/lesson/values?part=experiment). All four trials start with eight credits already paid. Write down the charge and closing balance for each fare. How many fares fit entirely within the remaining allowance? Enter your prediction and select **Run trials**.
6. **Compare your draft.** Choose **Compare my draft** to run your saved function on the four inputs. If a row differs, check the charge first and then the balance. Edit the function in the implementation section and run the comparison again. The trial results are separate from the exercise tests.
7. **Transfer the idea.** A different rider receives a capped receipt. Decide which prices could produce it before choosing **Show worked solution**. **My progress** records correct predictions and passed implementations. The lesson’s numeric knowledge check schedules review.

**When a calculation stalls.** Use **Show check hint** before revealing the answer. For instance, [the network delay check](https://dmoliveira.github.io/cs-atlas/#/lesson/delay?part=checks) distinguishes forgetting the trip across the link from using bytes where the link rate counts bits. Revise one step and try again. Opening a hint, viewing the solution or reading the follow-up leaves completion unchanged. A correct numeric submission records the lesson. The follow-up is for self-assessment.

<details>
<summary>Compare the two inventory runs</summary>

The original ends at 10 available and 2 missing. Four returns leave 13 available and −1 missing. The opening count remains 12 in both runs. A label such as “opening minus closing” makes the sign explicit. A negative result could reflect a return from an earlier day. These totals cannot tell you which charger came back.

</details>

**Finding your place again.** A solved diagnosis appears in [My progress](https://dmoliveira.github.io/cs-atlas/#/progress). The numeric knowledge check records completion and schedules review separately. Use the section menu to revisit a walkthrough, or search **Lesson section** with Ctrl/⌘ K. Use **Copy section link** to share just that place in the lesson.

**Keeping a copy.** The download icon in a lesson gives you the original chapter with its exercises and answers. The printer icon reveals all rows, the initial diagram, hints and solutions. On any course page, **Download course notes** provides all six lessons, the project and a separate answer key in Markdown. These public study copies omit personal notes and editor changes. Use **My progress → Export** for a private backup. Copy any edits to the short **Edit and run** examples you want to keep before leaving. The lesson exercise has its own saved draft and a **Download code** button.

## Study from a printed chapter

In [Curriculum](https://dmoliveira.github.io/cs-atlas/#/curriculum), select a year and download its book. The books cover the core chapters. For the applied cases, coding exercise and investigation, print from the lesson page or use the course notes. Each course and lesson also shows the matching PDF page. If your viewer opens at the cover, enter that number in the page box. The printed numbers match the PDF pages.

For a first session, print [Year 1, pages 4–7](https://dmoliveira.github.io/cs-atlas/output/pdf/cs-atlas-year-1.pdf#page=4). Keep [the solution on page 156](https://dmoliveira.github.io/cs-atlas/output/pdf/cs-atlas-year-1.pdf#page=156) out of sight until you have written down your reasoning.

1. On the first two pages, underline the question. Record your prediction beside the code or diagram. Scan the QR code on the opening page to change the input in the browser.
2. Cover the table on the third page. Reveal one row at a time and compare it with your prediction. Circle the earliest incorrect step in the argument below the table.
3. Work through the fourth page on paper. In the numbered review, question 2 asks you to extend or explain the result of question 1. Compare your approach with the answer key, then change one assumption and solve the problem again. Return to the online knowledge check to record completion.

Page 2 lists the six courses. Each course opens with a project and links to its six chapters. The term cases are on pages 78 and 154. The answer index starts on page 155, with one solution page per lesson and both case solutions on page 192. [Study offline](https://dmoliveira.github.io/cs-atlas/#/offline) saves all four books along with the interactive material. Marks on paper or in your PDF viewer stay separate from browser progress.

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

The [binary search chapter](https://dmoliveira.github.io/cs-atlas/#/lesson/bisection) asks for the first value at least as large as the target. The [lab](https://dmoliveira.github.io/cs-atlas/#/lab/search) checks whether the target occurs. Use the same numbers to see why their stopping rules differ.

1. **Predict.** Write down the 15 odd numbers from 1 to 29, indexed from zero. For target 12, what is the first qualifying index? Is there an exact match?
2. **Study.** Trace `lowerBound` with the half-open interval [0, 15). For each probe, explain which part of the unknown region can safely be discarded. What happens on equality?
3. **Experiment.** In the lab, select target 12 and move the comparison slider from 1 to 4. Its upper index is inclusive. Repeat for 13 and then 15. Explain why a successful equality test can stop this search early.
4. **Implement.** In [the editable example](https://dmoliveira.github.io/cs-atlas/#/lesson/bisection?part=method), try the original list containing three copies of 4. Change `<` to `<=`. Use the two results to count the copies. Then try an empty list and a target above every value.
5. **Review.** Close the code and solve the [termination problem](https://dmoliveira.github.io/cs-atlas/#/lesson/bisection?part=diagnosis). Try a [different interval size](https://dmoliveira.github.io/cs-atlas/#/drill/bisection) without looking at the previous answer.

6. **Apply.** Follow the two worked cases and implement the function in the [binary search lesson](https://dmoliveira.github.io/cs-atlas/#/lesson/bisection?part=case). Predict the first minute when two printers running at three and four pages per minute finish a 15-page job. Try the same search with zero pages.

| Target 12 | Probe values | Final interval | What you know |
| --- | --- | --- | --- |
| Chapter, half-open | 15, 7, 11, 13 | [6, 6) | Insert at index 6, immediately before 13 |
| Lab, inclusive | 15, 7, 11, 13 | [6, 5] after eliminating 13 | No equal value remains |

For target 15 the lab can stop on its first comparison. The chapter must still rule out earlier qualifying values. If the list contains duplicates, that extra work is what makes the first occurrence reliable.

## Choosing a practice mode

- Use [concept questions](https://dmoliveira.github.io/cs-atlas/#/practice) to distinguish similar ideas and retry the ones you missed.
- Use [calculation drills](https://dmoliveira.github.io/cs-atlas/#/drills) for four variations per lesson. Type just the number. Check the units on paper. A drill bookmark returns to the first unfinished variation. Solving a drill never moves a scheduled lesson review.
- On each lesson, stop at **Key term** before expanding it. Say what you think the word means, then compare your explanation with the example. Bookmark the card if you missed an important detail. The [saved flashcard deck](https://dmoliveira.github.io/cs-atlas/#/glossary?scope=saved) lets you practice those terms together.
- Use [course exercises](https://dmoliveira.github.io/cs-atlas/#/code) to test a piece of the larger project. Try an input of your own before reading the reference solution.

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
