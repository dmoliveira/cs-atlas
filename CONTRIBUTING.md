# Contributing to CS Atlas

## Share a result

Use [Questions](https://github.com/dmoliveira/cs-atlas/discussions/categories/q-a) for help and [Show and tell](https://github.com/dmoliveira/cs-atlas/discussions/categories/show-and-tell) for an experiment or project. Include a small reproducible example. Describe the input, the prediction and what happened. Keep personal data, private notes and credentials out of posts. Critique the work respectfully and give classmates room to solve exercises.

## Fix a lesson

1. Find its slug in `src/data/year1.json` through `year4.json`. Preserve existing slugs because bookmarks and review dates reference them.
2. Check the example and numeric answer independently. State counting conventions, units and boundary cases. Give a reason for the answer and a follow-up that asks for a different application.
3. For a course reading, edit `src/data/reading.json` and include a direct source link and an original activity. Link to third-party material and respect its license.
4. Keep the introduction and spoken track in sync. Submit a focused pull request with the lesson URL, reasoning, and checks run. An issue with a proposed correction is welcome if you cannot render the media.

## Develop a lab

The parameter ranges and pure calculations live in `src/models.js`. The Canvas presentation and plain text readout live in `src/draw.js`. Provide keyboard controls, a challenge with an observable outcome and a linked lesson. Cover boundaries with tests. Verify a narrow screen, a desktop screen and the reset control.

Run the [local checks](README.md) before submitting changes. The browser test uses a new profile and a local build. The optional command `ENGINE=webkit npm run test:browser` needs the matching Playwright WebKit installation.

## Media production

All published media is already included. Regeneration is optional.

- For video, install FFmpeg and Playwright Chromium. Run `npm run videos -- cube` for one lab or `npm run videos` for all. The renderer captures the model’s first control at representative settings. Each clip uses on-screen labels and has no soundtrack.
- For narration, install FFmpeg and the Python package `kokoro-onnx` in an isolated environment. Supply a local directory containing `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin`. Run `python scripts/narrate.py /path/to/model-directory 1` to render Year 1 using the synthetic voice `af_heart`. Omit the year to render all years. Keep weights outside the repository.
- The [artwork](docs/art.md) was created with GPT Image. To render the README banner from the published design, run `npm run build` and `node scripts/banner.js`.

Published media should have clear reuse rights and equivalent text. Keep the deployed site static and avoid adding analytics or transmitting study data.
