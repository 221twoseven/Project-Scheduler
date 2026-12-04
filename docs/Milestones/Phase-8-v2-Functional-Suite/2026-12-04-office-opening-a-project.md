# Office: cost codes and opening a project — v1.72.0

**Date:** 2026-12-04 · **Version:** v1.72.0 · **Build:** 5 of 12 · **Items:** 42, 43 · **PR:** #267

**Wireframe page built:** the Project open tab of a project's record
(`design/wireframes/TwoSeven-Office-Wireframe.html`).

## Why

A project began in Timeline: someone typed its name, picked its client and typed a cost
code from the workbook. Nothing checked the code, and nothing tied the project to the lead
or the estimate it came from. v2's test job is entered once, as a lead, and every later step
starts from that record. This build is the step where the lead becomes a project.

## What the owner applies first

**Part C of the lists spec:**
[`specs/2026-12-03-systems-temporary-lists.md`](specs/2026-12-03-systems-temporary-lists.md).
Two new lists, `SystemsTemp_CostCodes` (with "Enforce unique values" on `Title`) and
`SystemsTemp_Handoffs`, and five columns on `ShopTimeline_Projects`. Until they exist, the
Project open tab says "Opening a project isn't set up in SharePoint yet." and Timeline's New
Project is unchanged. A "Notes" column is SharePoint's "Multiple lines of text", plain text.

## What changed

**In Office**

- **The Project open tab** has the wireframe's five-line checklist. Three lines are worked
  out from the record: an approved estimate and a scope; a PM and a client contact; a
  target date and its certainty (Confirmed, Tentative or To be decided, picked there). Two
  are ticked by the person opening: accounting setup reviewed, TimeClock+ handoff prepared.
  A line that isn't met says what it needs.
- **"Open project"** waits for all five. It then:
  1. issues the cost code;
  2. creates the project in Timeline's list from the lead (name, client, code, PM, date,
     location, scope, contact, date certainty);
  3. links the lead to the project.
- **The cost code** is the client's alias, then three digits ("ALD042", "CG001"). The
  number is the next after the highest that alias already has, counting Timeline's
  projects, past projects and codes already issued. Nobody types it.
- **Two people can't get the same code.** The list refuses a code twice; Office then takes
  the next.
- **After opening**, the tab shows the code and the two handoffs, QuickBooks and
  TimeClock+, each "Pending" until someone clicks "Mark as recorded".

**In Timeline** (from the moment the Projects list has `leadId`)

- **"+ New Project" schedules a job opened in Office.** It asks for the job; the job's
  name, client, cost code, PM and date arrive filled and can't be changed there. Creating
  gives that project its phases; it makes no second project.
- **A job Office opened keeps those fields locked** on its own page in Timeline.

## Decisions made while building

- **The alias is whatever Clients holds**, two letters or three (owner, 2026-12-04).
- **Picker only, now** (owner, 2026-12-04): Timeline no longer creates a project by typing.
- **The steps run in an order a retry can finish.** SharePoint can't do the three writes as
  one. If it stops after the code, the code stays held for that lead and the next try
  uses it; the message says so.
- **A lead whose project is later deleted in Timeline is a lead again**, and reopens under
  the same code.
- **A handoff with no row is pending.** Nothing is written until it is marked.

## Screenshots

Fictional data, stubbed sign-in, with Part C present.

| Before (a lead's Project open tab) | The checklist | Ready to open |
|---|---|---|
| ![](screenshots/before-office-project-open.png) | ![](screenshots/after-office-opening-checklist.png) | ![](screenshots/after-office-opening-ready.png) |

| After opening | Timeline: scheduling the job |
|---|---|
| ![](screenshots/after-office-opened-project.png) | ![](screenshots/after-timeline-schedule-a-job.png) |

## Known limits

- Opening can't be undone from Office.
- The two ticks and the date's certainty are kept only until the job is opened or the page
  is left.
- The Master Cost Code List's fuller rules aren't applied: the workbook hasn't been
  supplied. A new client's alias is still chosen by hand, with no check against similar
  names. Old projects' codes aren't entered in the registry (they are still counted).
- A handoff has no "failed" state, external ID or export yet.
- Every Office user (admins today) may open a job.
- Timeline's button still reads "+ New Project" and its last step "Create project".
- Timeline's sample projects, offered on an empty list, are still created in Timeline.
- `/preview/` writes to the live lists until a test site exists (item 17). **Once Part C
  exists, nobody can create a project by typing on `/preview/`; `main` is unchanged.**

## Tests

`tests/test-v1720.js`. `tests/harness.js` answers for the two new lists and remembers a
created code and project.
