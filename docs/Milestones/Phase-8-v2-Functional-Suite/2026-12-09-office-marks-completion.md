# A job is marked complete in Office

**2026-12-09 · v1.85.0 · item 143 · PR #286**

## Why

The owner, with the tour in front of the Project Director: "project completion should be
marked in office, not timeline." Until now a job was completed with a button in Timeline,
and Office's closeout waited for it. Completion is an administrative step: it starts
closeout, so it belongs where closeout is.

## What changed

- **Office, a project's Closeout tab:** a running job shows "Mark the job complete when the
  work is done. Closeout starts from there." and the button **Mark production complete**.
  One click, with Undo; the PM's four checks and Submit appear at once. It is recorded in
  the job's Activity.
- **Timeline:** the "Mark complete" button is gone from the project page's footer and from
  the prompt that lists a PM's late jobs. The prompt still opens each job, and its hint now
  says to mark it complete in Office.
- **The tour:** its Timeline step asks only for a department; completion is the first click
  of its closeout step.

![](screenshots/after-office-mark-complete.png)

## Decided with the owner (2026-12-09)

- Timeline's button is removed, not kept beside Office's.
- The button sits on the Closeout tab, with the wording above.
- A job whose last install or shipping date has passed still completes by itself.

## How it was checked

`tests/test-v1730.js` (the button, what it writes, that closeout starts, the Activity row),
`tests/test87.js` (Timeline has no button; a job completed in Office clears Timeline's late
warnings), `tests/test-v1840.js` (the tour). The full suite, last.

## Known limits

- Timeline's Setup still has its Status picker, Complete included. It is how a job is
  reopened, so it stays.
- Office is open to admins only. Someone who isn't an admin can no longer mark a job
  complete with a button.
- No data changed and no column was added: Office writes the same status Timeline wrote.
