# To-do — Systems

What is left to do, who it waits on, and in what order. **The summary down to "Details" is
the whole picture**; each open item's full notes follow in the same order. Every line leads
with a plain name. The "(item N)" at the end is only a label that pull requests and records
point at; it isn't a rank.

Kept elsewhere so this file stays short:
- **Finished work** and the log of promotion audits: [`TODO-Done.md`](TODO-Done.md).
- **The plan** (what Systems is, the phases), **the decisions** and **the data schema**:
  [`Decisions.md`](Decisions.md).
- **Retired sections** (the old deferred-ideas ledger, batches and dependency lists), frozen:
  [`Archive/TODO-Retired-2026-11-18.md`](Archive/TODO-Retired-2026-11-18.md).

## Where we stand

As of 2026-12-03:
- **Live** (`main`, what users run): **v1.55.7**, Timeline only (hotfixes from `main`: items 96 to 98, 106 and 119 to 122).
- **Preview** (`development`, at `/preview/`): **v1.67.0**. The Systems page sits at the
  root and signs in; Timeline moves to `/timeline/` with the Systems header and Apps menu; Office (the
  client list, formerly Clients) is its own app at `/office/`, and a client's record shows its current projects at a glance and
  its project history, projects from before Timeline included, each opening its details; People (the staff roster) is its own app at `/people/`;
  the code every product shares lives in `common/`; Timeline's project inspector and My Dashboard's panel are restyled to the wireframes.
- **We are building v2, not launching it** (owner, 2026-12-03). v2 is a complete,
  functional People and Office, ready to hand to management or to a pilot on one job: a
  single hub for the company's data, each fact entered once. Its full definition and each
  product's test are in Decisions.md, "What v2.0.0 means". Office and People as they stand
  on preview are not that: Office is a client list, People a roster.
- **Nothing goes to `main` until v2's tests pass on preview** and the owner says so; the
  repository is renamed to `Systems` with that release. Polish waits.
- **A production fix meanwhile** is built from `main` and merged back into `development`.
  `main`'s deploy workflow lists `clients/` but not `office/` or `people/` (found 2026-11-19),
  so a push to `main` takes `/preview/office/` and `/preview/people/` offline until the next
  push to `development` (item 100).

What each release changed: [`CHANGELOG.md`](../CHANGELOG.md).

## Now — build v2, in order

Office is built to the whole Office wireframe and People to the whole People wireframe
(`design/wireframes/`). What isn't a dollar figure really works and saves, in temporary
SharePoint lists; a field that needs the Azure database is drawn locked (owner,
2026-12-03).

1. **A locked field, drawn one way everywhere** — how a field that waits on the backend
   looks and reads; you approve the wording first (item 126).
2. **Office's rail, Projects register and project record** — the wireframe's pages and
   tabs, over the data Office already reads (item 103).
3. **Client details and contacts**, with archive instead of delete (item 105).
4. **The temporary lists**, as one spec you apply once (item 127).
5. **A job lead, and Office's Overview page** (item 45).
6. **The estimate record** — number, revisions, sent and approved; prices locked (item 44).
7. **Cost codes, and opening the project in Office**; Timeline's New Project becomes
   "schedule this job" (items 42, 43).
8. **Closeout**, through the PM, the Project Director and the Bookkeeper (items 11, 10).
9. **Financials, Reports and Administration**, dollars locked (items 104, 128).
10. **People, to its wireframe** — tabs, reports-to, skills, the week's availability, the
    organization, checklists; HR-private fields locked (item 129). Can run beside 5 to 9.
11. **Each fact in one place** — Timeline stops creating staff rows; one client link
    everywhere (item 130).
12. **The Systems page says what each product does** (item 131).
13. **The pilot job**, one new job from lead to closeout, run against v2's tests (item 18).
14. **The backend's case for management** — what each locked field needs, the Azure cost
    and who runs it (item 132).
15. **Then the release:** rename the repository to `Systems` (item 88), release v2.0.0 to
    `main`, and tidy up a working day later (item 91).

## Waiting on someone

| Who | What they need to do | What it holds up |
|---|---|---|
| You | Copies, or the column headers, of the Master Project Tracker, the Master Cost Code List (with its numbering and abbreviation rules) and the estimate and forecast sheets, and their names (items 13, 22, 44) | Cost codes that follow the workbook's rules (until then: client alias + next number); the estimate record's fields |
| You | Who uses Office in the pilot besides admins (the Bookkeeper, the Project Director), and who verifies closeout (item 11) | Closeout; opening Office beyond admins |
| You | Which People spreadsheet, if any, v2 retires; the pilot job's name (items 129, 18) | People's test; the pilot |
| You | Create the temporary lists from Claude's spec, once delivered (item 127) | Leads, estimates, cost codes, opening and closeout saving |
| You | Approve adding `office/` and `people/` to `main`'s deploy workflow (item 100) | A hotfix to `main` keeping `/preview/office/` and `/preview/people/` up |
| You | Create a test SharePoint site, or approve a list-name suffix on preview (item 17) | Testing without touching real data, before the pilot |
| You, the tenant admin | Check what retention covers and that version history is on for every list; start a weekly export (item 15) | A safety net for the lists |
| You, leadership | Name the Azure billing owner, a second administrator and the alert recipient; install the Azure CLI; create the database's Entra admin group; apply the Entra registrations from Claude's spec; pick free or paid tiers for staging (item 51) | Deploying the read-only Azure test (its code is merged), and with it the backend's case for management (item 132). It doesn't hold up v2 |
| Project Director | Rules for tentative, confirmed and TBD dates (item 5) | Showing how firm a date is |
| Project Director | The AMPM columns of the Master Project Tracker (item 22) | The Meeting Sheet as the AMPM handout |
| Project Director, the Outlook flows' owner | Name the master record for events; find who owns the flows (item 12) | Shop calendars that stop drifting |
| You | Where the 27 calendars live and who can see them; Outlook or 27 Events as the record; the project tag in an event's title (item 123) | Outlook calendar events in Timeline, People and Office |
| Project Director, Bookkeeper | Write down the cost-code workbook's rules (item 13) | Freezing the workbook once Office issues the codes |
| Project Director | The Current Projects and 27 Events schemas (item 14) | What happens to Current 2-7 Projects after the pilot |
| HR, Project Director | Which employee details are private (item 26) | Unlocking People's HR fields; splitting the staff list |
| HR, you | Which list is the employee directory (see Decisions.md) | Splitting the staff list |
| Operations manager | A session on the PTO approvals list and the nightly 27 Employees automation (item 19) | Part-day time off |
| Backup maintainer | A GitHub account (item 16) | Code access for a second maintainer |

The rest of what's still to be gathered from people is under "Material to gather" in the
details. Open questions with no deadline are in [`Decisions.md`](Decisions.md).

## Next — Claude can do these without waiting


## Later — waits on other work

- **Outlook calendar events in Timeline, People and Office** — meetings, deliveries,
  shipping, site surveys, installs and time off, kept in step as people add them in Outlook
  (item 123). Waits on your answers in "Waiting on someone" and a calendar permission.
- **Real dollar figures in Office, and the move to the Azure database.** Waits on
  management's sign-off of the backend (item 132) and the Azure test (item 51).
- **Split the staff list** into a public roster and a restricted HR record (item 27).
  Waits on which details are private and which list is the employee directory.
- **The employee import's last steps** (item 9). Waits on which details are private.
- **Shared views by role** — leadership, department, PM (item 30). Waits on the
  permission roles.
- **The storage review's follow-ups** (item 50). Waits on the data platform being chosen.
- **The Azure test, steps 4–6** (item 51): deploy to staging, Timeline reading from it in
  preview, and the cost report. Steps 1–3 (the code) are merged. Picked up once the Azure
  setup in "Waiting on someone" is done; it feeds the backend's case (item 132).
- **Polish** — contrast, type sizes, wording passes. Waits until v2's tests pass.

## On hold — you paused these

- Making the repository private, and moving it to a company account: staying on GitHub
  Free, public, for now (items 71, 24).
- A custom domain, such as `systems.twoseven.net` (item 40).
- An All Projects button on the toolbar (item 67).
- View settings follow the person (item 73).
- Row height on the project page (item 74).
- Create projects by dragging on the calendar (item 36).

---

# Details

Same order as the summary. Each item reads: what and why, the steps, what it waits on, then
its source. Marks: **⚠** = a SharePoint list or sign-in (Entra) change that the owner
applies from an exact spec; **[brief §N]** = the Project Director's September 2026 brief
([`reference/2026-09-22-Shop-Timeline-Brief-Condensed.md`](../reference/2026-09-22-Shop-Timeline-Brief-Condensed.md));
**[tracker #N]** = a ticket in the private feedback tracker; **[vision]** = the owner's
2026-09-24 direction for Systems.

## Now — build v2

- [ ] **126. A locked field, drawn one way everywhere** (owner, 2026-12-03: "fields are
      locked/greyed out until the backend can support them. It needs to present as
      done/just waiting for management sign off on backend efforts"). One shared pattern in
      `common/` for a field, a column, a tile or a whole panel whose data belongs in the
      Azure database: the label stays, the value is greyed, and one line says why.
      - The wording and the look are shown to the owner before anything is built.
      - Never a zero and never a made-up number: a locked value shows no figure.
      - Readable by a screen reader as unavailable, with the reason (Design-Language §9).
      - Used by Office's dollar figures (items 44, 11, 103, 104) and People's HR-private
        fields (item 129).
      - *Done when:* one helper draws every locked field; a test fails if a product draws
        one any other way, and another fails if any save sends a dollar value to SharePoint.
      - *Waits on:* the owner's OK on the wording.
      [owner, 2026-12-03]

- [ ] **103. Office's Projects register and project record** (owner, 2026-11-25, item
      102: "Approve all"; after the launch). Office's main object becomes the project
      (Decisions.md, "What we're building", Office's shape).
      - *Part 1, the register:* a read-only list of every project Office reads today —
        Timeline's projects and past projects (item 95) — with search, client and PM
        filters, and groups worked out from today's facts (forecast, current, finished,
        before Timeline). Office's rail gains Projects beside Clients. No new writes, no
        money, no new columns.
      - *Part 2, the record:* a row opens one project record with only the tabs that have
        data: Overview (item 95's panel), Schedule (read from Timeline, with its link), and
        Documents once item 95's folder location exists. A past project shows no estimate,
        opening or closeout tab. The client's record links to the same records.
      - *Grows with:* items 45, 44, 43 and 11 each add their group and tab; item 104 adds
        Financials. Groups are always worked out, never stored.
      - *Done when:* every project appears once; the harness records no write from the
        register; a client's record and the register agree on counts; Design-Language §9
        checked (tabs with tab panels and arrow keys).
      - *v2 (owner, 2026-12-03):* no longer read-only or after the launch. Built now, to the
        Office wireframe: the rail (Overview, Projects, Clients, Reports, Administration)
        and the record's eight tabs (Overview, Estimate, Project open, Schedule, Financials,
        Closeout, Documents, Activity). A tab whose item isn't built yet says so; it isn't
        hidden. The Value column and the Commercial Summary are locked fields (item 126).
        Waits on nothing.
      [`Office-Reconciliation.md` §3, item A]

- [ ] **105. Client contacts and details in Office** (owner, 2026-11-25, item 102). A
      client is a name and a cost-code alias today. Add its contacts (name, role, email,
      phone) and sector, so a lead, an estimate and a past project (item 95) can name the
      client's contact for the job. Contacts hold no money, so a list is allowed (Office's
      shape, ruling 3). ⚠ a new list or columns, from an exact spec once the owner picks the
      fields. Contact details in examples and tests use reserved domains only.
      - *Waits on:* the owner's OK on the fields, in item 127's spec.
      - *v2 (owner, 2026-12-03):* built now. It also adds the Clients wireframe's fields:
        status (active, prospect, inactive) with its filter, an account owner picked from
        People, and a relationship note. Remove becomes Archive: an archived client leaves
        the pickers and keeps its history. The columns and the contacts list are in item
        127's spec.
      [`Office-Reconciliation.md` §3, item C]

- [ ] **127. The temporary lists for v2, as one spec** ⚠ (owner, 2026-12-03: "we will
      create a temporary sharepoint list to demonstrate functionality but that will not be
      the production data store"). One document the owner applies once: each list and
      column, with its internal name, type and values.
      - *Lists:* leads; estimates and their revisions; cost codes (the code column unique);
        hand-offs; client contacts; a project's activity; People's checklists (item 129).
      - *Columns:* on `ShopTimeline_Clients`, status, sector, account owner and note (item
        105); on `ShopTimeline_Projects`, the closeout and billing columns (item 11), date
        certainty (item 5) and document links; on `ShopTimeline_Staff`, reports-to, skills
        and engagement (item 129).
      - *No money:* no column holds a price, cost, budget or invoice amount.
      - *Temporary means:* the names say so; the apps reach them only through `store`, so
        the move to the Azure database changes one layer; rows move once, by script, or are
        discarded if the owner prefers a clean start.
      - The apps probe each list and column and cope when one is missing (the tristate
        pattern), so the spec can be applied in parts.
      - *Waits on:* nothing to write it; the owner creates the lists.
      [owner, 2026-12-03]

- [ ] **45. Job lead and forecast in Office.** Cycle step 1 (Phase 8).
      - *Today:* a forecast is a Timeline project with the `forecast` status — a real
        project record, pencilled in grey, created on New Project.
      - *In Office:* a lead is a record that exists *before* the job: the client (from
        Clients), the scope, the expected install window, and who is chasing it. It
        becomes a job at creation (item 43). Timeline shows a lead as a forecast bar only
        once it has dates worth scheduling.
      - Existing Forecast-status projects become leads when Office ships; until then they
        show under Leads in item 103's register.
      - *Added 2026-11-25 (item 102):* a lead's outcome (open, won, lost, cancelled,
        postponed) and who owns its follow-up. Office's Overview page is created with this
        item, holding its first queue (leads needing follow-up); each later item adds its
        queue, and every queue row names the project, who is responsible, what's missing and
        the next action. Built on the chosen platform, never a list (Office's shape).
      - *Waits on:* the project-list decision (the registry), the Clients registry, item 51
        and the data-platform ruling.
      - *v2 (owner, 2026-12-03):* built now on a temporary SharePoint list (item 127), not on
        the chosen platform. `+ New lead`: project name, client (picked), PM, target date,
        location, scope. Waits on item 127's lists only.
      [vision; brief §7 Early dates]

- [ ] **44. Estimate in Office.** Cycle step 2 (Phase 8). An estimate reference on the
      lead from item 45 — number, revision, sent and approved dates; a client revision
      creates a new revision; unbilled scope later blocks Ready at closeout — plus budget
      views per project. Nothing beyond that is specified: scope it with the Project
      Director and the Bookkeeper before design.
      - *Reference material (2026-10-08):* a colleague's estimator, a working Next.js /
        TypeScript tool on a relational database, is item 44's domain-discovery artifact.
        It is not a schema to port. Concepts to validate:
        - labor / material / install pricing, flat-rate vs per-item rules, and shared
          costs allocated across locations;
        - catalog and rate data, exact decimal money, and pricing tested against real
          estimates;
        - locked historical versions with change highlighting, one section model feeding
          several outputs, templates and saved line bundles;
        - fuzzy catalog search, keyboard speed, bulk markup changes, and client-facing
          print.

        Limits Office must not inherit: a shared team password, an incomplete audit
        trail, hard deletes, manual backups, and its own client and project records
        (duplicate masters, the project-list decision).
      - *Discovery before any schema is canonized:*
        - several PMs each re-enter two or three recent estimates of different shapes in
          its model, so the question answered is whether it models TwoSeven's estimating,
          not one estimator's practice;
        - ask, don't assume, whether the cost taxonomy needs subcontracting, freight,
          rentals, travel, engineering, specialty vendors, contingency, PM / design time,
          rush / overtime, client-supplied items or allowances;
        - ask whether internal cost → contingency → markup / margin → client price are
          separate layers per line (the basis for estimate vs actual, variance and margin
          later, and for the permissions decision's tiers);
        - pin down revision and lock semantics, catalog ownership, and the hand-off to
          items 42 / 43.
      - *Added 2026-11-25 (item 102):* visible revision states (draft, sent, approved,
        superseded), with sending a separate event from creating; the evidence of client
        approval and who recorded it; the approved revision is the locked commercial
        baseline and is never overwritten. Open: whether a change order is a new revision
        or its own record. Prices and costs are never kept in a list (Office's shape). Its
        queue joins Office's Overview.
      - *Its scope answer is an input to the data-platform decision:* line-item estimating in Office, or only an
        estimate reference. Also open: adopt the estimator's concepts, absorb a hardened
        estimator, or keep it external (`docs/Architecture-Review-Backend.md` §F).
      - *Waits on:* item 45; the Master Project Tracker material ("Material to gather" in TODO.md); the estimator
        walkthrough and PM samples ("Material to gather" in TODO.md).
      - *v2 (owner, 2026-12-03):* v2 builds the estimate *record* on a temporary list:
        number, revision, state, sent and approved dates, who recorded the approval, the
        revision history and the wireframe's Estimate Structure panel. Client price and
        estimated cost are locked fields (item 126). Line-item pricing stays with the
        discovery above and the backend. Waits on items 45 and 127, and on the estimate and
        forecast sheets' names and headers from the owner.
      [brief §8.6; vision]

- [ ] **42. Cost-code generation in Office.** Cycle step 3 (Phase 8), together with item
      43.
      - *Today:* `jobCode` is free text typed on New Project, with no format, duplicate or
        lifecycle check (item 13).
      - *In Office:* generate the next code from the cost-code registry — the client's
        alias from Clients plus the next sequence number — enforcing the workbook's format
        and duplicate rules (item 13's inventory) at creation. Timeline and every other
        product only pick from the registry; nobody types a code.
      - *Added 2026-11-25 (item 102):* a rule for changing a job's client once its code
        exists, since the code carries the client's alias: blocked, or re-coded under
        control. Never a free edit.
      - *Waits on:* item 13's inventory (the rules), the project-list decision (the registry), item 28 (client
        IDs).
      - *v2 (owner, 2026-12-03):* built now on a temporary list with a unique code column:
        allocate alias + next number and retry on a collision, so two openings at the same
        moment can't share a code. The workbook's fuller rules (item 13) are applied when
        the owner supplies the workbook. Waits on item 127.
      [brief §6, §9 P0 "Before integrations"; vision]

- [ ] **43. Job creation in Office, with the cost code and the QuickBooks / TCP
      hand-off.** Cycle step 3 (Phase 8).
      - *Today:* a project is created on Timeline's New Project page: name, client, cost
        code, install date, team, departments.
      - *In Office* (the ownership rule, Decisions.md, "What we're building"): Office creates the job from the lead and the
        estimate (items 45, 44) — name, client from Clients, cost code from item 42,
        install date and its certainty (item 5), the PM. It hands the code to QuickBooks
        and TCP (the integrations decision: CSV first, APIs through Power Automate). Then Timeline schedules it.
      - Office gets a create screen over the Projects registry.
      - Timeline's New Project becomes "schedule this job": it loses the setup fields and
        gains a picker of unscheduled jobs. The draft page's scheduler
        (`generateSchedule`) doesn't change.
      - Until Office exists, New Project stays in Timeline unchanged.
      - *Added 2026-11-25 (item 102):* opening happens on the project's record (item 103)
        and is one transaction: the code, the job, its commercial baseline, the PM, client,
        dates and certainty (item 5), and the audit row. The QuickBooks and TCP hand-offs
        are tracked separately, outside that transaction: per hand-off, its system, state
        (pending, sent, confirmed, failed), the external ID once known, attempts, last
        error, and the person who resolves a failure; a retry never makes a duplicate. The
        opening checklist holds only what can be true before a code exists. Who may open a
        job is the Project Director's answer ("Material to gather"). Its queue ("approved,
        awaiting opening") joins Office's Overview.
      - *Waits on:* the project-list decision, item 28 (client IDs), items 42, 44, 45; the integrations decision for the hand-off.
      - *v2 (owner, 2026-12-03):* built now. Office creates the job in
        `ShopTimeline_Projects` (the project-list ruling, Decisions.md). On SharePoint the
        opening can't be one transaction: the code is allocated first, then the job is
        created, and a failed second step leaves a reserved code that the retry reuses.
        Hand-offs are recorded by hand (pending / recorded); no export yet. Timeline's New
        Project becomes "schedule this job" in the same release. Waits on items 42, 44, 45
        and 127.
      [vision; brief §6, §7 New Project layout]

- [ ] **11. Closeout and billing states.** Cycle step 7, the last (Phase 9). Not planned
      further until the steps before it exist. What's known so far: project status,
      closeout status and billing status stay three separate fields.
      - ⚠ Two Projects columns: `closeoutStatus` (`submitted` / `returned` / `ready` /
        `hold` / empty) and `billingStatus` (`invoiced` / `exception` / empty), plus
        `closeoutBy` / `closeoutAt` if the change log's who and when isn't enough.
      - *The flow:* the PM submits a one-minute checklist (no budget or line items). The
        Project Director verifies it: Returned, Ready for balance invoice, or Hold for
        revision. The Bookkeeper marks Invoice sent or Accounting exception.
      - *Screens:* a **Needs closeout** queue in Office, aged from the last scheduled work
        date. Overdue items stay visible until resolved. Reminders go by email through
        the already-approved `Mail.Send` permission. The Meeting Sheet's AMPM section
        stays in Timeline and reads the same columns.
      - *Open questions:* how the Bookkeeper signs in (remote, in another state — a
        viewer with a `closeout` grant?), and whether the Project Director's verification
        belongs to a role or a named person (the permissions decision).
      - Moved out of the pilot 2026-09-29 (owner).
      - *Added 2026-11-25 (item 102):* closeout happens on the project's record (item 103);
        Office's Overview gets its queues (PM to submit, Director to verify, ready to
        invoice, exceptions). The PM checklist's lines are confirmations, never data entry.
        Open: whether administrative closure (costs reconciled) is a step after "invoice
        sent" ("Material to gather"); payment received stays separate from closure either
        way. The words in the Office wireframe ("Needs submission", "Invoiced", "Closed")
        are reconciled with `closeoutStatus` and `billingStatus` before any column or table
        exists.
      - *v2 (owner, 2026-12-03):* part of v2, no longer Phase 9. Built to the wireframe's
        Closeout tab on the columns above (item 127's spec carries them). Invoice amounts
        are locked fields (item 126). The Meeting Sheet gains its closeout column with this
        item (item 22). Waits on item 43, and on who verifies and how the Bookkeeper signs in
        ("Waiting on someone").
      [brief §8.4–8.5, §9 "Business control"]

- [ ] **10. Automatic status vs closeout.** A project set to Automatic marks itself
      Complete when its last install *or shipping* bar ends (v1.20.6). Under item 11,
      "work finished" and "closed out" are different states. Keep the automatic switch to
      Complete as the trigger that starts the closeout clock, never as something that
      hides a job from the closeout queue. [brief §7 Closeout Response, §8.4]
      - *v2 (owner, 2026-12-03):* built with item 11.

- [ ] **104. Project financials and portfolio reports in Office** (owner, 2026-11-25,
      item 102; the last step, after item 11). Office shows money; it never becomes a
      ledger.
      - *Per project (a Financials tab on item 103's record):* the approved baseline from
        the locked estimate (item 44); actual costs, invoices and payments imported from
        QuickBooks; labor hours from TimeClock+; open commitments from wherever they live.
        Every figure shows its source and when it was last imported; a missing value is
        never shown as zero.
      - *Then, portfolio reports:* pipeline by stage, closeout aging, outstanding billing,
        estimate against actual. Quoted pipeline, approved contract value, invoiced and
        collected are kept apart.
      - *Before any of it:* the definitions — how a commitment becomes an actual, labor
        cost basis, change orders against the budget, which margin — and who may see each
        figure (item 26). The Office wireframe's forecast (actual + commitments + cost to
        finish) holds only if those amounts never overlap.
      - Behind the Systems API only (Office's shape, ruling 3).
      - *Waits on:* items 44, 11, 26; the integrations decision (the formats); the
        Bookkeeper's and Purchasing's answers ("Material to gather"); item 51 and the
        data-platform ruling.
      - *v2 (owner, 2026-12-03):* v2 builds the Financials tab and the Reports page to the
        wireframe now, with every dollar figure a locked field (item 126) and the counts
        live (projects per stage, needs closeout, closeout exceptions). Real figures still
        wait on the Systems API, as below.
      [`Office-Reconciliation.md` §3, item B]

- [ ] **128. Office's Administration page** (owner, 2026-12-03: the whole Office
      wireframe). Three panels: the cost-code registry (each client's alias and the codes
      issued, read from items 105 and 42); integrations (QuickBooks, TimeClock+, Timeline,
      SharePoint, the Azure API, each with its real state today); who does what (the roles
      and their authority, as the owner rules them). Read-only in v2.
      - *Waits on:* items 42 and 105; the owner's answer on who uses Office ("Waiting on
        someone").
      [owner, 2026-12-03; the Office wireframe]

- [ ] **129. People, to its wireframe** (owner, 2026-12-03: "Whole wireframe; private HR
      fields greyed"). People is Timeline's old page moved as it was (item 87). v2 builds
      `design/wireframes/TwoSeven-People-Wireframe.html` in full:
      - *The rail:* Directory, Availability, Organization, Administration, Settings.
      - *Directory:* search by name, role or skill; department, availability and engagement
        columns.
      - *A person's record, in tabs:* Overview (work email, reports-to, engagement,
        schedule, skills, availability, profile note), Assignments (from Timeline, built as
        item 113), Administration, Activity.
      - *Availability:* the week, person by person: in, out or part-time.
      - *Organization:* departments and reporting lines.
      - *Administration:* the Employee Contacts import and its reconcile, freelancer
        review, onboarding and offboarding checklists.
      - *Archive instead of Remove:* an archived person leaves every picker and keeps their
        history (the `status` column already exists).
      - *Locked (item 126):* payroll source, company ID, pay basis, and whatever else HR
        names private (item 26). They unlock when a protected store exists (item 27).
      - ⚠ New columns and a checklist list, in item 127's spec.
      - Built in parts, one PR each: the tabs and rail first (no new data), then the new
        fields, then each page.
      - *Waits on:* item 126 for the locked fields; item 127 for the new fields. The shell
        waits on nothing.
      [owner, 2026-12-03; the People wireframe]

- [ ] **130. Each fact in one place** (owner, 2026-12-03: "zero redundancies"). What the
      2026-12-03 review found still stored or created twice:
      - Timeline can create Staff rows: on first run it pushes a browser's saved roster up
        to the staff list. People owns that list; the push goes.
      - A past project points at its client by number, a live project by name with the ID
        beside it. One scheme for both.
      - A past project's team is typed text. It becomes picked people where they exist.
      - The cost code is typed in Timeline. That ends with item 43.
      - Office and the Systems page fall back to a roster saved in the browser to decide who
        is an admin. Decide whether that stays.
      - *Waits on:* nothing for the first two; item 43 for the cost code.
      [owner, 2026-12-03]

- [ ] **131. The Systems page says what each product does** (owner, 2026-12-03). Office's
      tile was reworded on 2026-12-02 to fit what was built (item 116); it goes back to
      what Office is for once that is true. Also the wireframe's "Recently opened" and
      signed-in footer, left out of item 124. The wording is shown to the owner first.
      - *Waits on:* Office's steps in "Now", so the tile is true when it changes.
      [owner, 2026-12-03; the Portal wireframe]

- [ ] **18. Preload the pilot projects.** The Project Director and the owner enter the pilot
      jobs, so PMs check them instead of re-entering them. Set the end date for parallel
      entry up front, and limit how many projects the pilot covers. [brief §10, §10.2]
      - *v2 (owner, 2026-12-03):* the pilot is one new job, from the lead: entered as a lead
        in Office, estimated, opened with its cost code, scheduled in Timeline, closed out.
        It is run on preview against each product's test (Decisions.md, "What v2.0.0
        means"), with the owner and the Project Director watching. Waits on the steps before
        it in "Now", and the job's name.

- [ ] **132. The backend's case for management** (owner, 2026-12-03: v2 presents as "just
      waiting for management sign off on backend efforts"). One short document for
      management: every locked field in Office and People and what unlocks it; what the
      Azure database and API cost a month, from the Azure test (item 51); who runs it (the
      billing owner, a second administrator, who gets alerts); what moves from the
      temporary lists, and how; what is asked of management.
      - *Waits on:* v2's pages existing, so the locked fields can be listed from the apps;
        item 51's cost report for the real figure.
      [owner, 2026-12-03]

- [ ] **88. Rename the repository to `Systems`** (owner, 2026-11-18). Done immediately
      before the launch's promotion to `main`, so users get the new address with the new
      apps, once. The Pages address carries the repository's name: today Timeline is at
      `221twoseven.github.io/Project-Scheduler/timeline/`, after the rename
      `221twoseven.github.io/Systems/timeline/`. The custom domain (item 40) may not come
      soon; the rename doesn't wait for it. The app needs no change: it loads its shared
      files by relative paths, and its sign-in return address is the page's own. Saved
      browser settings survive (the site stays `221twoseven.github.io`).
      - *The owner, before the rename:* add the SPA redirect URIs for the new paths, one
        per product that signs in: `/Systems/timeline/`, `/Systems/office/`,
        `/Systems/people/`, and the same three under `/Systems/preview/` (corrected
        2026-11-30: Clients is now Office). Keep the
        `/Project-Scheduler/…` ones until the new address has run on production for a
        working day. *The six were added 2026-12-01* (owner). Also add `/Systems/` for the
        hours between the rename and the promotion: until then it serves the live Timeline
        (v1.55.3), which signs in from the root.
        *2026-12-02:* the Systems page signs in too (item 124), so `/Systems/` stays after the
        promotion, and `/Systems/preview/` was added the same day (owner).
      - *The owner:* rename it (Settings ▸ General ▸ Repository name). The tracker
        `Project-Scheduler-issues` keeps its name unless the owner says otherwise.
      - *Old addresses: a stub at the old name* (owner, 2026-12-01: "Build the stub").
        GitHub forwards the repository's web and git links after a rename, but not its Pages
        site. Right after the rename, the owner creates a public repository named
        `Project-Scheduler`, uploads `tools/old-address/index.html` and `404.html` from
        `development` (`npm run notes` keeps their version current), and turns on Pages
        (Settings ▸ Pages ▸ Deploy from a branch, `main`, root). Every old link then goes
        to the same page under `/Systems/`, and a tab left open at the old address is
        offered the new release; once the launch is on `main`, "Ask everyone to reload"
        from production moves those tabs (never mid-edit: the reload waits). The stub ends
        GitHub's forwarding of the old repository's links, so the PR below rewrites the docs'
        links to old PRs. `tests/test-old-address.js` checks the forwarding and the version.
        *2026-12-01:* the deploy's folder-less `index.html` pattern publishes the stub at
        `/preview/tools/old-address/` too, and its relative link to `/Systems/` failed every
        deploy from #243 to #246. Its fallback link is now the full address, and
        `test-deploy-guard` checks every page the pattern pulls in.
      - *Claude, one PR to `development` right after the rename, before the promotion:*
        every reference to the repository — `docs/SETUP.md` (the address and the redirect
        URI list), `CONTRIBUTING.md`, Help's repository link in `timeline/index.html`, the
        `ship-release` and `triage-issues` skills, links in the docs — and each automation
        in `docs/Automations.md` that links to the app's address. Local clones run
        `git remote set-url origin https://github.com/221twoseven/Systems.git`.
      - *Rollback:* delete the stub repository (it holds the old name), then rename it
        back; the old redirect URIs are still registered.
      - *2026-12-03:* stays with the v2.0.0 release, which now waits on v2's tests
        (Decisions.md, "What v2.0.0 means").

- [ ] **91. Tidy up a working day after the launch reaches `main`.** Moved out of item 49
      (2026-11-18), with item 88's old addresses.
      - *The owner:* remove the redirect URIs nothing uses any more: every one under
        `/Project-Scheduler/` once the rename (item 88) is live, including the root `/` and
        `/preview/` ones. Keep `/Systems/` and `/Systems/preview/`: the Systems page signs in
        from them (2026-12-02, item 124). The stub at the old name (item 88) stays, for bookmarks.
      - *Claude:* delete the two MSAL copies kept at the old paths for cached pages
        (`msal-browser.min.js` and `timeline/msal-browser.min.js`, v1.56.1) and drop their
        lines and `fonts/BrNStdBd.otf` from the deploy workflow's lists (on both branches).
      - *From item 94 (2026-11-19):* the owner removes the `/clients/` and
        `/preview/clients/` redirect URIs; Claude deletes `clients/index.html`, the page that
        forwards old Clients links to Office, and its deploy-list lines.

## Waiting on someone

- [ ] **100. Office and People on `main`'s deploy list** (found 2026-11-19, building item 87).
      `.github/workflows/deploy-pages.yml` rebuilds the whole site from both branches on every
      push, so it must list the same files on both. `development`'s lists `office/` and, since
      v1.62.0, `people/`; `main`'s lists neither (the note that v1.55.2 added `office/` there was
      wrong). Until they match, a push to `main` (a hotfix) publishes `/preview/` without Office
      and People, until the next push to `development` puts them back.
      - *Claude:* one PR to `main` adding the two lines to both lists, word for word as on
        `development`.
      - *Waits on:* the owner's go for a workflow change on `main` (2026-11-19: development
        only, for now). The launch's promotion brings `development`'s copy to `main` anyway.

- [ ] **17. Keep test data out of production.** `/preview/` writes to the
      live lists, so every pilot test edit is a real edit, and the brief's technical-test
      stage would put test jobs into production data. Options: a test SharePoint site
      with the nine lists cloned (⚠ the owner creates it; the app finds lists by site and
      name), or a switch on the preview build that adds a suffix to list names. Decide
      before the pilot's stage 3.
      - *If the data-platform decision picks Dataverse or Azure SQL + API (2026-10-08):* staging becomes a
        separate environment: `/preview/` → staging API → staging database, `/` →
        production. It is mandatory before any write path is built, so no agent needs
        production data for ordinary work, and migrations, authorization and concurrency
        tests run against a database that can be wiped. This item and that staging are one
        piece of work, not two (`docs/Architecture-Review-Backend.md` §E8).
      [brief §10, §11.1]

- [ ] **15. Backups.** Nothing backs up the nine lists on a schedule.
      - *Quick answer:* a weekly SharePoint Export to Excel until something better
        exists. Ask the tenant admin what retention already covers.
      - *Catch:* several columns hold JSON text (departments, time off, schedule,
        assignee lists, `ticketNodes`), so a raw export isn't readable by Accounting or HR
        without flattening. Budget a small in-app CSV export or a script if the fallback
        must be readable by people.
      - Confirm list versioning is on for all nine. Deletes are recovered from the Recycle
        Bin, edits from version history.
      [brief §10.2, §12, §7.2]

- [ ] **51. The Azure test and the facts the move to Azure needs.** The data-platform decision is
      ruled before the Phase 8 schema is provisioned, on these:
      - *2026-11-19 (owner): Dataverse is out, it costs too much; Azure is the direction.*
        Its licence quote and Web API spike are dropped.
      - *Azure (read-only, isolated staging):*
        - Bicep staging resources and a TypeScript API (App Service, Fastify);
        - Entra-authenticated access, and managed identity to a staging Azure SQL
          database;
        - three `GET` endpoints, and an `apiStore` behind a developer switch in preview;
        - no production writes.

        The plan, the questions it must answer and the rollback are in
        `docs/Architecture-Review-Backend.md` §E16.
      - *People:* item 44's scope answer, and the named platform owners ("Material to gather" in TODO.md).
      - ⚠ *Approved 2026-11-19 (owner):* creating the staging Azure resources and Entra
        registrations for this test. Production stays untouched. The backend guardrails are in
        force from the same day (`CLAUDE.md`, "Backend").
      - *Build, one PR each, from `development`:*
        1. `infra/`: Bicep for one staging resource group (App Service + Fastify app,
           Entra-only Azure SQL, managed identity, Application Insights); `what-if` only.
           *Merged, PR #223, 2026-11-20.*
        2. `api/`: the Fastify scaffold, Entra token validation, `GET /api/me`, in-process
           allow and deny tests with signed test tokens. *Merged, PR #224, 2026-11-20.*
        3. A minimal Project table as a migration, synthetic rows, `GET /api/projects` and
           `GET /api/projects/{id}`, SQL integration tests on a CI container.
           *Merged, PR #225, 2026-11-20.*
        4. Deploy to staging from Actions with a federated credential; its
           `docs/Automations.md` entry in the same PR.
        5. Timeline's read-only `apiStore` in preview behind a developer switch, with the
           record-by-record comparison against SharePoint.
        6. The answers to §E16's questions, the real monthly cost, and a milestone record.
      - *Sequenced (owner, 2026-11-20):* steps 4–6 wait until item 52 and more of the launch
        work are done. Nothing is deployed yet.
      - *Office's candidate operations (2026-11-25, item 102):* beside
        `Architecture-Review-Backend.md` §E2's list, the reconciliation's §5 names more
        (closeout verify / return / hold, invoice and exception records, hand-off results
        and retries). Candidates only; no step here changes.
      - *Azure facts, as of 2026-11-20:*
        - The subscription is under the company's Microsoft account (owner).
        - The always-free monthly amounts that fit this test, from the portal's Free
          services page: Azure SQL Database, 100,000 vCore-seconds of serverless use and
          32 GB of storage; App Service, up to 10 web or API apps with 1 GB of storage and
          an hour of CPU a day (the F1 tier); Azure Monitor's free amounts; 100 GB of
          outbound data; Entra ID up to 50,000 objects. Above them, use is billed at
          pay-as-you-go rates.
        - The 12-month offers on that page don't include Azure SQL Database (only SQL
          Managed Instance, PostgreSQL and MySQL), so none of them applies here.
        - `infra/` today picks the paid B1 App Service plan and a Basic database (about
          $18 a month, `infra/README.md`). Switching staging to the free tiers is one
          setting for App Service (`planSku = 'F1'`) and a small Bicep edit for the
          database (serverless, with the free limit on).
        - The catches: the free database pauses when idle or when its monthly allowance
          runs out, so the first request after a pause is slow; F1 has no Always On, and
          the review's "verify managed identity on a free tier" still applies; and free
          tiers understate production, so step 6 reports both the free bill and what
          paid tiers would cost.
      - *Next, in order:*
        1. You: name the billing owner, a second administrator and the alert recipient;
           install the Azure CLI on the deploying machine and `az login` with the company
           account; create the database's Entra admin group (`infra/README.md`, "Before
           you start"); pick free or paid tiers for staging.
        2. Claude: write the Entra registration spec (the staging API registration and
           its scope, the delegated permission on the SPA registration, the deploy
           identity's federated credential); make the free-tier change if picked.
        3. You: apply the registrations from the spec.
        4. Claude: step 4 (deploy), then steps 5 and 6.
      - *Waits on (steps 4–6 only):* an Azure subscription and its billing owner; ⚠ the
        owner applies the Entra registrations from Claude's spec (a staging API
        registration exposing its scope, a delegated permission on the SPA registration,
        the deploy identity's federated credential); the Azure CLI on the deploying machine.
        Steps 1–3 need none of it. Item 48 (the storage seam) has shipped.
      [the data-platform decision; `docs/Architecture-Review-Backend.md`]

- [ ] **5. Date certainty: Tentative / Confirmed / TBD.** Show whether a date is a
      commitment or a guess: an install date entered early reads as a commitment even when
      nobody has committed to it. Forecast status stays the *project's* state; certainty is
      about the *date*.
      - *Schema:* ⚠ one Projects column, `dateCertainty` (single line of text:
        `tentative`, `confirmed`, or empty = confirmed; `tbd` per step b). The app
        writes it only once the column exists, so other saves never fail (the tristate
        pattern, Decisions.md, "Data and schema").
      - *Shows on:* sidebar chip, bar label, project page header, Meeting Sheet.
      - *Steps and decisions* (owner, 2026-09-24: "noted — add the steps"):
        - (a) **The default date.** New Project pre-fills the install date as today + 42
          days, so the "required" date is never actually chosen. The Project Director
          decides: remove the pre-fill and require a choice (recommended — the whole
          schedule is built backward from this date), or keep it and mark it Tentative.
        - (b) **TBD still needs a working date,** because the schedule is built backward
          from it. Store `tbd`, schedule from the placeholder, and show a TBD pill instead
          of the date everywhere it prints.
        - (c) **Existing projects.** A default date can't be told apart from a chosen one.
          Proposed rule for the Project Director: every existing project reads Confirmed,
          except Forecast-status projects, which read Tentative; PMs correct from there.
        - (d) **Downstream.** A Tentative or TBD date must never look like a commitment: no
          LATE chip, no PM late prompt, no automatic Complete (item 10), and the Meeting
          Sheet prints the certainty.
      - *In Office (owner, 2026-11-25, item 102):* opening a job (item 43) records the
        certainty; Office's register and record show it and never infer it from a stage.
      - *Waits on:* (a) and (c) are Project Director decisions. The column is additive.
      [brief §7 Early dates; §9 P0]

- [ ] **22. Meeting Sheet as the AMPM handout.** It already prints per PM: status,
      current phase, dates, install date and workdays left. Get the AMPM columns of the
      Master Project Tracker from the Project Director and compare; add the closeout /
      aging column when item 11 lands. [brief §3 step 9, §9 P1 "AMPM output"]

- [ ] **12. Stop the calendar drifting.** Shop calendars drift because nobody has
      declared which record is the event of record. Leadership declares **27 Events** the master
      record for events. Each Outlook event gets an "Edit source" link back to it, and 27
      Events stores the Outlook IDs and sync state.
      - *Owners:* the Project Director, and whoever owns the 27 Events → Outlook flows
        (unknown, "Material to gather" in TODO.md).
      - *App:* nothing until the project-list decision / the departments-as-data decision decide whether Timeline's own
        `ShopTimeline_Events` merges into 27 Events.
      - *2026-12-02:* item 123 reads events from Outlook, where people add them today.
        That makes Outlook the record, the opposite of this item's plan. The owner picks one,
        and the two items are then planned together.
      [brief §7.1, §9 P0 "Calendar drift", §15]

- [ ] **13. Inventory the cost-code workbook's guardrails.** Before the workbook can be
      replaced, its rules have to be written down. List every formula,
      validation message, abbreviation and numbering rule, with an example of every
      warning, and reconcile them against QuickBooks and TCP exports.
      - *Owners:* the Project Director and the Bookkeeper.
      - *App today:* `jobCode` is free text, with no format, duplicate or lifecycle check.
        The Clients list already holds a 2–3 letter alias per client (`field_2`, imported
        from the Excel client master). The registry design must adopt or replace it, so
        there aren't two masters for abbreviations.
      - *App later (Phase 8):* pick confirmed codes from the registry instead of typing
        them. The owning product is Office (Decisions.md, "What we're building"); Timeline only ever picks.
      [brief §6, §9 P0 "Before integrations"]

- [ ] **14. Decide the core project registry** (the project-list decision). Before deciding, produce a
      side-by-side schema comparison of Current 2-7 Projects / 27 Projects (Archive) and
      `ShopTimeline_Projects`, including what 27 Events and Teams depend on in Current
      Projects. The owner can do this with read access alone. The comparison is needed
      whatever the data-platform decision decides: the two lists hold the business knowledge that has to migrate,
      and their dependents are what a cutover re-points (2026-10-08). [brief §6.7, §14]
      - *Ruled 2026-12-03 (owner):* Timeline's list, `ShopTimeline_Projects`, is the
        company's one project list (Decisions.md). The comparison no longer holds up
        Office; it is wanted after the pilot, to decide what happens to Current 2-7 Projects.

- [ ] **26. Define the information tiers** — a decision with HR and the Project Director.
      - *The problem (owner's finding):* employee information is protected only by people
        not looking. Every signed-in user can read all of `ShopTimeline_Staff`.
        SharePoint protects whole lists (or single items), never single columns, so the
        fields have to be sorted into tiers before anything can be protected.
      - *Output:* a field map, with one owner per field.
      - *Before the launch (2026-12-01):* People shows every person's employment status and
        permission badges to everyone; the People wireframe keeps employment details in a
        restricted section. The owner decides whether they stay visible at the launch.
        *2026-12-02, owner:* "leave them both visible for now." The Status line (HR's
        Employee Contacts Status column, copied by the import) and the ADMIN/DEV badges stay
        visible to everyone. The tiers below still decide them later.
      - *v2 (owner, 2026-12-03):* People is built to its whole wireframe (item 129); the
        fields HR names private are drawn locked (item 126) until item 27's store exists.
      - *Proposed tiers:* **public roster** — what pickers, lanes and dashboards need:
        name, nickname, departments, title, availability, weekly schedule, driver.
        **Restricted personnel record** — work phone and email (?), employment status,
        time-off notes, personal contacts, pay basis, and anything ADP or TimeClock+ adds
        later.
      - *Question for HR:* is a work phone or email public inside the company?
      - *Office's boundaries too (2026-11-25, item 102):* who sees internal cost, markup,
        budget, actuals, margin and billing; who opens a job; who verifies closeout. Office's
        money is never in a list (Office's shape), so these are enforced by the Systems API.
      - *Feeds:* item 27 and the employee-directory decision. Until item 27 ships, items 4 and 9a are the only
        protection, and the pilot's stated limits should say so.
      [brief §7 Employee source, §8.1, §11.1; vision]

- [ ] **19. Check the PTO source and its edge cases.** Availability today comes from
      out-of-office ranges typed on the People page: whole days only, and back-to-back
      ranges aren't merged for "Away until". The PTO Contract Approvals list (fed by the
      operations manager's Teams PowerApps plugin) isn't connected. The discovery session
      planned for mid-September isn't on record as held: schedule it, and use the same
      session to identify the nightly 10 pm automation on 27 Employees. Test: multiple,
      adjacent and overlapping requests; partial days; cancellations; people without a
      company email. [brief §7.2, §13]
      - *Done (v1.48.5, PR #152, 2026-10-14):* "Away until" merges back-to-back and
        overlapping ranges, including across a weekend or holiday (`cdAvail`; suite
        `tests/test-v1485.js`). Still open: the discovery session (PTO Contract Approvals,
        the nightly 10 pm automation on 27 Employees) and partial days, which need it.

- [ ] **16. Backup maintainer and rollback procedure.** A backup maintainer is named
      (owner, 2026-09-24, "for now"). Still to do:
      - Give the backup maintainer access to the repository (as a collaborator working through ordinary
        branches and pull requests; the `sandbox` branch flow in
        `docs/Archive/Onboarding-Fork.md` was retired 2026-10-01), Pages, the Entra app
        registration (at least the right to edit redirect URIs) and the recovery docs
        (`SETUP.md`, `CONTRIBUTING.md`, `reference/Handoff-Notes.md`). He has no GitHub
        account yet (owner, 2026-09-25); creating one is the first step, and it also
        opens item 31's private tracker to him.
      - *Done 2026-11-25 (owner OK'd the wording):* the rollback is in `docs/SETUP.md`
        ("Rolling back a bad release"), and releases on `main` are tagged from `v1.55.3`
        on; the `ship-release` skill carries the tagging step. What's left is the backup
        maintainer's access, above.
      [brief §5.1, §11]

### Material to gather

What we still need from people: schemas, rules and examples, not screenshots. Status as of
2026-09-24.

| Material | Owner | Status |
|---|---|---|
| Employee Directory: the exact list, field names, types, permissions, a sanitized export | HR manager | not requested |
| Master Cost Code List: headers, formulas, validation messages, abbreviation and sequence rules, an example of every warning; QuickBooks and TCP exports to compare | Project Director, Bookkeeper | not requested (item 13) |
| Current Projects and 27 Events: schemas, lookups, status fields, Teams and shop-screen dependencies, where Outlook IDs are stored, an example of an Outlook-only edit and of a deletion | Project Director; flow owner (unknown) | not requested (item 14) |
| Power Automate: every trigger, action, calendar connection, recipient, error owner, retry policy | flow owner (unknown) | owner not identified |
| Master Project Tracker and closeout: columns, restricted fields, AMPM fields, closeout email examples, what the Bookkeeper minimally needs | Project Director, Bookkeeper | not requested (items 11, 22) |
| PTO, holidays, change log: the availability source, how identities are matched, cancellation examples, how holidays are set | operations manager (PTO, the 27 Employees automation); the owner (change log, item 20) | discovery session not held |
| QuickBooks / TimeClock+ CSV formats | Bookkeeper | not requested (the integrations decision) |
| Who administers which view (the key users), and which permission set each needs | owner, the backup maintainer | in progress (the permissions decision) |
| a colleague's estimator: a walkthrough of its model, pricing rules, catalog and rate data, and test estimates; where its database runs | the colleague, the owner | not requested (item 44) |
| Estimate samples: two or three recent estimates per PM, of different shapes, to re-enter in the estimator's model | several PMs, the Project Director | not requested (item 44) |
| Platform ownership: who would hold an Azure subscription and its billing, a second administrator, alert recipient, production-migration approver | owner, the backup maintainer | not requested (the data-platform decision) |
| Office's lifecycle rules (item 102, report §4): can a job open without an approved estimate; one lead to several jobs, several estimates to one job; multi-location rollouts; cancelling, postponing and reopening; who opens a job and what counts as client approval; the minimum Timeline needs to schedule; what makes a queue item overdue and who sets deadlines | Project Director | not requested (items 45, 44, 43, 11) |
| Office's accounting rules (item 102, report §4): is "invoice sent" closure or is reconciliation a step; closing with unpaid invoices or unposted bills; retainage, warranty, late charges; who reopens; failed QuickBooks / TCP hand-offs, external IDs, retries, import frequency; labor cost basis and which margin | Bookkeeper | not requested (items 11, 43, 104) |
| Change orders and budgets (item 102): a new revision or its own record; who approves budget changes and contingency; original and current budget; who keeps the cost to finish; is Estimating its own role | several PMs, the Project Director | not requested (items 44, 104) |
| Purchasing (item 102): where purchase orders and open commitments live; does Office administer purchasing or only show it; returns, credits, partial receipts | whoever buys for jobs (unknown) | owner not identified (item 104) |
| Office ownership (item 102): which actions are the Project Director's rather than leadership's; grants by department, person or project assignment; who owns a project after closeout and whether closed projects stay editable; how far back past projects go; reporting periods; the Overview's default (personal, departmental or company) | owner, leadership | not requested (items 26, 30, 95, 103, 104) |
| Colleague app: is it running, who maintains it, which lists it reads and writes | owner | answered 2026-09-24: running, unused, will not return; breakage accepted (the colleague-app ruling) |
| The app itself: lists, registration, scopes, deployment, data model, formulas | the owner | mostly in the repository; item 21 closes the gaps (backups and rollup formulas undocumented) |

## Next

Nothing open here as of 2026-11-30 (item 106 shipped); the summary's Next lines point to their items.

## Later

- [ ] **123. Outlook calendar events in Timeline, People and Office** (owner, 2026-12-02).
      People add events in Outlook, on calendars sorted by type: 27 Meetings, 27 Deliveries,
      27 Incoming Cargo, 27 Shipping, 27 Site Survey, 27 Installation, Employee Out. Systems
      shows them where they belong — a project's events in Timeline and on the client's
      record in Office, time off in People — and keeps up as they change. Outlook stays
      where events are made; Systems only reads them and records which project each one
      is for.
      - *Where the data lives:* each calendar is a folder in an Exchange Online mailbox.
        Systems reads it through Microsoft Graph, the API it already uses. It isn't in a
        SharePoint list or in Azure.
      - *The problem:* the calendars say what kind of event it is, not which project it's
        for. Systems needs a reliable project link on each event.
      - *Categories can't be the link.* Exchange can't restrict which categories people
        use: each mailbox keeps its own list, and anyone can type a new name. Systems could
        only flag unknown names after the fact. One category per project would also put
        hundreds of names in everyone's list. Categories can still mark something
        optional, such as "tentative".
      - *Proposed link, in layers:*
        1. *A tag in the event's title:* the job code in brackets, e.g.
           `[ABC-1042] Install`. It works from any Outlook, phone included, with nothing to
           install. Systems matches the tag to the Projects list, and the calendar gives the
           event type. Catch: `jobCode` is free text with no duplicate check today (items
           13, 42), so a duplicate code is flagged and never guessed.
        2. *A "Not linked to a project" tray* in Timeline for events whose tag is missing or
           unknown. Someone picks the project once. Its wording is shown to the owner
           before it's built.
        3. *A hidden project ID on the event:* once an event is linked, Systems writes the
           project's ID into a Graph "extended property". That's a field only apps can see
           or change, and it survives edits to the event, so renaming the event later
           doesn't break the link. Systems trusts it over the title.
        4. *Later, if typos still get through:* an Outlook add-in, deployed by the tenant
           admin, that puts a "Systems project" picker in the event window. It writes the
           same hidden ID, so only real projects can be picked. It works in new Outlook,
           classic Outlook and Outlook on the web; support on phones is limited.
      - *Keeping up with changes:* the app's existing 90-second poll asks Graph for only
        what changed since the last read (a "delta" query), so edits made in Outlook show up
        within about a minute and a half. Instant updates (Graph change notifications) need a
        server to receive them, so they come only with the Azure API (item 51).
      - *Who sees what:* the app signs in as the person using it, so each person sees only
        the calendars Outlook already shares with them. If some of these calendars aren't
        shared with everyone, every user needs access, or the read moves to the Azure API.
      - *Steps:*
        1. *Facts (the owner):* which mailbox holds each calendar (a shared mailbox, a
           Microsoft 365 group, or a person's own) and who can see it; whether the 27 Events
           → Outlook flows write to these calendars (item 12); a week of sample event titles,
           with names removed.
        2. *Decisions (the owner):* Outlook or 27 Events as the record (item 12); the title
           tag's format; what each calendar means in Systems (Employee Out against People's
           typed time off and the PTO list, item 19).
        3. *A read-only trial on preview (Claude):* one calendar, delta reads, and how many
           real titles the tag would match. ⚠ Entra: delegated `Calendars.Read.Shared`,
           admin-consented.
        4. *Build:* show events on Timeline's project page and Gantt, People's availability
           and Office's client record; the tray; writing the hidden ID. ⚠ Entra: writing
           the ID needs `Calendars.ReadWrite.Shared` instead of `Calendars.Read.Shared`.
        5. *Later:* the add-in; instant updates through the Azure API.
      - *Waits on:* the facts and decisions above; the owner's go for each ⚠ Entra
        permission (`CLAUDE.md`: no new Graph scopes without explicit instruction).
      [owner, 2026-12-02]

- [ ] **27. Split `ShopTimeline_Staff` into a public roster and a restricted personnel
      record.** Every site member can read the whole Staff list today (item 26).
      - A new list holds only the restricted fields plus each person's stable ID. It
        lives on this site with its own permissions (inheritance broken), or on a
        separate HR site, and HR controls who can read it. The restricted columns move
        off Staff.
      - The app reads the restricted list only if the user's token is allowed to (a 403
        "forbidden" falls back quietly, the way `STAFF_OK` does today) and joins rows by
        ID. Each fact lives in one place; nothing is copied.
      - People (Decisions.md, "What we're building") becomes its editor; Timeline shows what the roster holds.
      - *Owner action:* break inheritance or create the site (site admin).
      - ⚠ Destructive on Staff (columns move): a milestone record plus a migration of
        existing rows.
      - *Waits on:* item 26, the employee-directory decision, the permissions decision. (The colleague app no longer constrains this.)
      [brief §8.1, §11.1; vision]

- [ ] **9. Harden the employee import.** 9a goes first in the first batch (owner,
      2026-09-24: "browser cache but invisible is still browser cache"). (a), (c) and the
      extension shipped in v1.43.0 (PR #112, 2026-10-08); (b) is deferred; (e) waits on item 26.
      - [x] (a) **Fetch only what's used.** Shipped v1.43.0. The import used to ask for every
        field (`items?expand=fields` with no select), so Pay Type and PersonalEmail reached the
        importing admin's browser. It now reads the HR list's column definitions first and
        requests only the internal names of the fields it maps (`EC_MAP`). If it can't read
        the definitions, it imports nothing rather than fall back to every field. Honest
        limit: this is the app behaving well, not a guarantee. An admin with site rights
        could still read the HR list directly. The real protection is SharePoint permissions
        on Employee Contacts itself: HR's list, HR's call (item 26, the permissions decision).
      - [ ] (b) **No silent phone fallback.** *Deferred (owner, 2026-10-08):* employee
        contact numbers are posted in the breakroom and personal numbers are used, so the
        Primary Phone → Phone → Mobile Phone fallback stays (the archived ledger).
      - [x] (c) **One phone format: 555-555-5555** (owner, 2026-10-08). Shipped v1.43.0.
        - Ten digits, or eleven with a leading 1, written with spaces, dots, dashes or
          brackets, become the hyphenated form (`fmtPhone`).
        - This applies on load, on import and on save, so stored numbers read the one way at
          once.
        - **The list itself is tidied once** (owner, 2026-10-08). While any
          `ShopTimeline_Staff` row still holds another format, an admin sees **Tidy N phone
          numbers** on the People page. One confirm rewrites the phone column on just those
          rows (`cdTidyPhones`), and the button then disappears.
        - Anything else (a foreign number, text with the number) stays as typed.
        - A search by the bare digits finds a hyphenated number.
      - [x] **Office Extension**, typed by hand on the People page (owner, 2026-10-08). It is
        dialled office to office from office phones. It is its own field, never part of the
        phone number, since mobile numbers have no extensions. Employee Contacts doesn't
        carry one. Shipped v1.43.0. It has its own column after Phone and its own line on
        the record, and the import never touches it. The People table's saved column
        widths moved to a new key (`shopTimelineCdColW2`), so they fit afresh once instead
        of landing a column off. It uses the `ext` column on `ShopTimeline_Staff` (Decisions.md, "Data and schema", created by the owner
        2026-10-08).
      - [x] (d) *Answered (owner, 2026-10-08):* Primary Phone can be a personal number, and
        that's accepted (see (b)).
      - [ ] (e) **What non-admins see** on the People page (was (c) until 2026-10-08) is now
        part of item 26's field map. Today every signed-in user sees name, nickname, title,
        phone, email, departments, time off, schedule, driver, **employment status and the
        ADMIN / DEV / FB permission badges**.
      - *Waits on:* item 26 for (e).
      [brief §7 Employee source, §8.1, §13]

- [ ] **30. Role-based shared views, and the products.** Shared views (leadership,
      department, PM, later `terminal`) using item 25's JSON format and stored in `ShopTimeline_Config` or a views list.
      Also Phase 9: **People** over the tiered lists (items 27–28), and **Office**'s
      role-based views (Office itself is built in Phase 8, with Clients inside it). Design
      Resources is tabled (the design-resources question, owner 2026-09-29).
      - *Added 2026-11-25 (item 102):* Office's views follow the signed-in person's grants,
        which combine (a PM can also estimate); never one role at a time, and never a
        "review as" switch in production. Office stays admins-only until an access-policy
        change says otherwise.
      - *Waits on:* the permissions decision's role vocabulary. (The one-folder-per-product ruling was made 2026-09-28.)

- [ ] **50. The storage review's other follow-ups** (`docs/Architecture-Review-Storage.md`
      ideas 2–4, open questions 1–3):
      - *Provisioning as code:* `provision.mjs` in the private tracker creates lists and
        columns from one spec, which also records the column types the repo lacks. ⚠ It
        runs under the Feedback Bot, whose site grant rises from `write` to `manage`.
        Under the data-platform decision B or C this shrinks to files and test sites (item 17).
      - *Scope swap:* the SPA's `Sites.ReadWrite.All` is replaced by a delegated
        `Sites.Selected` grant on TWOSEVENINC. ⚠ Entra. Timed with the shared
        registration.
      - *One shared registration for the browser products*, a separate one for bots, and
        a product prefix on browser-storage keys from the first shared-module PR.
      - *Waits on:* item 48; the owner's answers to the review's questions 1–3; the data-platform decision (it
        decides how much of the provisioning work is needed).
      [`docs/Architecture-Review-Storage.md` §2–§4]

## On hold

- [ ] **71. Make the repository private** (owner, 2026-10-15, after scraper spam reached
      the team: "until the repo is private, we cannot have scrapable info"; item 70 is the
      stopgap). Today it is public only because GitHub Pages on a free personal account
      needs a public repository.
      - *The blocker:* on GitHub Free, making it private takes the live app and
        `/preview/` offline. Pages from a private repository needs a paid plan: GitHub Pro
        on this account (the URL and the Entra redirect URIs stay the same), or an
        Organization on GitHub Team (item 24; the Pages URL changes, so the redirect URIs
        are re-registered, `SETUP.md`). Check current prices before deciding.
      - *What private does not hide:* the published site. `index.html` (code, comments, the
        sample roster) stays readable at the Pages URL to anyone who has it; sign-in
        guards the data, not the page. Tests, docs, history and PR text become private.
      - *Then:* Actions minutes become metered for private repositories (each PR runs the
        full suite, about 15 minutes), and the `main` ruleset needs the paid plan to stay
        enforced (`SETUP.md`, "Branch protection"). Confirm both on the chosen plan.
      - *Waits on:* the owner's choice of plan (and leadership, if it's item 24's
        Organization). [owner ask 2026-10-15]
      - *On hold 2026-11-30* (owner: "Stay on free for now, keep it public"). The launch
        and the rename go ahead on GitHub Free with the repository public; real names stay
        out of it (item 70). The note for management:
        [GitHub Plan for Systems](https://claude.ai/artifact/4878r63vWB7aJTMsjNUsur).

- [ ] **24. Repository ownership.** `github.com/221twoseven` is a personal GitHub account
      named after the company, not an Organization: there are no org owners, single
      sign-on or team roles, so continuity rests on one login. If leadership's
      "company-owned code" requirement matters, plan a transfer to an Organization (the
      Pages URL and the Entra redirect URIs then have to be re-registered — `SETUP.md`).
      The repository is public, because Pages hosting needs it; the owner wants it private
      (item 71). [brief §11]
      - *On hold 2026-11-30* with item 71 (owner): stays on the personal account, Free.

- [ ] **40. A custom domain for the app.** The ask: `twoseven.net/timeline`, password
      protected.
      - GitHub Pages custom domains work per host name: `timeline.twoseven.net` (a CNAME
        record pointing to `221twoseven.github.io`) works, but Pages can't serve a *path*
        under `twoseven.net`. Whatever hosts twoseven.net could only redirect or proxy
        it.
      - "Password protected" is already true in the way that matters: Microsoft sign-in
        guards every page. Pages adds no password layer.
      - A new address needs its redirect URIs registered in Entra for `/` and `/preview/`
        (explicit instruction required, `CLAUDE.md`), and `SETUP.md`
        updated.
      - *Owner decides:* a subdomain, or a redirect from the path.
      - *Leaning to hold (owner, 2026-10-05 on the ticket):* wait until the other Systems
        products (portal, People, Clients, Office) have content. The owner asked whether the
        DNS and Entra setup can be done ahead of them; the revised spec of the same day
        answers that.
      - *Hold continued 2026-10-19* (owner).
      - *2026-11-18 (owner):* the repository rename (item 88) comes first and takes
        `Project-Scheduler` out of the address; the custom domain can follow whenever.
      [tracker #12]

- [ ] **67. An All Projects button on the toolbar,** between + New Project and My Dashboard:
      goes to the full timeline and clears filters and the saved view (the wordmark and the
      crumb only navigate). Copy in the spec. Spec 2026-10-14; waits on Proceed. [tracker #41]
      - *On hold 2026-10-19* (owner).

- [ ] **73. View settings follow the person** (owner, 2026-10-16). Today these live only in
      the browser: Vivid months (`shopTimelineTint`), Link subtasks, Group by / the
      Department lens, and print paper and printed bars. Move them into the signed-in
      person's Staff row, in the `savedViews` value that already carries saved views,
      Protect dates and item 32's "Milestones on the Gantt" (item 25, item 2 (c), v1.50.0).
      The browser copy stays as the cache, as it does for those, and no column is added.
      Each one also gets a row on Help ▸ My settings (v1.50.0), with its wording shown
      to the owner first.
      - *Stays per browser:* panel heights, collapsed panels, list width, the Gantt zoom
        and which departments are open. These depend on the screen, or change minute to
        minute.
      - *Then:* item 3's "Don't show again" lives in a `ShopTimeline_Config` row
        (`tour.off.<account>`), because it must work for people with no Staff row. Decide
        whether it moves into the Staff row with the rest.
      - *No new on-screen copy.*
      - *Deferred 2026-10-19* (owner: quality-of-life work waits while the north star moves).
        The draft My settings wording is on PR #175. The archived ledger has the entry.

- [ ] **74. Row height on the project page** (owner, 2026-10-16: the edit page "gets
      more direct use"). View ▸ Row height (Comfortable / Snug / Compact) sets the
      timeline only; the project page's rows are fixed at 34 px (`NPV_ROWH`).
      - *Ruling:* the project page gets **its own** row-height setting, separate from the
        timeline's, under View ▸ Row height while a project is open. It defaults to
        Compact at today's 34 px rows, so nothing changes until someone picks another.
        The Snug and Comfortable heights for this page are set when it's built.
      - *Applies to:* both the draft and the saved page.
      - *Collision:* item 32's placement maths reads `NPV_ROWH`, so build this after
        item 32's default is settled (PR #165).
      - *Personal:* once item 73 lands, it joins that value.
      - *Deferred 2026-10-19* (owner: "For now we won't be doing this"). The archived ledger has the entry.

- [ ] **36. Create projects from the calendar.** Drag across dates on the calendar to
      create a phase or milestone, then fill in the details in the bottom panel — simpler
      than building in the Gantt. The calendar can already resize and move existing bars
      by drag (v1.9.0–v1.11.0), but not create them. A larger feature; after the pilot,
      unless the owner ranks it higher.
      - *Ticket closed 2026-10-05:* the reply to the reporter pointed out that
        double-clicking the calendar already opens "add a phase". The owner asked for the
        drag-to-create request to stay here, so it does.
      [tracker #5]
