# Office: closeout, documents and activity — v1.73.0

**Date:** 2026-12-04 · **Version:** v1.73.0 · **Build:** 6 of 12 · **Items:** 11, 10 · **PR:** #268

**Wireframe pages built:** the Closeout, Documents and Activity tabs of a project's record
(`design/wireframes/TwoSeven-Office-Wireframe.html`).

## Why

A job was "done" when its last install bar ended. Whether the PM had listed the change
orders, whether anyone had checked, and whether the balance invoice had gone out lived in
the Master Project Tracker and in people's heads. v2's test job ends at closeout: the last
of the steps a job takes, and the one the Tracker's AMPM meeting exists to chase.

## What the owner applied

Part D of the lists spec (owner, 2026-12-04): eight columns on `ShopTimeline_Projects` and
the list `SystemsTemp_Activity`. Parts A to C are applied too. Where a column or the list is
missing, its tab says "… isn't set up in SharePoint yet."

## What changed

**Closeout**

- **Which jobs:** a finished job goes through closeout if Office opened it. An earlier
  finished job stays Closed, with "Start closeout" on its Closeout tab for the ones worth
  running through it (owner, 2026-12-04).
- **The steps**, each on the job's Closeout tab:
  1. The PM ticks four lines and clicks "Submit for verification".
  2. "Verify closeout", or "Return to PM" with a reason.
  3. "Record invoice sent", or "Accounting exception" with a reason. An exception holds the
     job until "Resolve exception", or until the PM submits again.
  4. "Confirm reconciliation & close".
- **Every step records who took it and when, and offers Undo.**
- **Finished is not closed out.** Timeline still marks a job Complete when its work ends;
  that starts the clock. The job reads Closing out, with "Work ended Nov 13 · 21 days ago",
  until it is closed.
- **The register and the Overview page follow:** the Closing out stage, the Needs closeout
  count, the Project Close queue, and a next action per status (PM closeout, Director
  review, Issue balance invoice, Reconcile & close).
- **The invoice amount is a locked field.**

**Documents and Activity**

- **Documents** keeps the project's folder location (with Copy, as on past projects) and
  links to its key documents. A web address opens; anything else is shown as text.
- **Activity** lists each step on the lead and the project: created, estimate steps, the
  opening, handoffs, closeout steps, documents. Newest first, with who and when.

**Timeline**

- **The Meeting Sheet** shows "Closeout: Needs submission" (or the current status) under a
  finished job's status.

## Decisions made while building

- **Any Office user may take any step, for now** (owner, 2026-12-04). Limiting
  verification to the Project Director and invoicing to the Bookkeeper comes with the
  roles, once named.
- **Office writes only closeout's own columns** on a project's row, and Timeline never
  writes them, so neither app can overwrite the other.
- **The wireframe's status words are worked out** from two stored facts, the closeout
  status and the billing status: "Invoiced" is ready with the invoice recorded.
- **The log is a log.** An Undo adds its own line ("Undone: Project closed"); nothing is
  removed.
- **A step that isn't available yet now looks unavailable** (a disabled button is drawn
  faded). This also corrects "Open project" from build 5.

## Screenshots

Fictional data, stubbed sign-in, with Part D present.

| Before (a finished job's Closeout tab) | The PM's checklist | Ready for the invoice |
|---|---|---|
| ![](screenshots/before-office-closeout.png) | ![](screenshots/after-office-closeout-pm.png) | ![](screenshots/after-office-closeout-ready.png) |

| The Overview page | Documents | Activity |
|---|---|---|
| ![](screenshots/after-office-overview-closeout.png) | ![](screenshots/after-office-documents.png) | ![](screenshots/after-office-activity.png) |

## Known limits

- No reminder emails.
- The Director's "Hold for revision" is not its own step: a hold comes from an accounting
  exception, as in the wireframe.
- Unbilled scope does not block Ready; that needs the estimator's figures (item 134).
- Steps taken before this build are not in the activity log.
- The Meeting Sheet shows the status, not the age; comparing it with the Tracker's AMPM
  columns still waits on those columns (item 22).
- `/preview/` writes to the live lists until a test site exists (item 17).

## Tests

`tests/test-v1730.js`. `tests/harness.js` answers for the activity list.
