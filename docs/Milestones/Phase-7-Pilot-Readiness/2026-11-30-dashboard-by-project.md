# My Dashboard grouped by project — v1.64.0

**Date:** 2026-11-30 · **Version:** v1.64.0 · **Item:** 106 · **PR:** #242

## What changed

The owner: *"My Dashboard is noisy and doesn't really make sense."* The dashboard was the
Departments view filtered to one person, so every phase of every project shared that person's
single row. Phases were stacked by start date into whichever line was free: a bar's height
meant nothing, and one project's phases scattered across lines. The sidebar beside it was a
separate date list ("+2 more") that didn't line up with the bars. On the wording: "Yes, build it".

- **One row per project** inside each department section, holding only your phases on it.
  They stack only where they overlap. Work running now comes first, then upcoming work, by its
  earliest phase; projects whose phases have all ended sink to the bottom.
- **The sidebar row** names the project, with "client · cost code" under it. The per-phase
  date list is gone.
- **A dashboard bar** shows its phase name only ("Shop Drawings"); a phase with no name of its
  own shows its department.
- **Everywhere a bar shows "name · cost code"**, the cost code is dropped when the name
  already includes it: "AB100 – Lobby Wall", not "AB100 – Lobby Wall · AB100".
- Another person's Summary groups the same way, and so does the dashboard's print.
- A click on a row's empty space opens New Phase on that project, for you. Dragging a bar
  between dashboard rows no longer tries to reassign it (rows are projects now, not people).

## Screenshots

| Before | After |
|---|---|
| ![before](screenshots/before-dashboard-by-project.png) | ![after](screenshots/after-dashboard-by-project.png) |

Fictional seed data, stubbed sign-in.

## Limits and follow-ups

- Time off still draws across each project row of your roster department (it drew across your
  one row before), and the bars still hatch where you're out.
- The New Phase dropdown still lists "name · cost code"; only bar labels changed.
