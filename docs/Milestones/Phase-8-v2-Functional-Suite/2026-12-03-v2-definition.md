# What v2 is — the definition, and the work reordered to build it

**Date:** 2026-12-03 · **Version:** none (docs only) · **Item:** 125 · **PR:** #261

## Why

The owner, 2026-12-03: "v2 means we have a wholly complete and functional People and Office
app that is ready for production, or at least a pilot rollout for a single project. I cannot
show the incomplete Office app as it currently stands, or the people app for that matter, to
management and receive any kind of buy-in, because its currently limited functionality is no
better than the already in-use but disjointed excel sheets." And: "We are not launching v2
right now, we are building it."

The docs said otherwise. Since 2026-12-01 they called v2.0.0 "the Systems launch": promote
what was built, polished, and rename the repository. The work queue had become a launch
checklist, and three days went to contrast and type sizes.

## How the plan drifted

| When | What happened |
|---|---|
| 2026-08-28 | v2.0.0 reserved for the single-source-of-truth cutover: the manual stores frozen or retired |
| 2026-09-24 | Narrowed to "Timeline running on the shared registries" |
| 2026-09-29 | Systems defined: peer products over one shared dataset, built in the order a job moves, "nothing is typed in twice" |
| 2026-11-18 | "The launch" defined as the Systems page, Clients and People going live together "when complete". Complete was never defined in terms of function. The to-do file's "Now" became the launch |
| 2026-11-18 to 19 | The Clients app built to the Clients wireframe, then renamed Office |
| 2026-11-25 | The Office wireframe arrived. It was reconciled on paper (item 102) under two rules, "money is never kept in a SharePoint list" and "leads and estimates are built once, on the chosen platform", which put nearly all of it behind the Azure database; the one buildable part was placed after the launch |
| 2026-12-01 | "v2.0.0 is the Systems launch" recorded. The owner's words that day were about the rename only; the rest was Claude's inference |
| 2026-12-02 | Office's tile on the Systems page reworded to fit what was built |

Nothing in the queue led to a working Office. That is why it didn't match its wireframe.

## What was ruled, 2026-12-03

- **v2 is a complete, functional suite**, met when one real job goes from lead to closeout
  through Systems with no fact typed twice, management can open every page of People and
  Office and see a finished product, and the only locked fields are those waiting on the
  backend's approval. Each product's part and its test: `docs/Decisions.md`, "What v2.0.0
  means".
- **Office is built to the whole Office wireframe; People to the whole People wireframe.**
- **A field that needs the Azure database is drawn locked.** Every dollar figure is one;
  money is still never kept in a SharePoint list. So are People's HR-private fields.
- **Everything else works and saves now**, in temporary SharePoint lists that are not the
  production store. The Azure database no longer holds up v2; it becomes what management
  signs off.
- **Timeline's list is the company's one project list.** Office opens the job there;
  Timeline schedules it.
- **The pilot is one new job, from the lead.**
- **v2 replaces** the Master Project Tracker's shared columns, the Master Cost Code List,
  the client master workbook, and the estimate and forecast sheets.
- **`main` gets v2.0.0 only when v2's tests pass.** Polish waits.

## What changed in the repository

- `docs/Decisions.md`: "What v2.0.0 means" rewritten; "Office in v2" added; the
  project-list question moved to Decided; the data-platform entry says Azure doesn't gate
  v2; the roadmap's introduction.
- `docs/TODO.md`: "Now" is the build of v2, in order. New items 126 to 132; items 103, 105,
  45, 44, 42, 43, 11, 10, 104 and 18 re-scoped and moved into it. Item 26 carries the
  owner's 2026-12-02 ruling on status and badges.
- `design/wireframes/TwoSeven-Office-Wireframe.html`: the Office wireframe, in the
  repository for the first time.
- `CLAUDE.md`: a wireframe is the build target, in function as well as look.
- `docs/Office-Reconciliation.md`: a dated note on what today's rulings replace.

No app file changed.

## Known ceilings and follow-ups

- **What the built apps lack against their wireframes** was inventoried the same day; the
  gaps are the items in "Now". In short: Office has a client list and past projects, and no
  contacts, register, project record, lead, estimate, cost code, opening, closeout,
  financials, reports or administration. People has the directory, the import and merge,
  and no tabs, reports-to, skills, availability grid, organization page or checklists.
- **Still needed from the owner:** the three workbooks' headers and the cost-code rules;
  who uses Office in the pilot and who verifies closeout; which People spreadsheet v2
  retires; the pilot job's name ("Waiting on someone" in `docs/TODO.md`).
- **On SharePoint, opening a job can't be one transaction** (item 43), and nothing below
  the UI protects a column. Both are limits of the temporary lists, and part of the
  backend's case (item 132).
- **A data-consolidation strategy for the company's other stores** (Installations, Install
  Log, the Master Calendar, 27 Events, PTO approvals, Material Deliveries, 27 Employees) was
  planned on 2026-08-28 and never written. It isn't part of v2; it is noted here so it isn't
  lost again.
