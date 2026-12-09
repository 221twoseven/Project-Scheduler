# Office: a hands-on tour, from a lead to a closed job — v1.84.0

**Date:** 2026-12-08 · **Version:** v1.84.0 · **Build:** 17 (added by the owner, 2026-12-08) · **Item:** 141 (finished) · **PR:** #281

## Why

After the pilot job ran end to end, the owner asked for "a tour from Lead through project
completion with coach marks, using the Demo Client", so that someone new, or management,
can take a job through Office themselves and see every stage.

## What changed

**Overview has "Take the tour"**, shown when a Sample client exists. It starts eleven
steps. The person does each one in the real pages; a card at the bottom right says what
the step is, what to do, and whether it is **To do** or **Done**. **Next** waits until
the step is done.

| | Step | Done when |
|---|---|---|
| 1 | A job starts as a lead | A new lead exists for the Sample client |
| 2 | One record, lead to closeout | Read |
| 3 | Price the job | The estimate has a price |
| 4 | Send it, then record the approval | The estimate is approved |
| 5 | The workbook's six reports | Read |
| 6 | Open the project | The project is open, with its cost code |
| 7 | Schedule it in Timeline | Timeline has marked the job complete |
| 8 | Budget and costs | A cost budget is typed |
| 9 | Invoices | An invoice has an amount |
| 10 | Close it out | The job is closed |
| 11 | Every step is recorded | Read |

- **It never blocks the page.** The step's part of the page is spotlit and the rest dims,
  but every click and key still reaches the page. While a tour is on, the page has room to scroll anything
  out from under the card.
- **It carries on.** Where the tour stands is kept in the browser, so a reload, or the trip
  to Timeline in step 7, picks it up at the same step.
- **It writes nothing itself.** Everything saved is what the person did.
- **End tour** stops it at any step.

## Restyled the same day (v1.84.1, PR #282)

The owner, after trying it: "Match tour styles and formatting in timeline. All overlays,
moving coach marks and feature highlights should match what we developed before." The
tour now looks as Timeline's does: the page dims, the step's part of the page is spotlit
through a hole in the dimming, and the card moves to sit below, above or beside it. The
values are Timeline's own. "End tour" reads "Skip tour", as in Timeline, and the step
label reads "STEP 3 OF 11".

Two things differ from Timeline's, because the person works in the page during this tour:
the dimming never blocks a click or a key, and when a step's part of the page is taller
than most of the screen, or scrolled off it, the card waits in the bottom right corner
instead of sitting on the work. Timeline's Enter, arrow and Esc keys are not taken, since
the person is typing.

## Two fixes from the owner's first try (v1.84.2)

- **"+ New lead" opens with the Demo client already picked** during the tour's first step.
  The step's instruction now reads "Click + New lead, name the job and save. The client
  DEMO is already picked."
- **The form no longer dims the tour's card.** A form's own dimming sat on top of the
  tour's; while a tour is on, forms open without it, since the page is dimmed already.

## An arrow in open forms (v1.84.3, 2026-12-09)

The owner: "If a coach mark is not clickable because of an open dialog waiting for user
input, add an arrow pointing at the fields for the user to fill in. Take the user through
the steps like this." While a form is open the tour's card can be read but not clicked,
so the form itself now leads: an arrow and a ring sit on the next field to fill in, and
move on when it is filled.

- **New lead and Edit project details:** project name, client, client contact, project
  manager, target end date, scope, then Save. Those are what the opening checks ask for
  later, so a job entered this way is ready to open. Location and "Who follows up" are
  left alone.
- **Mark as sent, Record client approval, and a form that asks for a reason:** the date
  or the text, then the form's button.
- The arrow waits while the person is typing in a field, and skips a contact list with no
  contact to pick.

![](screenshots/after-tour-form-arrow.png)

## The coach mark follows each control (v1.84.4, PR #285)

The owner, 2026-12-09: "continue the tour style logic throughout the rest of the tour
through closeout. Coach marks right next to the field they're referring to, arrows at
highlighted fields". Until now a step ringed a whole tab or panel and the card waited in
the corner. Now, while a step is to do, the highlight, an arrow and the card sit on the
one button or field to use next, and move on as each is done:

- **Price the job:** Create estimate, Add item, the item's Lines, its labor line's hours,
  then its rate.
- **Send and approve:** Mark as sent, then Record client approval.
- **Open the project:** Edit details while the lead lacks a scope, PM, contact or target
  end date; then the date's certainty, the two ticks, and Open project.
- **Schedule:** the link to Timeline.
- **Budget and invoices:** the cost budget; Add invoice, then the invoice's amount.
- **Close it out:** each open tick, then each step's button as it becomes available.

When a step is done the highlight goes back to the whole tab and the card's Next is lit.
A control below the fold is scrolled into view once; the person can scroll away after.

![](screenshots/after-tour-next-control.png)

## Sixteen steps (v1.85.0, PR #286)

The owner, 2026-12-09, before sharing it with the Project Director:

- **The Timeline step is read and passed.** "Tour should not direct to open timeline
  (everyone knows how to use it already)". Its mark now reads "Edit the project in
  Timeline to add its phases, team members and assignments. Everything scheduled there is
  reflected here in Office." and Next is lit at once.
- **Each report has its own step** ("make sure each type of export PDF and reports is
  explained in the tour, with a small export preview shown in the coach mark"): Invoice,
  Labor Review, Bill of Materials, Outsourcing, Hours Per Item, Material Cost Per Item.
  Each mark sits on the report's button, says what the report is for, and shows that
  report for the job just priced, small. That makes sixteen steps, from eleven.
- **Completion is marked in Office** (item 143): "Mark production complete" is the first
  click of the closeout step.

A tour left open under the old eleven-step numbering is dropped, not resumed.

![](screenshots/after-tour-report-step.png)

## Walked on preview (2026-12-09; v1.85.1, PR #287)

All sixteen steps were run on preview at v1.85.0, on the Demo client, from the lead to the
close: the opening checks and the closeout sequence included, which had not been walked
before. Every step did what it says. Three things were fixed from it, each with the owner's
go:

- **A blank preview.** A job priced with hours alone has nothing on Bill of Materials,
  Outsourcing or Material Cost Per Item, and their previews were empty boxes. Such a
  preview now shows a made-up estimate's report under the line "Sample: this job has
  nothing on this report yet."
- **Step 1's instruction** reads "Click + New lead, follow the arrow through the form and
  save. The client DEMO is already picked."
- **A locked tick** (a submitted or closed job's closeout checks) was drawn so pale it
  read as unticked; it is now a grey box with a white check.

![](screenshots/after-tour-sample-preview.png)

## Decided with the owner (2026-12-08)

"Hands-on: do each step", rather than a walk through the finished DEMO PROJECT. "Stay in
Office" for the Timeline step. The eleven steps, their titles and descriptions: "Use it".

Written after that, for review: the instruction line on each hands-on step (for example
"Click + New lead, pick the client DEMO, name the job and save."), the To do and Done
marks, and the closing message "Tour finished".

## Evidence

Made-up figures on a made-up client, stubbed sign-in.

| Step 1 | Step 3 | Step 8 |
|---|---|---|
| ![](screenshots/after-tour-step-1.png) | ![](screenshots/after-tour-step-3.png) | ![](screenshots/after-tour-step-8.png) |

## How it was checked

`tests/test-v1840.js`: the offer on Overview, and none without a Sample client; the first
card, its ring and what is kept; step 1 done by making a lead; Next, Back and the pages they
open; a tour carried on after a reload at steps 4, 6, 7, 8, 9 and 10, each reading the data;
End tour; the last step; a kept tour whose job has gone.

## Known limits

- **The card does not follow the person into Timeline.** Step 7 says what to do there and
  waits in Office.
- **Each run leaves one more made-up job** under the Sample client.
- Where a tour stands is kept in the browser, so it does not follow the person to another
  computer.
- A step's mark follows the data within about a second, not instantly.
- Not run against the live preview yet: checked in the test harness and on a stubbed page.
