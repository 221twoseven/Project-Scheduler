# Office: a past project's details — v1.63.0

**Date:** 2026-11-30 · **Version:** v1.63.0 · **Item:** 95 (the launch) · **PR:** #238

## What changed

The owner picked the fields: *"Description, venue, and project folder link."* Project folders
are on the shop's server drive, not SharePoint, so the folder is kept as its location, with no
drive letter in the wording. On the wording: "Wording OK".

- **The past-project form** gains **Venue** ("Venue or address"), **Description** ("What the
  job was", a box) and **Project folder** ("The folder's location").
- **A past project's name opens its Project Details:** Cost code, Dates, Venue, Team,
  Description and Project folder, then **Edit project** (the form as before) and **Back to**
  the client. Saving or cancelling the form returns to the details.
- **Copy** puts the folder's location on the clipboard, to paste into File Explorer's address
  bar. Browsers won't open a drive folder from a web page (they block `file:` links), so there
  is no link. If the browser refuses the copy, the location is selected for Ctrl+C.
- **The "Before Timeline" tag is gone** from a client's project history.

The three new columns on `ShopTimeline_PastProjects` are `description`, `venue` and
`folderPath` (see item 95 in `docs/TODO-Done.md`). The owner added them the same day. Office reads the list's
columns when it loads, and shows and saves a field only when its column exists, so a save
never fails on a missing column.

## Screenshots

| Before: the history | After: the history |
|---|---|
| ![before](screenshots/before-office-past-history.png) | ![after](screenshots/after-office-past-history.png) |

| After: Project Details | After: the form |
|---|---|
| ![details](screenshots/after-office-past-details.png) | ![form](screenshots/after-office-past-form.png) |

Before, a click on the name opened the form directly
([before](screenshots/before-office-past-click.png)). Fictional seed data, stubbed sign-in.

## Limits and follow-ups

- The details panel is shaped like the project record's Overview, so the Projects register
  (item 103) can reuse it.
- A column added while Office is open shows after a reload.
- The client's contact for the job waits on client contacts (item 105).
