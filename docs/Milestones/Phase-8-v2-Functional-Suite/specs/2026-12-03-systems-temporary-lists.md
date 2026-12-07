# The lists and columns v2 needs — one spec to apply (item 127)

**Date:** 2026-12-03 · **For:** the owner (site admin on `TWOSEVENINC`) · **Item:** 127

Owner, 2026-12-03: "we will create a temporary sharepoint list to demonstrate functionality
but that will not be the production data store."

Everything v2 saves that isn't a dollar figure goes in the lists and columns below, until
the Systems database is approved. **No list and no column here holds a price, a cost, a
budget or an invoice amount.**

## How to apply it

- **It can be applied in parts.** Each part names the build that needs it. The apps check
  for each list and column when they open and cope when one is missing: a field whose
  column isn't there doesn't show, and nothing else fails to save.
- **Part A is needed now**, for build 2. The rest can wait until its build is under way, or
  be done in one sitting.
- **Type each name exactly as written**, with no spaces, when you create the column. The
  name you type first becomes its permanent internal name, and that is what the apps read.
  You can give it a friendlier display name afterwards.
- **Types**, in SharePoint's words:
  - *Text* = Single line of text.
  - *Notes* = Multiple lines of text, **plain text** (not rich text).
  - *Number* = Number, 0 decimal places.
  - *Date* = Date and time, **date only**.
  - *Yes/No* = Yes/No, default No.
- **New lists** are created blank ("Blank list"), on the `TWOSEVENINC` site, with the name
  exactly as written. Every list keeps its built-in `Title` column; the table says what
  Title holds.
- Tell Claude when a part is done; the next build's PR records it in `Decisions.md`.

## What "temporary" means

- The new lists are named `SystemsTemp_…` so nobody mistakes them for the record.
- The apps reach them only through the shared `store` layer, so the move to the Systems
  database changes that one layer.
- At the move, rows are copied across once by a script, or left behind if you'd rather
  start clean. Either way these lists are then deleted.
- The columns added to existing lists (Clients, Projects, Staff) are ordinary additive
  columns. They move with their lists.

---

## Part A — clients and contacts (build 2, needed now)

### Columns on `ShopTimeline_Clients`

| Column | Type | Holds |
|---|---|---|
| `status` | Text | `active`, `prospect`, `inactive` or `sample` (Part F). Empty reads as active. An inactive client leaves the pickers and keeps its history |
| `sector` | Text | The client's line of business, typed freely ("Retail & display") |
| `accountOwner` | Text | The name of the person here who looks after the client, picked from People |
| `accountOwnerId` | Text | That person's ID in the staff list, so a renamed person stays linked |
| `note` | Notes | A relationship note |

### New list `SystemsTemp_Contacts`

`Title` = the contact's name.

| Column | Type | Holds |
|---|---|---|
| `clientId` | Number | The client's item ID in `ShopTimeline_Clients` |
| `role` | Text | Their role at the client ("Creative director") |
| `email` | Text | Work email |
| `phone` | Text | Phone |
| `primary` | Yes/No | The client's main contact. One per client; Office keeps it to one |

---

## Part B — leads and estimates (builds 3 and 4)

### New list `SystemsTemp_Leads`

`Title` = the project's name.

| Column | Type | Holds |
|---|---|---|
| `appId` | Text | The lead's own ID, made by Office |
| `clientId` | Number | The client's item ID |
| `contactId` | Number | The client's contact for this job (an item ID in `SystemsTemp_Contacts`) |
| `pm` | Text | The project manager's name |
| `pmId` | Text | Their ID in the staff list |
| `targetDate` | Date | The target delivery or finish date |
| `location` | Text | Where the job is ("New York · 5 locations") |
| `scope` | Notes | What the job is |
| `outcome` | Text | `open`, `won`, `lost`, `cancelled` or `postponed`. Empty reads as open |
| `followUp` | Text | The name of whoever is chasing it |
| `followUpId` | Text | Their ID in the staff list |
| `projectId` | Text | Once the job is opened: the project's ID in `ShopTimeline_Projects` |

### New list `SystemsTemp_Estimates`

One row per revision. `Title` = the estimate's number ("EST-044").

| Column | Type | Holds |
|---|---|---|
| `appId` | Text | This revision's own ID |
| `leadId` | Text | The lead it belongs to (`appId` in `SystemsTemp_Leads`) |
| `revision` | Number | 1, 2, 3… |
| `state` | Text | `draft`, `sent`, `approved` or `superseded` |
| `sentDate` | Date | When it went to the client |
| `approvedDate` | Date | When the client approved it |
| `approvedBy` | Text | Who here recorded the approval |
| `approvalEvidence` | Notes | What shows the approval (an email, a signed estimate, a PO number) |
| `note` | Notes | What changed in this revision |

No price and no cost: those are locked fields until the Systems database.

---

## Part C — cost codes and opening a project (build 5)

A column of type "Notes" in this spec is SharePoint's **Multiple lines of text**, set to
**plain text** (not "enhanced rich text", which would save formatting marks into the text).

### New list `SystemsTemp_CostCodes`

`Title` = the cost code itself. **On `Title`, turn on "Enforce unique values"** (list
settings ▸ the Title column; SharePoint will offer to index it, say yes). That is what stops
two people being issued the same code at the same moment.

| Column | Type | Holds |
|---|---|---|
| `clientId` | Number | The client's item ID |
| `alias` | Text | The client's alias at the time the code was issued |
| `sequence` | Number | The number after the alias |
| `projectId` | Text | The project it was issued to |
| `leadId` | Text | The lead it came from |
| `issuedBy` | Text | Who opened the project |
| `issuedAt` | Text | When, as a full date and time |

### New list `SystemsTemp_Handoffs`

One row per project per outside system. `Title` = the system (`QuickBooks`, `TimeClock+`).

| Column | Type | Holds |
|---|---|---|
| `projectId` | Text | The project |
| `state` | Text | `pending`, `recorded` or `failed` |
| `externalId` | Text | The job's ID or name in that system, once known |
| `recordedBy` | Text | Who marked it |
| `recordedAt` | Text | When |
| `note` | Notes | What went wrong, if it failed |

### Columns on `ShopTimeline_Projects`

| Column | Type | Holds |
|---|---|---|
| `leadId` | Text | The lead the project was opened from |
| `location` | Text | Where the job is, carried from the lead |
| `scope` | Notes | What the job is, carried from the lead |
| `contactId` | Number | The client's contact for the job |
| `dateCertainty` | Text | `tentative`, `confirmed` or `tbd`. Empty reads as confirmed (item 5) |

---

## Part D — closeout, documents and activity (build 6)

### Columns on `ShopTimeline_Projects`

| Column | Type | Holds |
|---|---|---|
| `closeoutStatus` | Text | `open` (started by hand on an earlier job), `submitted`, `returned`, `ready`, `hold` or `closed`. Empty = not started |
| `billingStatus` | Text | `invoiced` or `exception`. Empty = nothing recorded |
| `closeoutChecks` | Text | Which of the PM's checklist lines are ticked |
| `closeoutBy` | Text | Who took the last closeout step |
| `closeoutAt` | Text | When |
| `closeoutNote` | Notes | The reason for a return, a hold or an exception |
| `folderPath` | Text | Where the project's folder is on the server |
| `docLinks` | Notes | Links to its key documents, one per line |

### New list `SystemsTemp_Activity`

`Title` = what happened, in a sentence ("Estimate R02 sent").

| Column | Type | Holds |
|---|---|---|
| `projectId` | Text | The project, once there is one |
| `leadId` | Text | The lead |
| `who` | Text | Who did it |
| `at` | Text | When, as a full date and time |
| `kind` | Text | `lead`, `estimate`, `opening`, `closeout` or `details` |

---

## Part E — People (builds 9 and 10)

### Columns on `ShopTimeline_Staff`

| Column | Type | Holds |
|---|---|---|
| `reportsTo` | Text | Their manager's name |
| `reportsToId` | Text | The manager's ID in the staff list |
| `skills` | Notes | Skills, separated by commas |
| `engagement` | Text | `employee`, `freelance`, `contractor` or `seasonal` (the wording follows HR's answer on worker types) |
| `profileNote` | Notes | A note about the person that admins keep. Not private HR detail |

### New list `SystemsTemp_Checklists`

One row per checklist line per person. `Title` = the line ("Issue shop keys").

| Column | Type | Holds |
|---|---|---|
| `personId` | Text | The person's ID in the staff list |
| `kind` | Text | `onboarding` or `offboarding` |
| `done` | Yes/No | Ticked |
| `doneBy` | Text | Who ticked it |
| `doneAt` | Text | When |
| `sortIndex` | Number | Its place in the list |

---

## Part F — the sample client's estimate figures (the estimator, build 13)

The one exception to "no dollar figure" (owner, 2026-12-04): made-up figures on a sample
client, so the estimator can be shown working. Nothing here holds a real job's money.

### One new column on `SystemsTemp_Estimates`

| Column | Type | Holds |
|---|---|---|
| `figures` | Notes | One estimate revision's inputs, as one JSON document: its markups, rounding, global markup and discount, its locations (name, tax rate, exempt) and its items with their lines. Written only for a sample client. Totals are worked out, never stored |

"Notes" is **Multiple lines of text**, plain text, as in Part C. Until the column exists,
a sample client's Estimate tab says the figures aren't set up.

### No new column to mark the sample

A client is the sample when its `status` (Part A) is `sample`: pick **Sample** in the
client's Status field in Office. The column already exists; if it is a Choice column on
your list rather than Text, add `sample` to its choices.

---

## Part G — the sample client's budget and invoices (build 15)

The rest of the one exception to "no dollar figure" (owner, 2026-12-04 and 2026-12-07): a
sample client's opened projects take a made-up budget, costs and invoices. Nothing here holds
a real job's money.

### New list `SystemsTemp_ProjectMoney`

One row per sample project. `Title` = the project's ID (the `appId` of its row in
`ShopTimeline_Projects`).

| Column | Type | Holds |
|---|---|---|
| `figures` | Notes | One JSON document: the cost budget, actual cost, open commitments, cost to finish, and the invoices (number, date, amount, paid). Totals are worked out, never stored |

"Notes" is **Multiple lines of text**, plain text. Until the list exists, a sample project's
Financials tab says the budget and invoices aren't set up, and its fields stay locked.

---

## Not in this spec, on purpose

- **Any real dollar figure.** Estimate prices and costs, budgets, actuals, commitments, invoice
  and payment amounts are drawn locked in the apps and stored nowhere, except a sample
  client's made-up estimate figures (Part F) and its made-up budget and invoices (Part G).
- **Private HR details** (pay basis, payroll source, company ID). Drawn locked until HR
  names them and a protected store exists.
- **Permissions.** These lists inherit the site's permissions, as the other
  `ShopTimeline_*` lists do. Anyone who can open the site can read them, which is why
  nothing sensitive goes in them.

A column may be added to a later part as its build finds a need; that would be one more
additive column, delivered the same way.
