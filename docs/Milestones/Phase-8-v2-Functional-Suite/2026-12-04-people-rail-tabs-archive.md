# People: the rail, the record's tabs, Archive — v1.76.0

**Date:** 2026-12-04 · **Version:** v1.76.0 · **Build:** 8 of 12 · **Item:** 129 (its first part) · **PR:** #271

**Wireframe parts built:** the rail and the person record's four tabs
(`design/wireframes/TwoSeven-People-Wireframe.html`). No new data.

## Why

People was Timeline's old staff page, moved as it was. v2 builds it to its wireframe. This
is the part that needs nothing new in SharePoint: the frame the later pages hang from, the
record in tabs, and archiving a person instead of deleting them, so that someone who leaves
keeps their history.

## What the owner applied

Nothing. Archiving uses the staff list's existing `status` column.

## What changed

**The rail.** People has the side rail Office has. It lists Directory, the one page so far;
Availability, Organization and Administration join it as they are built.

**A person's record, in tabs**

- **Overview:** the profile as before: email, phone, schedule, departments, availability,
  permissions.
- **Assignments:** how many phases and projects they are on and their current projects, each
  a link to Timeline. This was the "On the schedule" line.
- **Administration:** their employment status (HR's), and payroll source, company ID and pay
  basis as locked fields.
- **Activity:** says People keeps no history yet.

**Archive instead of Remove** (owner, 2026-12-04: "An Archive button in People")

- In the editor, **Archive** is where Remove was. It asks first, then marks the person
  Archived, with Undo.
- An archived person leaves the list, and the pickers in Timeline and Office. Their name
  stays on the work they did.
- The department filter gains **Archived**, to see them. Their record offers **Restore** and
  **Remove for good**.
- The Employee Contacts import leaves an archived person's status alone.
- The only admin can't be archived.
- A staff list with no `status` column keeps Remove, as before.

**Also in this build**

- **The toast's Undo button** in Office and People was a white box with white text: its
  style lived only in Timeline. It now lives in the shared stylesheet (the owner's report,
  2026-12-04).

## Evidence

Fictional data, stubbed sign-in.

| Before | After: the rail and the tabs |
|---|---|
| ![](screenshots/before-people-record.png) | ![](screenshots/after-people-record-tabs.png) |

An archived person, under the Archived filter, in the editor:

![](screenshots/after-people-archived.png)

| The toast, before | After |
|---|---|
| ![](screenshots/before-office-toast.png) | ![](screenshots/after-office-toast.png) |

## How it was checked

`tests/test-v1760.js`: the rail; each tab by click and by arrow key; an archived person out
of the list and under the filter; Archive's question, save, toast and Undo; Restore; the last
admin; a list with no status column; Timeline's and Office's pickers; the toast's styles.
Three older People suites were updated: they looked for the schedule lines in their old
place.

## Known limits

- The directory keeps today's columns and its side-by-side layout. The wireframe's table and
  the new fields are the next part of item 129.
- Activity keeps no history yet.
- An archived person who is an admin keeps that permission until it is unticked.
- Restore clears the status; the next import writes HR's status back.
