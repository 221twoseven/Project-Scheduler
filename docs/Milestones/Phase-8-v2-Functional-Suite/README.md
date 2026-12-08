# Phase 8 — v2, the functional suite

The build of v2: Office and People to their whole wireframes, and one pilot job run from
lead to closeout with nothing typed twice. Started 2026-12-03.

- **What v2 is, and each product's test:** [`docs/Decisions.md`](../../Decisions.md), "What
  v2.0.0 means".
- **The work, in order:** [`docs/TODO.md`](../../TODO.md), "Now — build v2".
- **How this effort began:** [`2026-12-03-v2-definition.md`](2026-12-03-v2-definition.md).

Everything here ships to `development` and shows on `/preview/` only. `main` gets v2.0.0
when v2's tests pass and the owner says so; until then it gets hotfixes only.

## How this folder is organized

- **One record per pull request**, flat in this folder, named
  `YYYY-MM-DD-<product>-<slug>.md`. The product is `office`, `people`, `timeline` or
  `systems` (the Systems page, shared code, anything across products), so a listing sorts by
  date and reads by product.
- **Screenshots** in `screenshots/`, named `before-<product>-<slug>.png` and
  `after-<product>-<slug>.png`. A new page has no "before": it gets the wireframe's view
  beside the built one, `wireframe-<product>-<slug>.png` and `after-<product>-<slug>.png`.
- **Specs the owner applies** (lists and columns) in `specs/`, one file per spec, named like
  a record. A spec is a deliverable of its own, so it isn't buried in a record.
- **Each record says** which wireframe page it builds, what works, what is drawn locked and
  why, and which of v2's tests it moves.

## The build, as planned

Twelve build pull requests (a thirteenth, the estimator, added by the owner on 2026-12-04), and up to five for corrections from the owner's reviews on
preview (owner, 2026-12-03). The record column is filled as each one merges.

| # | What it builds | Items | Record |
|---|---|---|---|
| 1 | A locked field, drawn one way; Office's rail, Projects register and project record | 126, 103 | [v1.68.0](2026-12-03-office-register-and-record.md) |
| 2 | Client details and contacts; the temporary lists' spec | 105, 127 | [v1.69.0](2026-12-03-office-client-details-and-contacts.md) · [the spec](specs/2026-12-03-systems-temporary-lists.md) |
| 3 | A job lead, and Office's Overview page | 45 | [v1.70.0](2026-12-03-office-leads-and-overview.md) |
| 4 | The estimate record | 44 | [v1.71.0](2026-12-04-office-estimate-record.md) |
| 5 | Cost codes; opening the project in Office; Timeline's "schedule this job" | 42, 43 | [v1.72.0](2026-12-04-office-opening-a-project.md) |
| 6 | Closeout, with the Meeting Sheet's closeout column; a project's documents and activity | 11, 10 | [v1.73.0](2026-12-04-office-closeout.md) |
| 7 | Financials, Reports and Administration, dollars locked | 104, 128 | [v1.74.0](2026-12-04-office-reports-administration.md) |
| 8 | People: the rail, the record's tabs, archive | 129 | [v1.76.0](2026-12-04-people-rail-tabs-archive.md) |
| 9 | People: the new fields and directory columns | 129 | [v1.77.0](2026-12-04-people-fields-and-directory.md) |
| 10 | People: the Availability, Organization and Administration pages; HR fields locked | 129 | [v1.78.0](2026-12-07-people-pages-and-checklists.md) |
| 11 | Each fact in one place; the Systems page's wording; Company Settings | 130, 131, 138 | [v1.80.0](2026-12-07-systems-page-and-company-settings.md) |
| 12 | The backend's case for management; who is an admin comes from the staff list alone | 132, 130 | [v1.81.0](2026-12-07-backend-case-and-admin-source.md) |
| 13 | The estimator, on the sample client (a thirteenth build: owner, 2026-12-04) | 134, 135 | [v1.75.0](2026-12-04-office-estimator.md) |
| 17 | A hands-on tour in Office, from a lead to a closed job (owner, 2026-12-08) | 141 | [v1.84.0](2026-12-08-office-tour.md) |
| — | The pilot job's first run, and the two faults it found | 18 | [v1.83.1](2026-12-08-pilot-first-run.md) |
| 16 | Print lines and a catalog to pick from, in the estimator (a sixteenth build: owner, 2026-12-08) | 136 | [v1.83.0](2026-12-08-office-print-lines-and-catalog.md) |
| 15 | The sample client's budget and invoices (a fifteenth build: owner, 2026-12-07) | 135 | [v1.82.0](2026-12-07-office-sample-budget-and-invoices.md) |
| 14 | The estimating workbook's six reports from the estimator (a fourteenth build: owner, 2026-12-07) | 137 | [v1.79.0](2026-12-07-office-estimate-reports.md) |

**Corrections** (up to five), newest last:

| # | After which build | What it corrected | Record |
|---|---|---|---|

Then the pilot job (item 18), and the release (items 88, 91).
