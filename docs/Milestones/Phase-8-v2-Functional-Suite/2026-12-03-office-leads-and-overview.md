# Office: job leads and the Overview page — v1.70.0

**Date:** 2026-12-03 · **Version:** v1.70.0 · **Build:** 3 of 12 · **Item:** 45 · **PR:** #265

**Wireframe pages built:** Office's Overview page and its "New lead" form
(`design/wireframes/TwoSeven-Office-Wireframe.html`).

## Why

A job began life as a grey "forecast" bar in Timeline, with no record of who the client's
contact was, what the job was, or who was chasing it. v2's test is one job carried from
lead to closeout with nothing typed twice, so the lead has to be entered once, in Office,
and every later step has to start from it. Office also had no home page: it opened on the
client list.

## What the owner applies first

**"+ New lead" shows once Part B of the lists spec exists in SharePoint:**
[`specs/2026-12-03-systems-temporary-lists.md`](specs/2026-12-03-systems-temporary-lists.md).
Part B is two new lists, `SystemsTemp_Leads` (this build) and `SystemsTemp_Estimates` (the
next one). Until then the Overview page still works, from Timeline's projects alone.

## What changed

- **Office opens on Overview.** Four counts (ready to open, active, needs closeout, leads
  and estimates), each opening the project register on that stage; Needs Attention;
  Current Projects; and the Project Open and Project Close queues. Nothing on the page is
  stored: it is worked out from the register.
- **"+ New lead"** takes the project's name, its client (picked from Clients; an inactive
  client isn't offered), that client's contact, the PM, a target date, the location, the
  scope and who is following up. A name and a client are required. Save offers Undo.
- **A lead in Needs Attention** says who is following up, or that no one is, and what it
  still lacks (PM, target date, scope).
- **A lead's record** has the same eight tabs as a project's. "Edit details" opens the
  form again, with the lead's **outcome**: Open, Won, Lost, Cancelled or Postponed.
- **The outcome moves the lead through the register.** Open and postponed leads sit under
  Leads; a won lead under Ready to open (and in the Project Open queue); a lost or
  cancelled one under Closed, kept with its history.
- **The client list is the Clients page**, at its own address. Old links to the client
  list, and Timeline's "add it in Office" link, open that page.

## Decisions made while building

- **A lead is never deleted** (owner, 2026-12-03). Undo takes a new one straight back off;
  later, one entered by mistake is marked Cancelled.
- **The form is a dialog over the page**, as in the wireframe, using the browser's own
  dialog (focus stays inside it, Esc closes it). A form with changes asks before it closes.
- **People are saved as a name and an ID**, as the account owner is, so a renamed person
  follows and one who has left still reads.

## Screenshots

Fictional data, stubbed sign-in, with Parts A and B present.

| Before (Office's home) | After (Overview) | The wireframe |
|---|---|---|
| ![](screenshots/before-office-home.png) | ![](screenshots/after-office-overview.png) | ![](screenshots/wireframe-office-overview.png) |

| The lead form | A lead's record |
|---|---|
| ![](screenshots/after-office-lead-form.png) | ![](screenshots/after-office-lead-record.png) |

## Known limits

- Timeline's existing Forecast projects still show as leads beside the new ones. They are
  not converted; they stop being made once a job is opened in Office (item 43).
- A lead does not reach Timeline until it is opened as a project (item 43).
- The Estimates stage, the "Needs closeout" count and the Project Close queue stay empty
  until the estimate record (item 44) and closeout (item 11) are built.
- Removing a client for good leaves its leads without a client; the queue then lists
  "client" as missing.
- `/preview/` writes to the live lists until a test site exists (item 17).

## Tests

`tests/test-v1700.js`. `tests/harness.js` answers for the leads list, opens and closes a
`<dialog>` (jsdom has no modal dialog), and opens the older Office suites on `#/clients`.
