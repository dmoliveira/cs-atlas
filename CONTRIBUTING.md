# Contributing to CS Atlas

## Share a result

Use [Questions](https://github.com/dmoliveira/cs-atlas/discussions/categories/q-a) for help and [Show and tell](https://github.com/dmoliveira/cs-atlas/discussions/categories/show-and-tell) for an experiment or project. Include a small reproducible example. Describe the input, the prediction and what happened. Keep personal data, private notes and credentials out of posts. Critique the work respectfully and give classmates room to solve exercises.

## Fix a lesson

1. Find its slug in `src/data/year1.json` through `year4.json`. Preserve existing slugs because bookmarks and review dates reference them.
2. Check the example and numeric answer independently. If an input changes, update the corresponding calculation in `tests/answers.test.js` using the new inputs. State counting conventions, units and boundary cases. Give a reason for the answer and a follow-up that asks for a different application.
3. Edit the matching entry in `src/data/practice/yearN.json`. Write a concept question with three distinct choices and one defensible answer. Explain the reasoning and give a worked solution to the open task.
4. For a course reading, edit `src/data/reading.json` and include a direct source link and an original activity. Link to third-party material and respect its license.
5. Keep the introduction and spoken track in sync. Submit a focused pull request with the lesson URL, reasoning, and checks run. An issue with a proposed correction is welcome if you cannot render the media.

## Write a chapter

The long reading lives in `lessons/<course-id>/<lesson-slug>.md`. Begin with a concrete question and a situation that needs an answer. Use [the first chapter](lessons/programming/values.md) as a worked template. The website, search index and printable material share this source.

Use one level-one question and five level-two sections. Titles should describe the actual problem.

1. Explain the model, including which observations it can account for.
2. Show how to use it and when it breaks. Give a small input with an independently checkable answer.
3. Set up a trace, include a Markdown table with two to five columns and at least three rows, then interpret the result. Each row must be meaningful when the next one is hidden.
4. Present a plausible argument as three numbered lines. Under `### Feedback`, respond to each line in order. Start exactly one response with `**First error.** `. Explain which step first became invalid even if its consequences appear later.
5. Ask the reader to transfer the idea to a new case. Include `### Hint` and `### Solution`. Give the reasoning, the result and a way to check it.

Use plain paragraphs, inline code and bold text. Fence code with three tildes and a language tag. For a runnable JavaScript example, follow the `~~~js` block immediately with a `~~~try` block. Its first line is a `// ` prediction prompt. Include a small input and `console.log(...)` to expose the result. Use `~~~try-with-first` only if a later listing needs the first JavaScript block. Compare the expected result in `tests/examples.test.js`. The browser runs student changes in an isolated worker. Do not include private data.

For a reading illustrated by a diagram, register a pure model under its lesson slug in [src/figures](src/figures). Use labeled choices or ranges. Return a chart, an observation and an explanation that answers the question. Provide a text equivalent for every plot. The starting values also supply the printable diagram and the downloadable result. Add independent worked and boundary cases in `tests/figures.test.js`.

For the numeric check, edit `lessons/<course-id>/checks.json` under the matching lesson slug. Write a hint that identifies the next useful step without giving the answer. Include two distinct incorrect numbers in `retry` as ordinary decimal strings. Give each a concrete explanation of a calculation that could lead to it and a way to check that step. Avoid assuming you know how a student got there. Use `followUp` to change an assumption, ask for a counterexample or compare two designs. Include a worked `explanation` that shows how the result follows. These last two fields also appear on the printed practice and answer pages.

[Rebuild the affected year books](#rebuild-the-four-year-books) after changing material they contain. Run `npm test`, then `npm run build`. For a focused browser pass, use `COURSE=programming ALL_EXAMPLES=1 AUDIT_FIGURES=1 ALL_FEEDBACK=1 ALL_APPLICATIONS=1 npm run test:reader` with the appropriate course ID. Check the chapter at phone width and in print. Preserve URLs, progress keys and distinct explanations when revising problems.

## Develop a worked case, exercise and investigation

Each lesson has a companion file at `lessons/<course-id>/applications/<lesson-slug>.md`. The reader, search index, course links and Markdown downloads use it directly. See [the fare calculator](lessons/programming/applications/values.md) for a complete example.

1. Give the first case a level-one heading. Start with a small problem from the course project. Work through the calculation with named quantities and units. Use `### Predict`, `### Hint` and `### Answer` in that order.
2. Use a level-two heading for the second case. Change one assumption, explain its effect and ask for another prediction. Use the same three subheadings. Start each answer with a bold number, comma-separated list of numbers, `yes` or `no`, followed by a period and the reasoning. Give a rounding rule whenever an exact decimal would be impractical.
3. Use another level-two heading for the implementation. State the function contract and input bounds. Add `### Starter`, `### Test cases`, `### Hint` and `### Solution`. Use `~~~js` fences for the starter and reference function with the same signature. Follow the solution with a walkthrough of why it works.
4. Put the tests in a `~~~json` fence as an array of [arguments, expected value] pairs. For example, `[[[10, 5], [2, 12]]]` calls the fare exercise with two arguments and expects an array. Include a boundary case and a case that exposes the starter’s mistake. The starter should run and fail at least one test.
5. Add a level-two investigation heading. Explain a new decision or boundary the implementation can help explore. Under `### Inputs`, give four `[label, arguments]` pairs in a `~~~json` fence. Use distinct labels and inputs. Make it clear which condition changes and what stays fixed.
6. Use `### Predict`, `### Hint` and `### Answer` for the third prediction. Under `### Observations`, give four `[expected value, explanation]` pairs in another `~~~json` fence, in input order. Explain what each output reveals about the question.
7. Use `### Transfer` for a new problem that extends the experiment and `### Worked solution` for the reasoning. Ask students to make a decision, justify a limit or check a different input.
8. Verify all three predictions independently. Run `node --test tests/applications.test.js` to check the code in Node and QuickJS. After building, try **Run trials** and **Compare my draft**. Inspect the lesson in print and the downloaded course answer key.

The four sections have stable links using `?part=case`, `?part=variation`, `?part=implementation` and `?part=experiment`. Their progress keys use the lesson slug. The four year books cover the core chapters. The companion files are included in the browser print view and Markdown downloads.

## Rebuild the four year books

The website serves committed PDFs. The regular build needs no Python installation. When you change a printed chapter, exercise, starting diagram, course project, term case or answer, regenerate that year and its entry in `scripts/books/editions.json`. The standard tests flag outdated book data or files.

Install Node.js dependencies, Playwright Chromium, Python 3.12 or newer and Poppler with `pdftoppm` and `pdftotext`. The renderer embeds DM Sans from the site and uses system fonts for symbols, Greek and CJK characters such as 水. You can reuse the workbook environment.

```sh
npm ci
npx playwright install chromium --only-shell
python3 -m venv .work/workbook
.work/workbook/bin/python -m pip install -r scripts/requirements-workbook.txt
PYTHON=.work/workbook/bin/python node scripts/books/render.js
.work/workbook/bin/python tests/books.py
npm test
```

Append year numbers to the render command to limit the rebuild. For example, `PYTHON=.work/workbook/bin/python node scripts/books/render.js 1 3` updates Years 1 and 3. Rebuild all four when you change the shared layout or the host in `scripts/books/data.js`. Review affected pages visually for readable tables, symbols and code. The Python test checks text, internal destinations and printed QR codes in all four books. Commit the changed PDFs under `public/output/pdf/` together with `scripts/books/editions.json`.

## Add calculation practice

Each lesson has a matching function in `src/data/drillsN.js`. For variation numbers 1 through 4 return the question, numeric answer and worked explanation. Preserve the variation numbers because saved progress uses them. Choose distinct numbers that exercise different reasoning or boundary cases. Work the answers independently and record them in `tests/drills.test.js`. Use a decimal the learner can type exactly.

## Maintain a guided path

The eight lessons and four lab links for each path live in `src/paths.js`. Edit the corresponding prompts, predictions and initial settings in `src/data/investigations.js`. Check the setup against the actual simulation controls. Keep the path ID and stage order stable. The editable worksheet is assembled from public prompts in `src/worksheet.js`. Its contents must never depend on stored student data.

Run `npm run test:paths` after a production build. This opens all six worksheets, walks through all four stages of each path at 320 pixels, solves the lesson checks, compares simulation settings and exercises the return links.

### Rebuild the printable workbook

The committed PDF works without Python. To regenerate it after changing prompts, links, artwork or lesson titles, use Node.js dependencies from `npm ci`, Python 3.12 or newer, and Poppler’s `pdftoppm`. From the repository root on macOS or Linux, run these commands in order.

```sh
python3 -m venv .work/workbook
.work/workbook/bin/python -m pip install -r scripts/requirements-workbook.txt
.work/workbook/bin/python scripts/workbook.py
.work/workbook/bin/python tests/workbook.py
```

The template uses the installed site fonts and illustrations. Each A4 page has two reading checkboxes, five text fields and a QR link to its public stage. Review the rendered pages for clipping and writing space. The check reads printed codes and PDF links, compares prompts and fills a temporary copy to verify that entries survive saving. Commit only the blank `public/workbook.pdf`. For a different Pages host, update the public prefix in `scripts/workbook-data.js` and regenerate the document.

## Write a definition or a term case

Every lesson needs one glossary entry in `src/data/lexicon.js`. The permanent lesson slug is also the bookmark key for that term. Pair a precise definition with a short, concrete example. Check the term in search, in its lesson’s **Key term** section, on its own page and in flashcard practice.

Each case study in `src/data/terms.js` includes a small dataset, one question per course, hints, reasoning, a deliverable and a follow-up. Preserve term numbers and question order so existing progress carries over. Derive expected answers independently in `tests/terms.test.js`. Check that the downloaded data includes the questions without the solutions.

## Add an exercise

Keep each course’s JavaScript challenge in the matching `src/data/codeN.js` file. Include an incomplete starter, an example-based prompt, a hint, a solution and tests. Use pairs of argument arrays and expected JSON values. Include boundaries, ordinary cases and common mistakes. The QuickJS tests run every solution and check that each starter leaves work for the learner. Never evaluate a learner’s draft in the host page.

## Maintain a workshop

Edit the matching course in `src/data/studioN.js`. Include the assumptions for a hand-checked table, a specific mistake, a repeatable dataset and a new experiment. The sample consists of a list of arguments and the expected return value for the course exercise. Confirm that the JavaScript starter includes only public inputs and exercise text. Keep private reports and drafts out of the executable file. Update `tests/workshops.test.js` when changing the download format.

Programming Foundations also has six line-by-line examples in `src/traces.js`. Compare the final variables with the displayed JavaScript for each input. Check any skipped branch and the last condition test as well as the answer.

## Develop a lab

The parameter ranges and pure calculations live in `src/models.js` and `src/experiments.js`. The Canvas presentation and plain text readout live in `src/draw.js` and `src/diagrams.js`. Give each lab one subject in `src/labSettings.js` and four presets in `src/data/demos.json`. Each preset has a title, integer control values and two spoken lines. Keep each line short enough for two lines of captions. Provide keyboard controls, a challenge with an observable outcome and a linked lesson. Cover boundaries with tests. Verify a narrow screen, a desktop screen and the reset control.

Run the [local checks](README.md) before submitting changes. The browser test uses a new profile and a local build. The optional command `ENGINE=webkit npm run test:browser` needs the matching Playwright WebKit installation.

## Preserve student work

The portable JSON format is defined in `src/study.js`. Keep older backups valid and add new fields to validation and merging. In the browser, `src/progressStore.js` reads an existing single-record save and applies per-item changes. Represent removals explicitly so deleted bookmarks or report fields stay deleted on the next visit. Never use a storage event to write a whole snapshot back to another tab.

Update `tests/progressStore.test.js` when changes affect persistence. The browser suite checks concurrent typing, reload and export in two tabs. The path checks use the same exported file a learner would take to another device.

## Test offline study

Run `npm run build` and `npm run preview` to try downloads locally. The development server has no production inventory. Keep the service worker scoped to this project and registration optional. The build generates `dist/offline-pack.json` from the files Vite actually produced. The build groups files into bundles of at most 4 MiB, except when a single file exceeds that size. All bundles are generated in the build directory. The browser verifies every file’s size and digest before activating a copy. On update, each group of local files is checked against the new inventory. Only incomplete or changed groups need to be fetched. The “Download again” control deliberately refreshes the whole library. Changing the app mark also requires rendering the two home-screen icons with `node scripts/icons.js`.

Use `npm run test:offline` to check cancellation, installation, a failed upgrade, a one-byte repair, media ranges, workbook and year book downloads, a cold reload, running code without a connection and removal in an isolated profile. Keep progress and unrelated caches intact.

## Media production

All published media is already included. Regeneration is optional.

- For narration, install FFmpeg and the Python package `kokoro-onnx` in an isolated environment. Supply a local directory containing `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin`. Run `python scripts/narrate.py /path/to/model-directory 1` to render Year 1 using the synthetic voice `af_heart`. Omit the year to render all years. Keep weights outside the repository.
- For video, install FFmpeg, the same Python voice dependencies and Playwright Chromium. Run `python scripts/narrate-videos.py /path/to/model-directory cube` followed by `npm run videos -- cube` for one lab. Omit the identifier on both commands for the full library. The first command creates temporary WAV audio, captions and frame offsets in `.work/video`. The second encodes the actual Canvas diagrams as H.264 with AAC audio and writes the matching WebVTT and chapter offsets. Commit the corresponding MP4, VTT and `src/data/chapters.json` together.
- The [artwork](docs/art.md) was created with GPT Image. To render the README banner from the published design, run `npm run build` and `node scripts/banner.js`.

Published media should have clear reuse rights and equivalent text. Keep the deployed site static and avoid adding analytics or transmitting study data.
