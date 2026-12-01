# Departments rows show today's projects — v1.65.1

**Date:** 2026-12-01 · **Version:** v1.65.1 (hotfix v1.55.5) · **Item:** 120 · **PR:** #248

## What changed

After item 119 gave each project its own line, the owner: *"Home page gaant now has a lot of
empty space because finished projects … fill up the per person row height. each person's row
should be collapsed by default to show only the current projects"* and *"dashboard also
includes projects in the past, and it should not."*

- **A person's row on the Departments view shows only the projects running today** (their
  dates include today).
- **A caret under the person's name** reads "2 more" when others are hidden; a click shows
  them for that person only, and "Show less" hides them again. No hidden projects, no caret.
  Someone with nothing running today keeps one empty line and the caret.
- **My Dashboard leaves out projects whose phases have all ended.** Upcoming ones stay.

## Screenshots

| Before | After |
|---|---|
| ![before](screenshots/before-departments-today-only.png) | ![after](screenshots/after-departments-today-only.png) |

Fictional seed data, stubbed sign-in.

## Limits

- An opened row closes again on reload.
- A search or spotlight doesn't open rows: a project not running today stays hidden until
  its person's row is opened.

## Follow-up — v1.65.2 (item 121, hotfix v1.55.6)

The owner: *"the expand button is overlapping other text"* and *"time off bars are also
conflicting."* The caret is now a line of its own under the person's name and department (the
row grows by that line), and a person's current and coming time off has its own line under their
projects instead of a block behind the whole row. Time off that has ended no longer shows on the
Departments view.

| Before | After |
|---|---|
| ![before](screenshots/before-departments-caret-timeoff.png) | ![after](screenshots/after-departments-caret-timeoff.png) |

## Follow-up — v1.65.3 (item 122, hotfix v1.55.7)

The owner, after seeing it: *"time off shouldn't be on it's own line, but should be where it was
previously, only superimposed on top of displayed phases/project bars instead of behind."* They
approved the light-stripe mockup. Time off covers the person's whole row again (not the caret
line), now drawn over the project bars with the same light stripes at 50%, so a project's
colour and name still show through. Clicks go through to the bar underneath. My Dashboard
draws it the same way.

| Before | After |
|---|---|
| ![before](screenshots/before-timeoff-over-bars.png) | ![after](screenshots/after-timeoff-over-bars.png) |
