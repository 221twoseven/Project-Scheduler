# The Systems database: the case for management

As of 2026-12-07 (preview version: see `CHANGELOG.md`). Written for the people who approve
the spending and name the owners. The technical review behind it is
[`Architecture-Review-Backend.md`](Architecture-Review-Backend.md).

## What is being asked

Three things, none of them large:

1. **Approve a small monthly Azure cost** for a database and the program that guards it.
   The estimate is tens of dollars a month (below). It is an estimate until the test runs.
2. **Name three people:** who pays the Azure bill, a second administrator, and who receives
   the alerts when something fails.
3. **Agree what is private.** HR names which details about a person only HR may see. The
   Bookkeeper and the Project Director name who may see a job's money.

Nothing else waits on management. People and Office already work on preview.

## Where Systems stands

Systems is three apps over one set of company data: **Timeline** (the schedule), **Office**
(leads, estimates, job setup, closeout, clients) and **People** (the roster). A job can now
go from a lead to closeout in Office and be scheduled in Timeline, with nothing typed twice.

Everything that is not a dollar figure or a private HR detail saves today, in SharePoint
lists. Every field that needs more protection than a SharePoint list can give is drawn on
the page and **locked**. It reads "Available with the Systems database".

## Why those fields are locked

A SharePoint list is all-or-nothing: anyone who can open the list can read every column of
every row. The apps hide what a person shouldn't see, but that is a courtesy, not a lock.
For a schedule this is fine. For money and for HR details it is not.

A list also can't do three things a job's money needs:

- hold exact dollar amounts, rather than rounded decimals;
- lock an estimate revision once it has been sent, so it can't be quietly changed;
- change several records as one step, so that "approve the estimate and open the job"
  either happens completely or not at all.

A database behind a small program of our own does all three, and checks on every request
who is asking. The program is the lock.

## Every locked field, and what unlocks it

All of them unlock the same way: the database and its program exist in production, and the
roles in "What is being asked" are named.

**Office**

| Where | Locked fields |
|---|---|
| A project's Overview | Approved / quoted value, Cost budget, Actual cost |
| A project's Estimate tab | Client price, Estimated cost, the estimate's work packages and prices, each revision's price |
| A project's Project open tab | Original budget |
| A project's Financials tab, Budget & Actuals | Approved value, Original cost budget, Actual cost, Open commitments, Uncommitted cost to finish, Forecast final cost, Forecast variance, Forecast margin |
| A project's Financials tab, Billing | Contract value, Invoiced, Payments received, Unbilled balance, Outstanding receivables |
| A project's Closeout tab | Final invoice amount |
| The Projects register | The Value column |
| Reports | Pipeline value, Active contract value, Closed known revenue, each stage's value, each active project's figures |

One exception exists so the estimator can be shown working: a single client marked
**Sample** takes made-up figures. No real job's money is stored anywhere.

**People**

| Where | Locked fields |
|---|---|
| A person's Administration tab | Payroll source, Company ID, Pay basis |

HR may name more. Pay itself stays in ADP and is not planned to come into Systems.

## What it costs

**Estimate: tens of dollars a month**, for one small web server, one small database and its
logs. The web server plan alone was roughly $13 a month at Microsoft's published price when the
technical review was written (2026-10-08). This is an estimate from published prices, not a
bill.

The measured figure comes from a test that is already written and waits only on the Azure
setup: a read-only copy of the projects, in a staging area that touches no real data. Its cost report
replaces the estimate in this document.

For comparison, the alternative that was ruled out (Microsoft Dataverse) costs $20 per
person per month, rising to $22 in 2027, for every person who opens the apps.

There is no licence cost per user. SharePoint and Microsoft 365, which the company already
pays for, keep doing what they do.

## Who runs it

| Role | What they do | Who |
|---|---|---|
| Billing owner | Owns the Azure subscription and sees the bill | To be named |
| Second administrator | Can get in when the first is away | To be named |
| Alert recipient | Hears when the database or the program fails | To be named |
| Development | Writes and tests the code; never holds a production password | Claude, reviewed by the owner |

Production changes wait for the owner: a release to production, a change to the production
database's structure, and anything that deletes data.

## The rules it is built under

In force since 2026-11-19 (`CLAUDE.md`, "Backend"):

- A browser never reaches the database. Every request is signed in, and what a person may
  see is decided on the server.
- No passwords in the code, in Git or in logs.
- Money is stored as exact decimals.
- Every change to the database's structure is a numbered file in Git.
- Staging and production are separate. Real data reaches staging only after it is cleaned.
- Every access rule has a test that it lets the right person in and a test that it keeps
  the wrong person out.

## What moves, and how

Seven temporary lists were made to show the apps working. They are named `SystemsTemp_…`
so nobody mistakes them for the permanent store.

| Today, in SharePoint | Holds |
|---|---|
| `SystemsTemp_Contacts` | A client's contacts |
| `SystemsTemp_Leads` | Job leads |
| `SystemsTemp_Estimates` | Estimate records and revisions (and the Sample client's made-up figures) |
| `SystemsTemp_CostCodes` | The cost codes Office has issued |
| `SystemsTemp_Handoffs` | The QuickBooks and TimeClock+ handoffs recorded for each job |
| `SystemsTemp_Activity` | Who did what on a project |
| `SystemsTemp_Checklists` | Onboarding and offboarding checklists |

Their rows move to the database **once**, by a script that is tested on a copy first. The
lists are then made read-only, and removed after a period the owner sets. The clients, the
projects and the roster follow, a list at a time, each behind a switch so it can be turned
back.

Files, folders and anything that is naturally a Microsoft 365 document stay in SharePoint.

## What happens after a yes

1. The three roles are named and the Azure setup is done, from a written spec.
2. The read-only test runs in staging. It answers three questions: what it costs, whether
   it deploys cleanly, and whether a lost database can be restored.
3. The first real feature moves: an estimate's figures, with a revision that locks when
   sent. That unlocks Office's Estimate tab for real jobs.
4. The remaining money fields follow, then HR's private fields once HR has named them.

No step changes what users do in Timeline. The pilot job does not wait on any of this.

## What could go wrong

- **The cost is higher than estimated.** The test shows the real figure before anything
  depends on it, and the test can be deleted in minutes.
- **Nobody is named.** Then the fields stay locked. Nothing else stops working.
- **The move loses data.** Each list moves from a copy first, the SharePoint list is kept
  read-only afterwards, and every list has a switch back.
