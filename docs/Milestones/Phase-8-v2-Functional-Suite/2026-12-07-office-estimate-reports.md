# Office: the estimating workbook's six reports — v1.79.0

**Date:** 2026-12-07 · **Version:** v1.79.0 · **Build:** 14 (added by the owner, 2026-12-07) · **Item:** 137 · **PR:** #274

## Why

The company's estimating workbook produces six outputs from an estimate. Office's estimator
took the same inputs and priced them the same way, but gave back only totals. The owner's
rule (2026-12-07): "If these outputs are currently available from the workbook, then they
need to be outputs from our estimating tool. We need to maintain functionality."

## The owner's step

Add three rows to `ShopTimeline_Config` (no new column: each row is a Title and a value):

| Title | value |
|---|---|
| `company.address` | the street address |
| `company.website` | the website |
| `company.phone` | the phone number |

Until then a report's head shows the company's name alone. They are kept there, not in the
code, because this repository is public. They are the whole suite's settings, not the
estimator's: a Company Settings page on the Systems page will edit them (item 138).

## What changed

A **Reports** panel on a sample client's Estimate tab, with six buttons. Each opens the
report as a page over the app, with Print and Close. Printing shows the page alone, so the
browser's "Save as PDF" gives the document.

| Report | What it shows |
|---|---|
| **Invoice** | Each location, then its items: ITEM, HRS/QTY, RATE, AMOUNT. Fees as their own lines. Each location's total, the Grand Total, Tax and Total |
| **Labor Review** | Each department: estimated hours, average rate, cost, invoiced. Total Cost, Total Invoiced and Projected Profit above |
| **Bill of Materials** | Each material: quantity, average unit cost, total cost, total invoiced |
| **Outsourcing** | The same for outsourced services, crates and shipping |
| **Hours Per Item** | Items and their labor lines down, departments across |
| **Material Cost Per Item** | Materials down, items across |

Every report's head has the wordmark, the company's address, website and phone, the report's name, and the
client, job name, estimate number and revision, date and "Estimated By". Column names are
the workbook's own.

## Evidence

Made-up figures on a made-up client, stubbed sign-in.

| The Reports panel | Invoice |
|---|---|
| ![](screenshots/after-estimate-reports-panel.png) | ![](screenshots/after-estimate-report-invoice.png) |

| Labor Review | Hours Per Item |
|---|---|
| ![](screenshots/after-estimate-report-labor.png) | ![](screenshots/after-estimate-report-hours.png) |

## How it was checked

`tests/test-v1790.js`: one estimate with two locations, two items, a fee, a line with no
price and an item placed nowhere, worked out by hand; each report's rows compared cell by
cell. Also the page's head, Print, Close, Escape and the focus; a design fee; an empty
estimate; a sent revision; and that no address or phone is in the page's code.

## Known limits

- **The Time Clock columns read —.** TimeClock+ is not connected to Office.
- **"Estimated By" shows the lead's PM.** Office doesn't record who estimated.
- The workbook filters Material Cost Per Item by material group. Office's lines carry no
  group, only "is a service".
- Reports are for the sample client only, like the figures themselves.
- No Excel file is written. The page prints, or saves as a PDF.
- The workbook was read on the owner's computer. Its rates and its legal notice are not in
  the repository.
