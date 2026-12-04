# Office: Reports, Administration and the Financials tab — v1.74.0

**Date:** 2026-12-04 · **Version:** v1.74.0 · **Build:** 7 of 12 · **Items:** 104, 128 · **PR:** #269

**Wireframe pages built:** Reports, Administration, and the rest of a project's Financials tab
(`design/wireframes/TwoSeven-Office-Wireframe.html`). With this build every page of the
Office wireframe exists.

## Why

Management opens Office to see the whole portfolio, not one job at a time: how much is in
the pipeline, what is waiting on closeout, and how the cost codes are being issued. Those
two pages were the last of the wireframe not yet drawn.

## What the owner applied

Nothing new. The pages read what Office already reads.

## What changed

**Reports**

- **Four tiles:** Pipeline value, Active contract value and Closed known revenue are locked
  fields; Needs closeout is a live count.
- **Pipeline by Stage:** how many leads, estimates and jobs ready to open there are, each
  stage's value locked.
- **Closeout Exceptions:** each job in closeout, with its PM, how long ago its work ended,
  and its closeout status. A line opens the job's Closeout tab.
- **Active Project Financials:** a row per active job; its five figures are locked.

**Administration**

- **Cost Code Registry:** a row per client with its alias, how many codes it has been
  issued, and the next code Office will issue. A client with no alias, and two clients on one
  alias, are marked.
- **Integrations:** what is true today. QuickBooks and TimeClock+ are not connected (their
  steps are recorded by hand); Timeline and SharePoint are; the Systems database isn't built.
- **Access & Responsibilities:** the wireframe's five roles, marked as not enforced yet.

**A project's Financials tab**

- **Billing state** is live (Not invoiced, Invoice sent, Exception), from closeout.
- A line names where each figure will come from once it is connected.

## Decisions made while building

- **The numbering was checked against the cost code workbook** (the owner's copy,
  2026-12-04). The workbook's rule is the client's alias, two or three letters, then three
  digits, the next number one after the client's last. Office's opening already counted that
  way; the registry and the opening now share one function, so they can't disagree.
- **An alias inside another alias is not confused:** `ALD042` is never counted as one of
  alias `AL`'s codes. The workbook has such pairs.
- **The workbook's history is pasted in by the owner**, not imported by the app: Claude
  wrote its codes out, once each, as a list for the `Title` column of `SystemsTemp_CostCodes`.
  The workbook lists some codes twice; the list has each once, since the column refuses
  duplicates.
- **Nothing on these pages writes.**

## Screenshots

Fictional data, stubbed sign-in.

| Before (`#/reports` opened the Overview page) | Reports |
|---|---|
| ![](screenshots/before-office-reports.png) | ![](screenshots/after-office-reports.png) |

| Administration | A project's Financials tab |
|---|---|
| ![](screenshots/after-office-administration.png) | ![](screenshots/after-office-financials-billing.png) |

## Known limits

- Every dollar figure is locked until the Systems database.
- No report by period and no export.
- The registry does not edit an alias; that is done on the client's record.
- The roles are not enforced until the owner names the people.
- `/preview/` writes to the live lists until a test site exists (item 17).

## Tests

`tests/test-v1740.js`. Two older assertions on the rail now allow its two new pages
(`test-v1680`, `test-v1700`).
