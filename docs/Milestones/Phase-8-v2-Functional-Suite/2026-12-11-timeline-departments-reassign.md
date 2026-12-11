# Timeline: reassign people on the Departments view — v1.88.0

**Date:** 2026-12-11 · **Version:** v1.88.0 · **Item:** 139 · **Tracker:** #44 · **PR:** #290

## Why

A department manager reported (2026-12-08): "I changed the drafter on a job … but in the
departments view it is under the wrong person", and every bar there was locked. He asked to
drag drafting jobs between designers and to stretch or shorten them. The owner approved the
spec on 2026-12-11.

## What changed

| Found | Cause | Now |
|---|---|---|
| The job stays on the old drafter's row after the drafter changes | A role change handed over only bars crewed by *exactly* the old role list. A subtask crewed "Leo, Sam", or crewed "Leo" when the role was "Leo, Sam", was skipped | A bar whose crew includes an old holder hands over: the old holder leaves its crew from today, the new one joins, anyone else stays. Days already worked keep the old holder, as before |
| Nothing said a subtask was still held by the old drafter | The "Hand over from today" note checked only the department's main line and its ranges | The note also lists PM and Technical Design subtasks held by someone who no longer has the role, and its button hands them over |
| Bars on the Departments view couldn't be dragged | Item 119 drew one bar per project per person and left it undraggable | Drag a project bar to another person in the same department: the role swaps the dragged person for the target, and their phases and subtasks on that job follow from today. One save, one Undo |
| A job couldn't be stretched or shortened there | (same) | The bar's left end moves the person's first phase on the job, the right end the last, the middle shifts them all. A pin and Protect dates hold |

Reassigning by drag needs the Project settings permission (the team is a project setting);
moving dates needs Phase edits, as on every bar.

## Evidence

Window Bays' drafter changes from Leo to Teresa, and Leo also shares a subtask with Sam.

| Before (v1.86.0) | After (v1.88.0) |
|---|---|
| ![before](screenshots/before-timeline-departments-reassign.png) | ![after](screenshots/after-timeline-departments-reassign.png) |

Before, Leo's row still shows Window Bays. After, only the days he already worked stay with him
(behind "1 more"), and the job is on Teresa's and Sam's rows.

Tests: `tests/test-v1880.js`; `test-v1420` (the role hand-over) still passes unchanged.

## Limits left in place

- Main Shop Fab's subtasks never get the hand-over note: v1.42.0 ruled they are the
  fabricators' own.
- A drag reassigns only within one department; it never moves a phase to another department.
- Hotfixed to `main` as v1.55.8 ([#292](https://github.com/221twoseven/Project-Scheduler/pull/292), 2026-12-11), so users have it now.
