# People: the new fields and the directory — v1.77.0

**Date:** 2026-12-04 · **Version:** v1.77.0 · **Build:** 9 of 12 · **Item:** 129 (its second part) · **PR:** #272

**Wireframe parts built:** the directory's layout and the Overview tab's Work Profile
(`design/wireframes/TwoSeven-People-Wireframe.html`).

## Why

A person's record held contact details and a schedule. The wireframe's record also says who
they report to, how they are engaged, what they are skilled at, and carries a note. Those
four things had nowhere to be kept.

## What the owner applied

Part E of [the lists spec](specs/2026-12-03-systems-temporary-lists.md): `reportsTo`,
`reportsToId`, `skills`, `engagement` and `profileNote` on `ShopTimeline_Staff`. Each field
shows once its column exists; a staff list without them works as before.

## What changed

**The four fields** (admins, from Edit)

- **Reports to:** picked from the people in People. Saved as the person's ID with their name
  beside it, so a renamed manager follows and one who has left still reads.
- **Engagement:** Employee, Freelance, Contractor or Seasonal. Choosing Freelance ticks the
  older Freelance box, which Timeline reads, and unticking the box sets Employee.
- **Skills:** typed with commas between them; shown as chips, and searchable.
- **Profile note:** a note admins keep about the person. Not private HR detail.

**The directory, in the wireframe's layout** (owner, 2026-12-04: "Wireframe layout, today's
columns kept")

- The table runs the full width; the record sits under it. The divider that was dragged
  between the two panes is gone. Column resizing stays.
- Two more columns: **Department** and **Engagement**, both sortable.
- Search finds a person by skill, as well as by name, role, email and phone.

**The Overview tab** is two columns: Work Profile (email, phone, extension, reports to,
engagement, schedule, driver, departments, permissions, then the skills), and beside it
Availability and the Profile Note.

**Also in this build:** archiving a person removes their admin permission (owner,
2026-12-04). Undo gives it back; Restore does not.

## Evidence

Fictional data, stubbed sign-in.

| Before | After |
|---|---|
| ![](screenshots/before-people-directory.png) | ![](screenshots/after-people-directory.png) |

The editor's new fields:

![](screenshots/after-people-editor-fields.png)

## How it was checked

`tests/test-v1770.js`: the layout and the eleven columns; department and engagement in the
rows; search by skill and the two new sorts; the Overview tab's fields, chips and note; the
editor's four fields and what a save sends; Freelance and the Freelance box moving together;
a staff list without Part E; archiving an admin. Six older People suites were updated for
the two added columns and the removed divider.

## Known limits

- **Department and Engagement are the last two columns**, not next to the name as the
  wireframe draws them. That keeps the nine existing columns in place, so the column widths
  people have already saved still fit. On a narrow window the table scrolls sideways to
  reach them. Moving them beside the name is a small change if you prefer it.
- Someone made freelance only in Timeline's data keeps reading as Freelance from the older
  box until their engagement is saved.
- The Availability, Organization and Administration pages are the next build.
