# Office: four usability fixes, and a lead is not a project — v1.86.0

**Date:** 2026-12-11 · **Version:** v1.86.0 · **Item:** 145 · **PR:** #PRNUM

## Why

The owner went through Office and found four problems (2026-12-11).

## What changed

| Found | Cause | Now |
|---|---|---|
| "The tour stops right after a lead is created" | Each step waited at Done for a click on Next, which was easy to miss | A step moves on by itself once it's done, after a moment showing Done. It waits while a form is open or a field has the focus, so typing is never interrupted. A step that is only read still waits for Next, and Back to a done step stays there |
| "There is no create estimate button" for a new lead | The lead's Overview offered only "Review estimate", a link to the Estimate tab. The estimator itself opens only on the Sample client | A lead with no estimate has **Create estimate** on its Overview; it makes the estimate and opens the Estimate tab. On any other client, the Estimate tab says the estimator works on the Sample client until the Systems database |
| A project moved to another client "doesn't show up for any clients" | A client's record listed Timeline projects and past projects, never leads | A client's record has a **Leads** section with its open leads, each linked to its record |
| "Print preview should be in a modal" | A report covered the whole app, and the browser's Back moved the app underneath it | A report is a preview in a modal, with the page dimmed behind it. It takes one step in the browser's history, so Back closes it and the app stays where it was. Printing still prints the report alone |

## Then: a lead is not a project

Looking at the flow, the owner named the confusion behind the first two: "A new lead is not a new
project, so there is a step between the lead and project." Everything before Open project is still a
lead, with no cost code and nothing in Timeline. Three changes make that step visible:

- **A stage bar under every record's name:** Lead › Estimate › Approved › Open project › Active ›
  Closing out › Closed, the current one lit and Open project outlined. A lost or cancelled lead has
  none: it never became a project.
- **The "Project open" tab is now "Open project"**, which reads as the thing to do. Links made with
  the old name still open it.
- **The tour's second step** says the lead stays a lead until it is opened, after the client
  approves the estimate.

Tests: `tests/test-v1860.js`; the tour suite (`test-v1840`) now expects the tour to move on by itself.

## Limits left in place

- The estimator still prices only the Sample client's jobs: real jobs' figures stay locked
  until the Systems database (the no-real-dollars ruling, `docs/Decisions.md`).
- A lead that has been opened as a project can't change client, in Office or in Timeline.
