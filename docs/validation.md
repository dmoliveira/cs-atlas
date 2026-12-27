# How to verify CS Atlas

[Check the latest build and deployment](https://github.com/dmoliveira/cs-atlas/actions/workflows/pages.yml). The [workflow](../.github/workflows/pages.yml) runs the automated checks below on Ubuntu with Node.js 24 and Chromium. It publishes a successful build of `main` to GitHub Pages. Pull requests only run checks.

## Reproduce a release check

Start from a clean checkout and use Node.js 24. On Linux, Playwright may also need its system dependencies.

```sh
npm ci
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:browser
npm run test:paths
npm run test:reader
npm run test:offline
```

The browser tests start a temporary preview under `/cs-atlas/`. Run the build once before the tests and leave the output in place until they finish. To repeat the same checks with WebKit on macOS, use the following commands.

```sh
npx playwright install webkit
ENGINE=webkit npm run test:browser
ENGINE=webkit npm run test:paths
ENGINE=webkit npm run test:reader
ENGINE=webkit npm run test:offline
```

| Check | What a pass means |
| --- | --- |
| `npm test` | Course links, practice data, all 144 lesson answers, all 576 drill answers, step traces, lab models and media metadata agree with their fixtures. All 24 course programs pass 141 cases in QuickJS. All 144 lesson implementations pass 806 exercise cases and 576 investigation trials in both Node and QuickJS. Progress and backup tests cover older data and conflicting edits. |
| `npm run build` | Vite produces a static site. The offline inventory and downloadable bundles are generated from that same build. |
| `npm run test:browser` | A learner can take a lesson, solve checks, use the editor, hear audio, save work, manipulate a 3D scene, search and transfer progress. Local checks visit every lesson, course, project and lab, opening all 144 key terms and checking their glossary links. Selected screens also pass automated axe checks. |
| `npm run test:reader` | At 320 px every chapter opens at the requested section. The test reveals rows, diagnoses an incorrect argument, opens hints and solutions, adjusts and resets all diagrams and checks all 24 course downloads. It verifies all 432 course links to cases, exercises and investigations. It runs the first lesson exercise, checks the saved draft and compares it against the four trial outputs. The print and download checks exclude private edits. |
| `npm run test:paths` | At a 320 px viewport, all six projects connect to their 48 lessons and 24 lab presets. The learner can return to the right stage, answer each prediction and download each worksheet. |
| `npm run test:offline` | A new profile can cancel, install, open a fresh tab with networking disabled, search full chapters, adjust a diagram, download course notes, all four books and the workbook, use media, solve predictions, run a lesson exercise, reopen the draft, compare it with four investigation outputs and remove the copy without losing a note or another cache. Local tests change a byte of a cached page and check that only its bundle downloads again. Chromium also simulates a failed upgrade. |

To test the public version, set `ATLAS_URL=https://dmoliveira.github.io/cs-atlas/` before each browser command. Use the revision on Pages so local expected data matches. Public checks skip simulated damage and the additional course navigation in `test:browser`. The reader suite still visits all 144 lessons. The offline test downloads about 61 MB into an isolated profile.

## Check the complete readings

Each lesson has a Markdown chapter with a worked table, a three-step argument, feedback on each choice, and a challenge with a hint and model solution. The current 144 chapters have 746 walkthrough rows. The tests check the 102 JavaScript listings against expected behavior and exercise the database chapters with an in-memory SQLite database. All 95 editable examples run in both QuickJS and Node. Browser-specific and asynchronous examples stay in the reading. All 68 diagram models are evaluated over their full control ranges, 8,355 combinations in total. This checks numeric ranges, descriptions and chart structure. Selected cases have independent expected results.

Each knowledge check has a distinct hint, two targeted replies and a follow-up problem with a worked explanation. The tests check 288 numeric replies and verify that all 144 follow-up solutions appear in the answer key of the downloaded course notes. The browser test submits mistakes, opens hints and solutions and inspects the exported completion records to ensure those actions award no credit.

Each of the 144 companion readings has two worked cases, a JavaScript exercise and an investigation. Tests check all 432 prediction formats and 1,440 section destinations. Each starter must run and fail at least one case. The reference solution must pass every exercise case and all four investigation trials. The course notes put the prompts, inputs, starter code and transfer problems before the answer key. The key includes the observations and worked solutions.

After building, run the extended browser pass to execute every editable example, audit each diagram with axe, try both replies and the follow-up on every check, submit every prediction and implementation, and run all four trials in every investigation. The reader compares the displayed results using the runner’s numeric tolerance. It checks the explanatory text, compares the saved code with the reference results and checks exported progress. Without those flags the reader suite tests one of each activity while still visiting every chapter.

```sh
ALL_EXAMPLES=1 AUDIT_FIGURES=1 ALL_FEEDBACK=1 ALL_APPLICATIONS=1 npm run test:reader
ENGINE=webkit ALL_EXAMPLES=1 AUDIT_FIGURES=1 ALL_FEEDBACK=1 ALL_APPLICATIONS=1 npm run test:reader
```

Set `YEAR=3` or `COURSE=signals` to narrow the check. The browser tests use new profiles. No saved student work is needed.

## Printed editions

The year books cover the core chapters. The lesson print view includes the companion problems, code and solutions. The standard test suite compares the source data and published files to the recorded hashes for all four editions. The reader checks the PDF page links on 144 lessons and 24 courses. In the offline test each year book must come from the service worker and match the original file byte for byte.

Follow the [book build instructions](../CONTRIBUTING.md#rebuild-the-four-year-books) to run `.work/workbook/bin/python tests/books.py`. This separate check reads the 768 A4 pages with Poppler and pypdf. It compares lesson text, code, exercises, explanations, project checks and solutions to the sources. It renders each chapter opening and decodes all 144 QR codes. The four books include 1,828 internal and 1,264 external link targets when repeated destinations on a page are counted once. The check validates the internal page references and expected lesson, experiment and drill URLs. It does not test the availability of third-party websites.

## Additional release checks

For the illustrated workbook release, the local environment was macOS 26.4.1 on Apple silicon, Node.js 26.15.1, npm 11.21.3, Playwright 1.66.1, Chromium 161 and WebKit 27.2. The 54 automated unit and content tests passed. The browser checks also ran against the production build in both engines. All 24 external course readings returned a successful response at review time.

- **Persistence.** After saving the library, we closed the browser and the preview server, then reopened the same temporary profile with networking off. Both engines recovered 268 files, the test note and playable audio. Use a regular window. Private browsing and device storage policies can discard data.
- **Workbook.** Follow the [workbook instructions](../CONTRIBUTING.md#rebuild-the-printable-workbook) to install the Python dependencies and run `.work/workbook/bin/python tests/workbook.py`. With Python 3.15.3 and Poppler, all 24 printed QR codes decoded, 120 links matched their targets and 168 form values survived a save and reopen. The blank pages and a filled example were inspected after rendering.
- **Media.** All 144 MP3 introductions and 32 MP4 demonstrations decoded with FFmpeg 9.1. Video and audio lengths were compared with chapter boundaries. The 128 lab presets were also replayed in the browser.
- **Multiple tabs.** The browser suite starts from a previous single-record save, removes a bookmark, types simultaneously in two lessons, reloads both tabs and checks the exported backup. Separate tests preserve independent report fields and check the fallback when storage is full.
- **Progress.** A separate walkthrough completed the 144 lessons, advanced the review clock and checked that answering a due lesson reduced the queue. The 576 drill variations were also completed in a narrow browser window. A separate pass opened every term, bookmarked all 144 cards, checked their links back to the lesson, completed a 12-card round and verified the exported deck.

## Scope of the checks

Phone sizes are emulated in desktop browsers. Device testing, screen reader review and student feedback are still useful. Automated checks cannot establish that every explanation is clear, every synthetic pronunciation is correct or a course is equivalent to an accredited program. For a correction, [open an issue](https://github.com/dmoliveira/cs-atlas/issues/new) with the activity link, input and expected result. Keep private notes and progress backups out of public reports.
