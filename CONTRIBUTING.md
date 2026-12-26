# Contributing to CS Atlas

## Share a result

Use [Questions](https://github.com/dmoliveira/cs-atlas/discussions/categories/q-a) for help and [Show and tell](https://github.com/dmoliveira/cs-atlas/discussions/categories/show-and-tell) for an experiment or project. Include a small reproducible example. Describe the input, the prediction and what happened. Keep personal data, private notes and credentials out of posts. Critique the work respectfully and give classmates room to solve exercises.

## Fix a lesson

1. Find its slug in `src/data/year1.json` through `year4.json`. Preserve existing slugs because bookmarks and review dates reference them.
2. Check the example and numeric answer independently. State counting conventions, units and boundary cases. Give a reason for the answer and a follow-up that asks for a different application.
3. Edit the matching entry in `src/data/practice/yearN.json`. Write a concept question with three distinct choices and one defensible answer. Explain the reasoning and give a worked solution to the open task.
4. For a course reading, edit `src/data/reading.json` and include a direct source link and an original activity. Link to third-party material and respect its license.
5. Keep the introduction and spoken track in sync. Submit a focused pull request with the lesson URL, reasoning, and checks run. An issue with a proposed correction is welcome if you cannot render the media.

## Write a definition or a term case

Glossary entries in `src/data/lexicon.js` each use a distinct lesson slug as a permanent bookmark key. Pair a precise definition with a short, concrete example. Check the term in search, on its own page and in flashcard practice.

Each case study in `src/data/terms.js` includes a small dataset, one question per course, hints, reasoning, a deliverable and a follow-up. Preserve term numbers and question order so existing progress carries over. Derive expected answers independently in `tests/terms.test.js`. Check that the downloaded data includes the questions without the solutions.

## Add an exercise

Keep each course’s JavaScript challenge in the matching `src/data/codeN.js` file. Include an incomplete starter, an example-based prompt, a hint, a solution and tests. Use pairs of argument arrays and expected JSON values. Include boundaries, ordinary cases and common mistakes. The QuickJS tests run every solution and check that each starter leaves work for the learner. Never evaluate a learner’s draft in the host page.

## Maintain a workshop

Edit the matching course in `src/data/studioN.js`. Include the assumptions for a hand-checked table, a specific mistake, a repeatable dataset and a new experiment. The sample consists of a list of arguments and the expected return value for the course exercise. Confirm that the JavaScript starter includes only public inputs and exercise text. Keep private reports and drafts out of the executable file. Update `tests/workshops.test.js` when changing the download format.

Programming Foundations also has six line-by-line examples in `src/traces.js`. Compare the final variables with the displayed JavaScript for each input. Check any skipped branch and the last condition test as well as the answer.

## Develop a lab

The parameter ranges and pure calculations live in `src/models.js` and `src/experiments.js`. The Canvas presentation and plain text readout live in `src/draw.js` and `src/diagrams.js`. Give each lab one subject in `src/labSettings.js` and four presets in `src/data/demos.json`. Each preset has a title, integer control values and two spoken lines. Keep each line short enough for two lines of captions. Provide keyboard controls, a challenge with an observable outcome and a linked lesson. Cover boundaries with tests. Verify a narrow screen, a desktop screen and the reset control.

Run the [local checks](README.md) before submitting changes. The browser test uses a new profile and a local build. The optional command `ENGINE=webkit npm run test:browser` needs the matching Playwright WebKit installation.

## Test offline study

Run `npm run build` and `npm run preview` to try downloads locally. The development server has no production inventory. Keep the service worker scoped to this project and registration optional. The build generates `dist/offline-pack.json` from the files Vite actually produced. The build groups files into bundles of at most 4 MiB, except when a single file exceeds that size. All bundles are generated in the build directory. The browser verifies every file’s size and digest before activating a copy. Changing the app mark also requires rendering the two home-screen icons with `node scripts/icons.js`.

Use `npm run test:offline` to check cancellation, installation, a failed upgrade, media ranges, a cold reload, running code without a connection and removal in an isolated profile. Keep progress and unrelated caches intact.

## Media production

All published media is already included. Regeneration is optional.

- For narration, install FFmpeg and the Python package `kokoro-onnx` in an isolated environment. Supply a local directory containing `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin`. Run `python scripts/narrate.py /path/to/model-directory 1` to render Year 1 using the synthetic voice `af_heart`. Omit the year to render all years. Keep weights outside the repository.
- For video, install FFmpeg, the same Python voice dependencies and Playwright Chromium. Run `python scripts/narrate-videos.py /path/to/model-directory cube` followed by `npm run videos -- cube` for one lab. Omit the identifier on both commands for the full library. The first command creates temporary WAV audio, captions and frame offsets in `.work/video`. The second encodes the actual Canvas diagrams as H.264 with AAC audio and writes the matching WebVTT and chapter offsets. Commit the corresponding MP4, VTT and `src/data/chapters.json` together.
- The [artwork](docs/art.md) was created with GPT Image. To render the README banner from the published design, run `npm run build` and `node scripts/banner.js`.

Published media should have clear reuse rights and equivalent text. Keep the deployed site static and avoid adding analytics or transmitting study data.
