# What should a team do when the tests pass but the published page is blank?

A student team changes a lesson title and reorganizes its image folders in one release. The unit tests pass. On the public site the page is blank because a script points to a location that only exists on the development server. Students have a lab in ten minutes. What evidence would let the team restore service, reproduce the problem and review a smaller fix?

## Follow one version from source to the browser

A commit identifies a snapshot of source. A **build artifact** is the set of files produced for delivery. The source alone may leave choices open, including dependency versions, build tool versions and the path where the application will be hosted. Record those inputs alongside the artifact. A lockfile and a documented build command reduce the number of decisions a reviewer must reconstruct.

Imagine the local development site begins at the domain root while the course is hosted under a project directory. A reference that begins with a slash may target the domain root even when the page lives deeper. Testing the built output under the actual project path can expose the difference before the release reaches students.

Choose an observable task for a short release check. Fetch the home page, open a lesson from a saved link, answer one question and reload. Check that the same content and progress appear. A successful response for the initial HTML establishes only that the first file arrived. It says little about the scripts and data that make the lesson usable.

## Keep a known working result available

A **rollback** restores an earlier working release. It is most useful when the team knows which artifact previously passed the important checks and can serve it again quickly. Record the public version that actually ran, when it changed and which checks passed after publication. A source branch can move while a release is being tested, so “latest” is a poor identifier for a test result.

Split a title edit and a resource-path change into reviewable commits. A reviewer can examine the wording separately and exercise the path change on a preview. If the resource change fails, the title can remain a candidate for the next working build. Keep each intermediate version internally consistent, including any file references it changes.

Data can make rollback more complicated. Suppose the new application rewrites a learner’s saved progress into a format the previous version cannot read. Restoring old files alone may leave that learner stranded. Test a copy of older saved data, and plan how the earlier reader will handle changes made by the newer writer.

## Read a release log under time pressure

Version 18 was confirmed earlier this morning. Version 19 changes both the title and asset loading. A public check reports a blank lesson. Treat the rows as a timeline and decide what evidence is still missing at each stage.

| Time | Version | Observation | Decision |
| --- | --- | --- | --- |
| 09.00 | 18 | Public lesson and reload pass | Keep artifact |
| 09.12 | 19 | Unit tests pass | Check built files |
| 09.14 | 19 | Public script request fails | Record failing path |
| 09.16 | 18 | Previous artifact restored | Repeat public task |
| 09.17 | 18 | Lesson and saved answer work | Resume class |
| 09.25 | 20 | Corrected preview passes | Review before delivery |

Restoration is confirmed by the public task at 09.17. The restore operation alone at 09.16 could have left a missing asset or stale cached page. Version 20 still has only preview evidence. Record that distinction so a colleague reading the log knows exactly what students can access.

## A green check for a different file

A reviewer approves a tested artifact built from commit A. Another student lands commit B. A release script rebuilds the current branch and publishes that fresh result.

1. Since the branch name is unchanged, the earlier tests certify the rebuilt version.
2. The release log can list A as the tested and published source.
3. A public failure would prove the tests for A missed the defect.

### Feedback

1. **First error.** The branch now points at B. Promote the tested artifact or record and test the new build with its actual inputs.
2. A was tested, but the rebuilt artifact comes from B. A log that conflates those versions obstructs recovery.
3. A failure in B may have been introduced after the checks on A. Reproduce the issue with the exact published files before drawing conclusions.

## Release a change to saved progress

Version 1 stores a completed lesson list. Version 2 adds a date beside each completion. A learner may open version 2, mark another lesson complete and then return to version 1 during a rollback. Propose a compatible first release, a test sequence and a decision rule for retiring the older format. State what happens to completions whose original date is unknown.

### Hint

Keep the field the earlier reader already understands. Store extra information separately and treat the absence of a date as meaningful.

### Solution

Continue writing the list of stable lesson ids. Add a separate optional lookup from id to completion date, after checking that version 1 tolerates extra data or placing it in an independent storage entry. Existing completions have unknown dates until reliable information is available. Do not invent a completion time during migration.

Start with two version 1 completions, open version 2 and add a third. Reopen version 1 and verify all three, then add a fourth there. Version 2 must recognize all four and handle missing dates gracefully. Keep the compatible representation while rollback or supported older clients still need it. Retire it only after testing recovery with the replacement reader and preserved backups.
