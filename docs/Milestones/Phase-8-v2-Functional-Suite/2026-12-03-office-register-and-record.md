# Office: the Projects register, a project's record, and the locked field — v1.68.0

**Date:** 2026-12-03 · **Version:** v1.68.0 · **Build:** 1 of 12 · **Items:** 126, 103 · **PR:** #263

**Wireframe pages built:** Office's left rail, Projects, and the project record
(`design/wireframes/TwoSeven-Office-Wireframe.html`).

## Why

Office was a client list. The Office wireframe centres on the project: a register of every
project and one record per project. This is the frame every later build fills in, and the
first use of the locked field, which is how v2 shows a figure that waits on the Systems
database.

## What works now

- **A menu down the left side** switches between Projects and Clients. Office still opens on
  Clients; that changes when the Overview page is built (build 3).
- **Projects** lists every project once: Timeline's projects and the ones from before
  Timeline. Each row shows its client, cost code, stage, PM, delivery or finish date and
  next action.
  - Stage buttons across the top count and filter: All projects, Leads, Estimates, Ready to
    open, Active, Closing out, Closed.
  - Search by project, cost code, client or PM; filter by client or PM; the count follows.
- **A project's record** opens from its row, with the wireframe's eight tabs.
  - *Overview:* Project Details, Lifecycle & Handoffs, Commercial Summary.
  - *Schedule:* read from Timeline (status, dates, what's running now and next, PM,
    technical designer, project lead), with "Open in Timeline".
  - *Financials:* Budget & Actuals and Billing.
  - A project from before Timeline opens the same record, with its venue, team,
    description and folder location.
- **A client's record** has "Open project register", which shows the register on that
  client's projects.
- The address holds the page, the project and the tab, so a reload or a shared link reopens
  it.

## What is drawn locked, and why

Every dollar figure: the register's Value column, the Commercial Summary's three figures,
and all thirteen figures on the Financials tab. Each reads **"Available with the Systems
database"**, and the panel adds **"Dollar figures are kept in the Systems database, which is
waiting on approval. Nothing is missing from this project."** The owner approved both on
2026-12-03.

One helper in `common/` draws every locked field (`lockedField()`, `lockedNote()`), so
People's private HR fields will read the same way. A locked field never shows a figure, not
even a zero.

## What isn't built yet, and says so

- **Estimate, Project open, Closeout, Documents and Activity** tabs read "Not built yet. …
  is part of the v2 build." for a Timeline project. For a project from before Timeline they
  say what was never recorded. Each fills in with its own build (4, 5, 6, 2).
- **Stages are worked out from Timeline's status alone** today: a forecast is a lead, a
  finished job is closed, the rest are active. Estimates, Ready to open and Closing out
  read 0 until estimates, the opening and closeout exist. A job whose work has finished
  therefore reads Closed for now; it will read Closing out once closeout is built.
- **Closeout status and billing status** aren't on the Overview yet; they arrive with
  closeout.
- **Location and scope**, which the wireframe shows on a project, have no field to read
  yet. They come with the lead (build 3).
- **The rows on a client's record** still open Timeline, or the past project's details. They
  move to the project's record with build 2.
- **Overview, Reports and Administration** aren't on the rail until they are built.

## Which of v2's tests this moves

None passes yet. It gives Office's test its register and record: the places the pilot job
will be seen at every step.

## Screenshots

Fictional names and jobs, stubbed sign-in, 1440 px wide. The wireframe's view beside the
built page:

| The wireframe | Built |
|---|---|
| ![](screenshots/wireframe-office-projects-register.png) | ![](screenshots/after-office-projects-register.png) |
| ![](screenshots/wireframe-office-project-record.png) | ![](screenshots/after-office-project-record.png) |
| ![](screenshots/wireframe-office-project-financials.png) | ![](screenshots/after-office-project-financials.png) |

The Schedule tab: ![](screenshots/after-office-project-schedule.png)

Clients, before and after the rail:

| Before | After |
|---|---|
| ![](screenshots/before-office-clients-rail.png) | ![](screenshots/after-office-clients-rail.png) |

## Checked

- `tests/test-v1680.js`: the locked field (one helper, no figure, no money field in any save
  from Office), the rail, the register (every project once, stages, filters, the locked
  column, no writes), the record (tabs, each tab's content, the address).
- Accessibility (`design/Design-Language.md` §9): the rail is a labelled navigation landmark
  with the current page marked; the tabs are a tab list with a tab panel and arrow, Home and
  End keys; stage buttons report pressed; a locked field is plain text, so a screen reader
  reads the reason; muted text passes 4.5:1 on the panel and on the note.

## Known limits

- The register shows the "Value" column on every row with the same sentence. That is the
  approved wording; it wraps to two lines in the column.
- Nothing is written by the register or a record. A past project is still edited from its
  client's record ("Edit in the client's record").
- On a narrow screen the table scrolls sideways inside its panel.
