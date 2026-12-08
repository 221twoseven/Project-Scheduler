# The pilot job's first run — v1.83.1

**Date:** 2026-12-08 · **Version:** v1.83.1 · **Item:** 18 (still open: the watched run) · **PR:** #280

## What this was

The pilot is one job taken from lead to closeout on preview. The owner named it, DEMO
PROJECT for the client DEMO (the Sample client, so every figure is made up), and asked
Claude to enter it in the browser. This is that first run, on v1.83.0, signed in as the
owner. The run with the owner and the Project Director watching is still to do.

## What was done, and what happened

| Step | Where | Result |
|---|---|---|
| The lead | Office | Already entered by the owner |
| The estimate: one item, labor, a catalog material, a 2D print line, install | Office, Estimate | Priced $4,320.00; saved; still there after a reload |
| The six reports | Office, Estimate | All open, with the company's letterhead |
| Mark as sent, record the client's approval | Office, Estimate | Done; the lead reads Won |
| A client contact, the scope and the location | Office, Clients and Edit details | Done. The opening checklist asks for them |
| Open the project | Office, Project open | **Failed**, then worked with the fix below: cost code DEMO001 |
| QuickBooks and TimeClock+ handoffs | Office, Project open | Recorded |
| Budget, costs, two invoices | Office, Financials | Saved; forecast, margin and billing worked out; still there after a reload |
| Schedule: two departments | Timeline | Two phases, ending on the delivery date from the lead |
| Mark complete | Timeline | Done |
| Closeout: checklist, submit, verify, invoice sent, reconcile and close | Office, Closeout | Done; the project reads Closed, and Archived on the register |
| Activity | Office, Activity | Every step above is listed, with who and when |

## The two faults, fixed here

1. **Opening a project failed**: "A column is missing from the list". The cost codes list
   names a column `IssuedAt`; the app wrote `issuedAt`, and SharePoint tells capitals apart.
   Nothing was created. The owner rebuilt the column as `issuedAt` the same day, so the
   list has no exception to the naming convention (the issue dates on the cost codes
   already there went with the old column; nothing reads them). Office also now writes a
   cost code's row under the names the list has, whatever their capitals, so the same
   slip cannot stop an opening again.
2. **Closeout read "Work ended Jan 4 · -27 days ago"** for a job marked complete before its
   last scheduled day. It now reads "Work ends Jan 4".

For the rest of the run, the first fix was applied to the open page by hand; the saved rows
are the ones the fixed app writes.

## Asked for by the owner after the run, done here

- **"+ New lead" on the Projects page**, at the top right, as on Overview.
- **Project managers first** in the lead form's Project manager list, under "Project
  managers", then "Everyone else". A project manager is someone whose job title in People
  says "Project Manager", or who is in the Project Management department.
- **"Target date" reads "Target end date"**: it becomes the project's due date and its last
  scheduled day. The register and the opening checklist say "target end date" too.
- **"Follow-up" reads "Who follows up"** on the form, and "Follows up" on the register and
  the project's record: it is the person on staff who does the following up.

## Noticed, not changed

- **Timeline opens a newly opened job with its panel closed.** The page says "Pick an install
  date and tick a department to see the schedule", but the departments are in the panel at
  the bottom, which has to be expanded first.
- **A job can be closed with money still owed.** DEMO PROJECT closed with one invoice unpaid;
  Closeout says payment is a separate event, so this is as designed, but worth a look in the
  watched run.
- **After closing, "PM submission" reads "Closed"**, beside "Director verification: Verified".
- **Before a sample job is opened**, its Original budget reads as locked; it takes figures
  once opened (a limit recorded with the budget build).

## How it was checked

`tests/test-v1720.js`: a cost codes list that names the column `IssuedAt` gets its row
under that name, and the project opens. `tests/test-v1730.js`: a job marked complete
before its last day reads "Work ends", never a negative age.

## What is left

The watched run with the Project Director, on the same job or a second one. DEMO PROJECT
is closed; reopening it or adding a second lead under DEMO both work for that.
