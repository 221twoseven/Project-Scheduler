# Office: the Sample client's budget and invoices — v1.82.0

**Date:** 2026-12-07 · **Version:** v1.82.0 · **Build:** 15 (added by the owner, 2026-12-07) · **Item:** 135 (finished) · **PR:** #277

## Why

The Sample client existed so the estimator could be shown working, but a sample job went
dark after its estimate: budget, costs and invoices were locked like every other client's.
The owner asked for "a single sample client through which to create a sample project that
we can run from lead to closeout… all estimate and invoicing steps with real fields for
number entry" (2026-12-04).

## The owner's step

Create one list, [Part G of the lists spec](specs/2026-12-03-systems-temporary-lists.md):
`SystemsTemp_ProjectMoney`, with one extra column, `figures` (Multiple lines of text,
plain text). Until it exists, a sample project's Financials tab says "The sample's budget
and invoices aren't set up in SharePoint yet." and its fields stay locked.

## What changed

On an **opened project of the Sample client**:

- **Financials, Budget & Actuals:** Approved value comes from the approved estimate. You
  type the Original cost budget, Actual cost, Open commitments and Uncommitted cost to
  finish. Forecast final cost, Forecast variance and Forecast margin are worked out.
- **Financials, Billing:** Contract value, Invoiced, Payments received, Unbilled balance and
  Outstanding receivables are worked out from the invoices.
- **Invoices:** add, fill in (number, date, amount, paid) and remove, with Undo.
- **Overview, Project open and Closeout** show the same figures where they were locked.

On **Reports**, the three totals, each stage's value and the Active Project Financials rows
show the Sample client's figures, under a line that says whose they are.

Every other client's dollar fields stay locked, and nothing is saved for them.

## Evidence

Made-up figures on a made-up client, stubbed sign-in.

| A sample project's Financials | Reports |
|---|---|
| ![](screenshots/after-sample-financials.png) | ![](screenshots/after-sample-reports.png) |

## How it was checked

`tests/test-v1820.js`: the tab's fields and worked-out figures; the row made on the first
figure and changed after; invoices added, filled in, removed and brought back; the figures
on the other tabs; another client's project locked and unwritten; Reports' totals and row;
and the tab before the list exists.

## Known limits

- **Sample client only.** A real job's money still waits on the Systems database.
- A sample lead has no budget until it is opened as a project.
- The final invoice is the latest one dated, not one marked final.
- A project's whole set of figures is saved on each change, so if two people edit the same
  project at once the later save wins.
- Office does not stop a second client being marked Sample.
