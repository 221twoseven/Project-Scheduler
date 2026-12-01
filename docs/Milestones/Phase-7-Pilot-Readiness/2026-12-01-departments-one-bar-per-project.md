# One bar per project per person on the Departments view — v1.65.0

**Date:** 2026-12-01 · **Version:** v1.65.0 · **Item:** 107 · **PR:** #PRNUM

## What changed

The owner, on the home page's Departments view: *"homepage gantt with all people visible does
not need subtasks, only overall project assignments … A single row per project for each person
is enough, but different projects should never share rows."* Item 106 had fixed My Dashboard
only; the Departments view still packed every phase of every project into a person's row by
start date, so one line mixed projects and the date list beside it didn't line up.

- **One line per project** in every person's row (and every department or free-text lane),
  holding one bar from the first phase on that project to the last. No phase bars, subtasks or
  milestones: those stay on the project page. Two projects never share a line.
- Lines run **current work first**, then upcoming work, by its earliest phase; projects whose
  phases have all ended sink to the bottom.
- **The list beside the person** names one project per line (its cost code, or client · name
  when it has none), level with its bar, with its dates. No more "+2 more".
- **The bar** reads the project's name, with a cost code the name doesn't already carry. A
  click opens the project; a click on an empty spot on a line starts New Phase on that line's
  project, for that person. Print draws the same bars.
- **My Dashboard is unchanged:** it keeps your phases, one row per project (item 106).

## Screenshots

| Before | After |
|---|---|
| ![before](screenshots/before-departments-one-bar-per-project.png) | ![after](screenshots/after-departments-one-bar-per-project.png) |

Fictional seed data, stubbed sign-in.

## Limits and follow-ups

- Phases can no longer be dragged on the Departments view, to move dates or to reassign them;
  the project page and My Dashboard still drag.
- Time off still draws across the person's whole row.
