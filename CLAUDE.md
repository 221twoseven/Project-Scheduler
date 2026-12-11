# CLAUDE.md

Project rules and context for working in this repository. Read this before making any change.

> **Note on who edits this app:** contributors are not all programmers — systems
> designers, managers, and shop staff work on it too. Many changes are made through
> GitHub in a web browser, with no local setup (see `CONTRIBUTING.md`). Keep that in mind:
> the rules below still apply to everyone, but the docs should stay approachable and the
> browser workflow is the default path for non-developers.

## Core files

- **`timeline/index.html` — Timeline, the company-developed application. This is the
  primary implementation file.** All Timeline feature work happens here. It began as a
  byte-for-byte copy of the colleague's REV50 build. That copy was deleted from the repository
  on 2026-10-15 (item 70: it held real staff names); git history still has it. It lived at
  the root as `index.html` until v1.56.0 (item 49).
- **`common/` — what every Systems product shares** (item 85, v1.56.1): `common.js` (the
  Systems constants, sign-in, the SharePoint data layer and `store`, toasts, the sync pill,
  the expired-sign-in prompt, the Apps menu, and since item 86 the shared data rules — dates,
  departments, a project's status and due date, the project and phase readers, the admin
  rule — and the update check), `common.css` (the `--ts-*` tokens, toasts, the sync pill, the
  shell's header and the wordmark font) and
  the vendored `msal-browser.min.js`. Timeline loads them as `../common/`; their tags carry
  `?v=APP_VER`, which `npm run notes` stamps. Change them as carefully as Timeline itself:
  every product breaks with them.
- **`office/index.html` — Office, the second Systems product** (built as Clients, item 86, v1.58.0; renamed Office, item 94, v1.61.0): the
  client list today; setup and closeout come to it (owner, 2026-11-19). `clients/index.html`
  only forwards old links to `office/`. It owns `ShopTimeline_Clients` (the only place a client is added,
  changed or removed) and reads Projects, phases, Staff and Config. It carries Timeline's
  `APP_VER`, stamped by `npm run notes`; `tests/test-v1580.js` boots it in the harness.
- **`people/index.html` — People, the third Systems product** (item 87, v1.62.0): the staff
  roster, moved out of Timeline. It owns `ShopTimeline_Staff` (Timeline still writes a person's
  own row: notes, saved views), reads Projects, phases, to-dos and Config, and its merge
  rewrites the duplicate's names on Timeline's records (owner, 2026-11-19). It carries
  Timeline's `APP_VER`; `tests/test-v1620.js` boots it, and `bootPeople` in `tests/harness.js`
  boots it beside Timeline for the older suites.
- **`index.html` at the root — the Systems page**: the product tiles, shown once you sign
  in (item 124, v1.67.0: the shared sign-in from `common/`; Office's tile is locked for
  someone who isn't an admin, item 118). It forwards old `#/…` and `#view=` links to `timeline/`. A new product gets a tile
  here and a folder of its own (`people/`, `office/`; see "One folder per product" in `docs/Decisions.md`).
- **`design/Design-Language.md` — the design system. Read it before any change that
  touches appearance or interaction.** If a change contradicts it, either follow the
  doc or update the doc in the same PR — never silently diverge.
- **`design/wireframes/` — the owner's portal, People, Clients and Office wireframes: the
  build target.** A wireframe is what gets built, in function as well as look, never a
  discussion paper (owner, 2026-12-03: Office and People are built to their whole
  wireframes for v2). `design/TwoSeven-Application-Style-Guide.md` distils their look. New
  or migrated chrome (the Systems page, the shell, People, Office) is built to them, not to
  the as-built style guide below.
- **`design/Style-Guide.md` — the tokens, values and component recipes as shipped** (the
  *what* to Design-Language's *why*), and the spec another Systems product or the future
  shared `common.css` copies from. A PR that adds a token, a recurring colour, or a component
  style updates its tables in the same PR.
- **`docs/TODO.md` — the work, as a one-screen summary** (item 89, 2026-11-18): where we
  stand, the build of v2 in order ("Now"), who each open item waits on, what's next, later and
  on hold — then each open item's notes, in the same order. **v2 is a complete, functional
  People and Office, not a date** (owner, 2026-12-03; `docs/Decisions.md`, "What v2.0.0
  means"): work that builds it comes before polish, and `main` gets v2.0.0 only when its
  tests pass. **Its order is the owner's
  approval:** take the top item Claude can do ("Now", then "Next"), or the one the owner
  names, and don't ask "what's next". Only ⚠ schema items and architectural changes still
  need an explicit go (see "Change discipline"). **Plain names, not codes** (owner,
  2026-11-18): every line leads with what the work is; "(item N)" comes last, as a label;
  decisions are named in words, never D-codes. Beside it: **`docs/TODO-Done.md`**
  (finished items, the "closed with no item" table, the promotion audit log) and
  **`docs/Decisions.md`** (what Systems is, the phases, every decision — open first — and
  the data schema).
  **Every piece of work is a numbered item before it starts** (owner, 2026-10-08):
  a plan that lives only in a review, a decision's "prepare regardless" list, a PR
  sequence or `docs/Automations.md` isn't tracked until it has an item, and a change
  that proposes new work adds its item in the same PR. The
  file holds the work, never process rules — those live here and in `CONTRIBUTING.md`.
  GitHub Issues (the private tracker) is the user-feedback loop only, worked through the
  `triage-issues` skill (`.claude/skills/triage-issues/`: spec comment → owner reply →
  fix); reports are folded
  into `docs/TODO.md` by hand, and kept in step by "Keeping `docs/TODO.md` true" below. The retired v1 and v1.x
  backlogs and all retired planning docs (UX audit, task briefs, proposals) live in
  **`docs/Archive/`** —
  history and rationale, not current state. **`reference/`** holds frozen material
  that is not actively maintained (REV50 baseline, original handoff notes, project history).

## Branches

- **`main` is the production / GitHub Pages branch.** It is what users run. Treat it as
  protected — do not develop directly on it.
- **Development work lands on the `development` branch** unless explicitly instructed
  otherwise, and is promoted to `main` deliberately. **One short-lived branch per change**
  (`style/…`, `fix/…`, `feat/…`, `docs/…`), cut from `development` and merged back into it
  by pull request in order of readiness. No long-lived track branches (no "aesthetics"
  branch beside a "functionality" branch): the two tracks — the `docs/TODO.md` queue and the style
  guide's §13 steps — interleave through the one queue in `docs/TODO.md`.
- **Pushes auto-deploy to GitHub Pages** via `.github/workflows/deploy-pages.yml`:
  `main` → `/`, `development` → `/preview/`. The workflow rebuilds the whole site from
  both branches each run, so it must stay identical on both. (`sandbox` → `/sandbox/` was
  retired 2026-10-01; `test` → `/test/` ran for item 32's trial and was retired
  2026-10-19, owner: "managing too many branches is going to get sloppy", item 72.)

## Shared infrastructure — SharePoint & Entra

The SharePoint site and Lists are **shared infrastructure**: the app's ten
`ShopTimeline_*` lists are read and written from the browser, can be hand-edited on the
site, and were built alongside a separately maintained colleague app. **Owner ruling
2026-09-24: the colleague app still runs but is unused and will not return; breaking it
through a schema or data-store change is accepted collateral.** It no longer constrains
the schema.

- **Schema changes are owner-applied and deliberate.** The app never writes schema.
  Deliver the owner the exact spec (list, column, internal name, type, values); additive
  columns are routine (the app probes them live — the tristate pattern). A destructive
  change (rename, delete, type change, moving a store) gets a milestone record naming
  what it breaks and how existing rows migrate. See "Data and schema" in `docs/Decisions.md`.
- **Do not change Entra client IDs, tenant IDs, Graph permissions/scopes, redirect URIs,
  or the authentication architecture without explicit instruction.** These are tied to an
  external Entra app registration and shared expectations.

The current infrastructure values (for reference — do not change without instruction):

- SharePoint site: `twosevennet.sharepoint.com/sites/TWOSEVENINC`
- Lists (ten, plus one read-only): `ShopTimeline_Projects`, `ShopTimeline_Tasks`
  (phases), `ShopTimeline_Staff`, `ShopTimeline_Tasks2` (to-dos), `ShopTimeline_Events`,
  `ShopTimeline_Clients` (imported from the Excel client master, REV69),
  `ShopTimeline_PastProjects` (projects from before Timeline; Clients owns it, item 93),
  `ShopTimeline_Feedback`, `ShopTimeline_Changelog`, `ShopTimeline_Config` (app
  settings); HR's `Employee Contacts` is read for the People-page import and never
  written (Pay Type and PersonalEmail must not be fetched — `docs/TODO.md` item 9)
- v2's temporary lists, named `SystemsTemp_…` (owner, 2026-12-03: they demonstrate the
  function and are "not the production data store"; the Systems database is). The one spec
  for them and for v2's new columns is
  `docs/Milestones/Phase-8-v2-Functional-Suite/specs/2026-12-03-systems-temporary-lists.md`;
  the owner applies it part by part, and `docs/Decisions.md` ("Data and schema") says
  which parts exist. **No list or column ever holds a real dollar figure**: those are locked
  fields (`lockedField()` in `common/`). The one exception: made-up figures on a client whose
  status is `sample` (owner, 2026-12-04; item 135): its estimates' figures, in the `figures`
  column of `SystemsTemp_Estimates` (v1.75.0), and its projects' budget and invoices, in
  `SystemsTemp_ProjectMoney` (v1.82.0). In use: `SystemsTemp_Contacts`,
  `SystemsTemp_Leads`, `SystemsTemp_Estimates`, `SystemsTemp_CostCodes`, `SystemsTemp_Handoffs`,
  `SystemsTemp_Activity` (Office); `SystemsTemp_Checklists` (People, v1.78.0)
- Entra (public SPA / PKCE, single-tenant): Client ID `5ba3aabe-81f7-41c9-92a4-83a45d5407ab`,
  Tenant ID `70aa5330-416f-48cb-a64f-1a89f0196577`
- Graph scopes: `User.Read`, `Sites.ReadWrite.All`, plus `TeamMember.Read.All`
  (delegated, admin-consented 2026-08-25) for the staff picker's Team-membership read,
  and `Mail.Send` (delegated, admin-consented 2026-09-01) for the feedback form's
  mail-the-recipients send (v1.8.0; requested on its own silent token, so a consent
  gap degrades to "report filed, mail skipped")

## Security

- **Never commit secrets, access tokens, passwords, client secrets, or credentials.**
  This repo is public (GitHub Pages). Access tokens are acquired at runtime and held only
  in `sessionStorage` — keep it that way. Client ID and Tenant ID are public SPA
  identifiers by design and are not secrets, but no client secret must ever exist in a
  browser SPA.

## Testing

- **Preserve the existing test harness.** `harness.js` boots a Timeline HTML file in
  jsdom with MSAL and `fetch` stubbed, recording every Graph request so persistence is
  asserted on the actual outgoing request bodies.
- **Run the tests after implementation changes.** `tests/run.js` runs every
  `tests/test*.js` suite (behaviour suites `test46`–`test92`, the Phase 1–4 UX/design suites,
  and per-release suites like `test-v102`);
  see `tests/README.md`. Validate changes against `timeline/index.html` (`npm test`
  does; `test-v1560` and `test-deploy-guard` also read the Systems page):

  ```bash
  npm install && npm test
  ```

  Every feature should be asserted on BOTH the new-project draft page and the saved
  project page (see the "REV49 lesson" in `README.md`).

## Release notes

**Help ▸ Release notes is generated, never hand-edited.** The single source is
`CHANGELOG.md` (plain language, shop-facing, newest first; format `## <label> — <date>`
then one `- ` line per change). `npm run notes` splices it into the `RELEASE_NOTES`
block in `timeline/index.html` between the `RELEASE_NOTES:BEGIN/END` markers.

- **Every change that bumps `APP_VER` adds its lines to `CHANGELOG.md` and runs
  `npm run notes` in the same commit.** Collect lines under `## Unreleased` while
  working; rename that heading to `## v<APP_VER> — <Mon D, YYYY>` when you ship.
- Write for the team: what changed *for them*, one concrete sentence each. No vague
  "bug fixes" lines — a version with nothing team-facing is folded into the next
  entry's version range (e.g. `v1.14–1.15`), the way the notes already do.
  Developer-only tooling does not earn a line.
- Enforced, not remembered: `test-v160` fails CI if the newest entry doesn't name the
  running `APP_VER` or if the in-app block drifts from `CHANGELOG.md`.

## Keeping `docs/TODO.md` true

**Its accuracy is the point of it (owner, 2026-10-08): "We can't afford for this document
to go stale."** Three layers, from cheapest to most thorough:

1. **Same PR.** A PR that ships, re-scopes, holds, declines or closes work updates
   `docs/TODO.md` in that PR:
   - a shipped item is ticked `[x]` with `Shipped v<x.y.z> (PR #N, <date>)` and moves to
     the top of `docs/TODO-Done.md`; its summary line goes;
   - a hold gets a dated line in its item, and its summary line moves to "On hold";
   - a decline or a close with no build gets a row in `TODO-Done.md`'s "Shipped or closed
     with no item" table;
   - new work becomes an item before it starts (above): a summary line and its notes;
   - a limit deliberately left in place is a dated line in the item that left it. There is
     no separate deferred ledger any more (the old one is frozen in `docs/Archive/`); a
     limit someone later asks about comes back as a new item.

   The `ship-release` and `triage-issues` skills carry the exact steps. Triage's Step 3
   reconciles the tracker with `docs/TODO.md` on every run.
2. **CI.** `tests/test-todo.js` fails the build when:
   - "Where we stand" doesn't name the running `APP_VER`;
   - two items share a number (across `TODO.md` and `TODO-Done.md`);
   - a finished item is left in `TODO.md`, or an open one in `TODO-Done.md`;
   - an "item N" names no item;
   - a finished item's `Shipped vX` isn't a `CHANGELOG.md` release;
   - `TODO.md` uses a decision code (D1–D15).
3. **An audit at every promotion to `main`.** The `development → main` PR updates the
   production version in "Where we stand" and checks the files against reality:
   - every `CHANGELOG.md` release since the last promotion has its item ticked, or a row
     in the table;
   - every tracker ticket's state matches its item;
   - every ⚠ spec awaiting creation is still listed as unconfirmed;
   - every open PR and branch is accounted for.

   Fixes go in the same PR, and the audit is recorded in `TODO-Done.md`'s promotion audit
   log.

Write so it can't silently rot: no counts or version numbers in prose unless CI checks
them. Point to the source instead (`CHANGELOG.md`, `tests/run.js`), and date any status
("as of 2026-10-08").

## Backend (Azure) — guardrails in force from 2026-11-19

The read-only Azure test (item 51) was approved 2026-11-19; these hold for every line of
`api/` and `infra/` (the full table and reasoning: `docs/Architecture-Review-Backend.md` §E15).

- Browsers never reach the database; every non-public API request is authenticated, and
  authorization is enforced on the server (hiding in the UI is workflow only).
- No credentials in browser code, Git, prompts or logs. Services use managed identity or
  federated credentials; a stored secret needs a written reason and an expiry date.
- Input is validated at the API boundary (JSON Schema); queries are parameterized; responses
  carry only the fields the caller may see.
- Money is `DECIMAL` in SQL and strings in JSON; IDs are stable, never reused, never names.
- Schema changes are migrations in Git; multi-record operations run in one transaction;
  every authorization rule has an allowed and a denied test.
- Staging and production are separate; production data reaches staging only sanitized.
  Production deploys, production migrations and destructive migrations wait for the owner.
- Entra permissions are never broadened to make an error go away. Azure resources and
  Entra registrations beyond what the owner approved still need explicit instruction.

## Change discipline

- **Prefer small, reviewable changes.** Do not refactor unrelated working code unless
  explicitly requested.
- **UI changes ship with evidence:** before/after screenshots in the PR description and the
  milestone record, and the accessibility checklist from `design/Design-Language.md` §9
  confirmed for any surface you touched. They are taken in a real, visible browser, on the
  stubbed page with made-up data, never on `/preview/` signed in: this repository and its
  PRs are public and `/preview/` shows real clients and staff (owner, 2026-12-11). Not
  rendered in the background, and not skipped or promised for later (`ship-release` §4).
- **Before any substantial architectural change, first explain:** the proposed change,
  the files it affects, the risks (especially to shared SharePoint/Entra infrastructure
  and to data already in the lists), and the rollback path. Wait for approval before
  proceeding.

## Milestones

**Every development milestone gets a short record in `docs/Milestones/`.** This covers
anything worth remembering later: bandwidth/performance passes, UX/design changes, a Teams
integration, schema or auth changes, a notable refactor. Skip it only for trivial fixes.

- One Markdown file per milestone, named `YYYY-MM-DD-short-slug.md`, filed flat in
  the folder of the phase that is running (`Phase-8-v2-Functional-Suite/` today, the
  build of v2; releases included; screenshots in that folder's `screenshots/`). Phase 8's
  own `README.md` sets its file names (`YYYY-MM-DD-<product>-<slug>.md`), its `specs/`
  folder and the table of planned builds, which each PR fills in. See
  `docs/Milestones/README.md` for the map and the rule for opening the next phase
  (2026-09-24 reorg).
- Keep it plain-language and skimmable: what changed, why it mattered, the app REV(s), a
  pointer to the PR, and any known ceiling or follow-up. A non-developer should understand it.
- Link any shareable artifact (explainer page, diagram) from the record.

## Automations

**Anything that runs outside the app's pages and touches the app's data** — a Power Automate
flow, a GitHub Actions job, a service account, an integration (ADP, QuickBooks, …) —
**gets an entry in `docs/Automations.md` in the same change that introduces it**: trigger,
what it reads and writes, the account it runs as, where its definition lives, who hears
about failures, how to turn it off. Flows are exported as packages to the private tracker
repo's `flows/` folder, never to this public repo, and never hold secrets in an action.

## Architecture summary

**Where Timeline sits — Systems (owner, 2026-09-29).** Timeline is one product of
*Systems*, a data-management ecosystem of peer products — People, Office (which took in
Clients, owner 2026-11-19), Timeline — over one shared SharePoint dataset, reached from a portal at `/`. Each product
creates and deletes only the data it owns; every product reads the shared dataset. Timeline
manages production data only (schedule, phases, assignments, milestones, notes) and will
hand its People page to its own product (Clients went first, v1.58.0, item 86, and is now Office at `office/`).
The portal exists since v1.56.0
(item 49: the Systems page at `/`, Timeline at `/timeline/`); the other products aren't built
yet. The definition and the rulings are in `docs/Decisions.md` ("What we're building", and the decisions on one folder per product and on the Company Data pages). Until they are,
Timeline is the whole of the app that ships.

A **client-only SPA**: `timeline/index.html` (one large file — `wc -l` has the count)
holds Timeline's HTML, CSS and vanilla JavaScript, and loads the shared core from
`common/` (item 85) — no framework and no build step. It is a shop-timeline / Gantt
dashboard for projects, tasks, staff, and to-dos.

- **Frontend:** hand-rolled vanilla JS in one HTML file per product, plus `common/` (the
  shared core and a locally vendored `msal-browser.min.js`, not loaded from a CDN).
- **Auth:** MSAL.js browser library, delegated PKCE flow against a single-tenant Entra
  app registration. Sign-in via `loginPopup`, tokens via `acquireTokenSilent`
  (fallback `acquireTokenPopup`), cached in `sessionStorage`.
- **Backend is SharePoint — there is no server of our own.** Microsoft Graph v1.0 is the
  API. The SharePoint Lists on the `TWOSEVENINC` site are the database. The site ID
  is resolved at runtime; Lists are addressed by name.
- **Data flow:** load reads all Lists on startup, then a 90-second background poll picks
  up other users' edits (paused during drag/edit/open overlays). Writes are optimistic,
  serialized on one queue, and state-diffed into per-record Graph
  `POST`/`PATCH`/`DELETE` calls, with a sync-status pill, one automatic retry, and undo
  toasts; consecutive failures merge into one retryable pending diff (REV90). Missing optional Lists (`ShopTimeline_Staff`,
  `ShopTimeline_Tasks2`) degrade gracefully to browser-local storage; a missing
  `ShopTimeline_Events` falls back to saving events on host phases (the pre-REV54 way).
- **Hosting:** GitHub Pages serving the static pages with `max-age=600` (the
  `no-cache` meta tags don't override it): the Systems page at `/`, Timeline at
  `/timeline/`, and the same two under `/preview/`. An in-app update check (v1.33.0: a 12 h
  timer plus tab focus, a no-store GET of Timeline's own page) offers Reload, and the
  Config key `update.minVersion` retires older builds.
- **Testing:** a jsdom harness that stubs MSAL and `fetch` and records every Graph call,
  so persistence is verified against the real outgoing request bodies.

The only Teams-adjacent code is a read of the company Team's member list (scope
`TeamMember.Read.All`) that feeds the staff picker's name suggestions; otherwise this is
a standalone web app backed by SharePoint.
