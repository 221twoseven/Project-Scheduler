# Office: the estimate record — v1.71.0

**Date:** 2026-12-04 · **Version:** v1.71.0 · **Build:** 4 of 12 · **Item:** 44 · **PR:** #266

**Wireframe page built:** the Estimate tab of a project's record
(`design/wireframes/TwoSeven-Office-Wireframe.html`).

## Why

Whether a quote had gone out, which revision the client was looking at, and what showed
that they approved it lived in email and in the estimate sheets. v2's test job goes from
lead to closeout with nothing typed twice, and the step between "lead" and "open the
project" is the client's approval of an estimate. That fact now has one place.

## What the owner applies first

**The Estimate tab records once Part B of the lists spec exists in SharePoint:**
[`specs/2026-12-03-systems-temporary-lists.md`](specs/2026-12-03-systems-temporary-lists.md).
Part B is two new lists, `SystemsTemp_Leads` (build 3) and `SystemsTemp_Estimates` (this
build). Until the second exists, the tab says "Estimates aren't set up in SharePoint yet."

## What changed

- **A lead's Estimate tab** shows its estimate: number, revision, state, the dates it was
  sent and approved, who recorded the approval and what shows it, and the history of its
  revisions.
- **"Create estimate"** makes revision 1, a draft. Office issues the number, the next after
  the highest in use, from EST-001. Nobody types it.
- **"Mark as sent"** records the date it went to the client.
- **"Create revision"**, on a sent estimate, makes the next revision as a draft and takes a
  note of what changed. The revision before it is kept, marked Superseded.
- **"Record client approval"** takes the date and the evidence (an email, a signed estimate,
  a PO number). Who recorded it is the person signed in. The lead is marked Won in the same
  step, and the job moves to Ready to open.
- **The register follows.** A lead with an estimate sits under Estimates, with its number in
  the "Cost code / estimate" column; its next action reads Prepare estimate or Await client
  approval. The Overview page's "Leads & estimates" count opens the register on both stages.
- **Every price is a locked field:** Client price, Estimated cost, and the estimate's work
  packages. No list holds a dollar figure.

## Decisions made while building

- **Office issues the estimate's number** (owner, 2026-12-04).
- **Recording the approval marks the lead Won** (owner, 2026-12-04). An approved estimate,
  not the Won outcome alone, is what makes a job Ready to open: a lead marked Won by hand
  stays where it is, with "Record client approval" as its next action. Before the estimates
  list exists, a Won lead is still Ready to open, as in build 3.
- **An approved estimate is never changed.** It offers no further step.
- **A project opened from a lead keeps its estimate**, read-only, on its own Estimate tab.

## Screenshots

Fictional data, stubbed sign-in, with Part B present.

| Before (a lead's Estimate tab) | After |
|---|---|
| ![](screenshots/before-office-estimate-tab.png) | ![](screenshots/after-office-estimate-tab.png) |

| Recording the client's approval | A new revision | The register |
|---|---|---|
| ![](screenshots/after-office-estimate-approval.png) | ![](screenshots/after-office-estimate-revision.png) | ![](screenshots/after-office-register-estimates.png) |

## Known limits

- No line items, pricing or budget view. Every dollar figure waits for the Systems
  database; the estimator discovery in item 44's notes is its input.
- Whether a change order after approval is a new revision or its own record is still open.
- An estimate is never deleted. Undo takes a new one straight back off.
- Two people creating an estimate in the same second can get the same number. The Systems
  database will issue it.
- `/preview/` writes to the live lists until a test site exists (item 17).

## Tests

`tests/test-v1710.js`. `tests/harness.js` answers for the estimates list.
