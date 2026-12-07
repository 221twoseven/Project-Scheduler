# People: Availability, Organization, Administration and the checklists — v1.78.0

**Date:** 2026-12-07 · **Version:** v1.78.0 · **Build:** 10 of 12 · **Item:** 129 (its third and last part) · **PR:** #273

**Wireframe parts built:** the Availability, Organization and Administration pages
(`design/wireframes/TwoSeven-People-Wireframe.html`). With this, People has every page of
its wireframe but Settings.

## Why

People was one page, the directory. The wireframe also answers three questions the directory
can't: who is in this week, who works where and for whom, and what is still to do when
someone joins or leaves.

## What the owner applied

Part E of [the lists spec](specs/2026-12-03-systems-temporary-lists.md), already in place
(2026-12-04): the list `SystemsTemp_Checklists`. Without it People has no checklists and
everything else works.

## What changed

**The rail** has four pages: Directory, Availability, Organization and, for admins,
Administration. Each has its own address, so Reload and a shared link reopen it.

**Availability:** the week, person by person. A day reads as the person's hours ("9–6"),
**In** (scheduled, no hours set), **Away** (time off), **By job** (a freelancer),
**Not available**, **Holiday** or **—** (not a working day for them). Previous week, This
week and Next week move it. A name opens that person's record.

**Organization:** each department with its people and titles, and the reporting lines: each
manager with their reports under them.

**Administration** (admins):

- **Employee Contacts:** the import, moved here from the Directory's header (owner,
  2026-12-07: "Administration only").
- **Freelancer Availability:** every freelancer and whether they are available.
- **Open Checklists:** each checklist with a line still open, and how far it is.

**A person's checklists** (admins, on the record's Administration tab): Start onboarding or
Start offboarding lays down the owner's starting lines. Tick a line and it records who and
when. Lines can be added or removed per person, and a checklist removed whole. Merging two
duplicate people moves the duplicate's checklist to the person kept; removing a person for
good removes theirs.

**Also in this build:** Department and Engagement sit beside the name in the directory
(owner, 2026-12-07: "Beside the name"). Column widths people had saved follow their columns.

## Evidence

Fictional data, stubbed sign-in.

| Availability | Organization |
|---|---|
| ![](screenshots/after-people-availability.png) | ![](screenshots/after-people-organization.png) |

| Administration | A person's checklist |
|---|---|
| ![](screenshots/after-people-administration.png) | ![](screenshots/after-people-checklist.png) |

The directory, with the two columns beside the name:

![](screenshots/after-people-directory-columns.png)

## How it was checked

`tests/test-v1780.js`: the rail for an admin and for everyone else; the week grid's seven
readings and its three buttons; departments and nested reporting lines; the Administration
page's three parts; a checklist's start, tick, untick, added line, removed line and removal,
each against the request it sends; no checklist list; leaving an open edit. Older People
suites were updated for the moved columns, the moved import button and the longer rail.

## Known limits

- **The wireframe's Settings page is not built.** Table density, notifications and access
  have nothing behind them yet.
- Availability is read-only. Time off and the weekly schedule are still entered on a
  person's record.
- Two people who report to each other show in no reporting line.
- The freelancer review is a list; nothing records that someone confirmed it.
- A checklist is saved one line at a time. Two admins ticking the same line at the same
  moment: the later tick wins.
