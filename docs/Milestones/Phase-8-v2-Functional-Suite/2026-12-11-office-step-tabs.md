# Office: a record's tabs are the job's steps (v1.87.0, item 146)

**Date:** 2026-12-11 · **Release:** v1.87.0 · **PR:** [#289](https://github.com/221twoseven/Project-Scheduler/pull/289) · **Follows:** [item 145](2026-12-11-office-usability-fixes.md)

## Why

Item 145 put a stage bar under each record's name (Lead › Estimate › Approved › Open project › …)
to show that a lead is not a project until it is opened. Above the tabs, it read as a second row of
tabs. The owner: "Instead of two rows, lets remove what we just made (the progress bar), and instead
make the register labels reflect the actual steps".

## What changed

- **The tabs are the steps**, in order and on one line: Overview › Lead › Estimate › Open project ›
  Schedule › Financials › Closeout › Documents, then Activity apart. A tick marks each step done and
  a dot the current one; each says so to a screen reader. A lost or cancelled lead, and a project
  from before Timeline, show no marks; a project made in Timeline skips the lead's steps. A narrow
  window scrolls the tabs instead of wrapping them.
- **A Lead tab** holds the lead's own details (contact, location, scope, who follows up, outcome);
  the Overview keeps the summary.
- **The client's approval is Open project's first step:** Record client approval moves from the
  Estimate tab to the top of Open project, before the five opening checks. The tour follows it.
- **Approved:** a lead the client approved is labelled Approved on its record and in the Projects list.
- **Schedule has a calendar:** the job's phases as Timeline has them, one month at a time, Monday
  first, today outlined. Phases only (no subtasks, no notes), nothing to edit. The tour's Schedule
  step says the job's Outlook calendar events will show there later.

## Screenshots

Taken in Chrome on the stubbed page, which uses made-up data (2026-12-11).

| Before (v1.86.0) | After (v1.87.0) |
|---|---|
| ![](screenshots/before-office-record-stage-bar.png) The stage bar above the tabs | ![](screenshots/after-office-record-step-tabs.png) The tabs are the steps, ✓ done, • current |
| — (new tab) | ![](screenshots/after-office-lead-tab.png) The Lead tab |
| ![](screenshots/before-office-approval-on-estimate.png) Approval on the Estimate tab | ![](screenshots/after-office-approval-on-open-project.png) Approval first on Open project |
| ![](screenshots/before-office-schedule-tab.png) Schedule: summary only | ![](screenshots/after-office-schedule-calendar.png) Schedule: the month calendar |

Tests: `tests/test-v1860.js` (U6, U7); `test-v1680`, `test-v1700`, `test-v1710` and `test-v1840`
follow the new tabs and the approval's new place.

## Limits left in place

- The Projects page's filter, the Overview count and the Reports pipeline still say Ready to open.
- The calendar is redrawn from the loaded phases each time the record is drawn, and shows phases
  only: syncing the job's Outlook events is future work with no item yet.
