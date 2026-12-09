# Shop Timeline — Design Language

**Version 1.0 · August 12, 2026 · applies to `index.html` (REV52+)**

A lightweight design system for the Project Scheduler. Written to be implementable in a single-file, no-build vanilla app: everything here is a CSS custom property, a constant, or a rule of thumb — no tooling required. It extends what the app already does right (the drawing-title-block toolbar, red-means-install, visible undo) rather than replacing it.

How to use it: when a change touches appearance or interaction, check the relevant section. If the change contradicts this doc, either follow the doc or update the doc in the same PR — never silently diverge.

**Companion:** [`Style-Guide.md`](Style-Guide.md) (2026-09-27) holds the tokens, hex values, sizes and component CSS *as shipped*, plus the Systems product / `common.css` brief for Phase 9. This file keeps the rules and rulings; where the two disagree on a value, the Style Guide reports the code.

---

## 1. Voice & feel

**The metaphor is a shop drawing, not a SaaS dashboard.** Dark title block up top, precise light drawing area below, mono type for codes and numbers, sans for prose. Everything on the canvas should feel drafted — aligned, hairlined, deliberate — not decorated.

Copy rules: plain sentences, no developer vocabulary in anything a user can see ("Couldn't reach SharePoint," never `endpoints_resolution_error`). Buttons are verbs ("Print timeline"), toggles state their effect on hover. The app teaches the backward-scheduling model at every opportunity ("the schedule builds itself backward from the deadline").

---

## 2. Color

### 2.1 Roles — the one-job rule

Each visual channel encodes exactly one thing:

| Channel | Encodes | Never encodes |
|---|---|---|
| **Bar hue** | Identity (project; department in Team/project-page modes) | Status, urgency |
| **Bar pattern & opacity** | Status | Identity |
| **Status pill** | Status (text + tint) | — |
| **Red `#CE4242`** | Installation and Shipping — the two ways a job ends (v1.20.6; existing rule — keep absolute) | Anything else; late-ness uses the marker system, not bar color |
| **Canvas background** | Calendar time (workday/weekend/month), *quietly* | Data of any kind |

Consequences: on-hold bars keep their **project's hue** and signal status by treatment — on-hold = 55% desaturation + diagonal hatch; estimating keeps its current stripe (it already follows the rule). The gray/gold hue-theft overrides are retired.

**The one exception (v1.2.1, owner rule 2026-08-31): forecast projects are uncolored.** A penciled-in job renders `FORECAST_GREY #6B7484` everywhere it draws — bars (summary and task, in both color modes, install bars included), sidebar dot, dashed outline — on top of its existing 40% opacity + dashed-edge treatment. Its palette slot stays reserved, so no other project's color moves when the status firms up and the hue returns.

### 2.2 Identity palette (projects)

12 slots, assigned by **stable hash of project id** (never array index). Hues spaced ≥25° apart, and — **owner rule, Phase 3.5 (2026-08-26): bar text is always white.** Every slot sits below the luminance where `labelColor()` (§2.5) would flip to ink, so white passes 4.5:1 on all of them. The light slots of the original palette were darkened to comply — same hues, lower lightness (the pre-3.5 values are in git history).

```
--p01:#2B73CF  --p02:#BE531B  --p03:#268449  --p04:#9050C3
--p05:#148079  --p06:#936E12  --p07:#C04485  --p08:#567693
--p09:#7A5AE0  --p10:#357C92  --p11:#A8642C  --p12:#5E7D34
```

(01–07 keep the hues of the original `PCOLS` for continuity; 08–12 extend the cycle. None approach `#CE4242` red. `--p08` is the darkened pm blue from §2.3 — the original `#5B7C99` sits in the mid-luminance dead zone and fails 4.5:1 both ways.) Collision rule: if two *currently visible* projects hash to the same slot, the later-created one shifts to the nearest free slot for that render — identity stability beats palette purity only when both are on screen.

**Clients carry no color (decided 2026-08-21, N3).** Identity color belongs to the
*project*, full stop. The shop runs 3–4 big clients with many simultaneous cost codes
each — coloring by client would make concurrent same-client projects
indistinguishable, and a client accent beside the project hue would add a second
color language (against §2.1's one-job rule). `ShopTimeline_Clients` stores name and
alias only; revisit only if the client mix changes fundamentally.

### 2.3 Department palette

Keep the `DEPT_COLORS` hues as-is (staff know them), but the Phase 3.5 white-text rule (§2.2) applies here too: every department color sits below the ink-flip luminance so labels are always white at 4.5:1. The light entries (the golds, pinks, teals and the grey "other" family) were darkened to comply, hues kept — `beamsaw` `#936E12` and `electrical` `#876511` stay a distinct pair; `pm` `#5B7C99` → `#567693` and `install` `#6366F1` → `#5A5DEC` (the originals sit in the mid-luminance dead zone where *neither* ink nor white reaches 4.5:1). No department except `install`/`laser` sits within 15° of the reserved red.

**Subtask shading (REV56):** on the project page, subtasks render as a **light shade of
their parent bar's hue** — same hue, ~45% toward white (`kidShade()`); only lightness
separates child from parent, on the Gantt and the calendar bands alike. Labels on shaded
fills still route through `labelColor()` (§2.5).

### 2.4 Canvas (the quiet calendar)

Default ("Quiet" — new): workdays `#FCFDFE`; weekends/holidays `#EEF1F5` with the existing hatch at 40% of current opacity; month boundary = 1px `#C9D4E3` hairline + month label; alternating months get at most `hsl(h, 6%, 97%)` — perceptible side by side, invisible behind bars. Today column: `rgba(47,111,228,.06)` full-height wash + 2px `--late` line + the TODAY pill. Past days (v1.27.0, tracker #2): `rgba(148,163,184,.06)` wash under rows and bars, low enough that a past workday still reads lighter than a past weekend.

The current saturated month-band look remains available behind the existing **Tint** toggle (relabel: "Vivid months"), preserving continuity for users who navigate by it.

**Vivid shows the month colour uninterrupted (v1.0.2, owner objective 13):** weekend/holiday
columns paint no grey strips or hatch in Vivid — on the main timeline and project Gantt the
overlays are hidden, and on the project calendar weekend cells take the month tint like
weekdays. Quiet mode keeps the grey weekend treatment above; at Day/2-Day zoom the date
header still marks weekends in both modes.

Month **header** bands may keep a stronger version of their hue (they're outside the data area), but capped at the header: `hsl(h, 30%, 88%)` fill with `hsl(h, 35%, 30%)` text rather than today's mid-saturation fills.

### 2.5 Text on color — the label function

One function, used everywhere a label sits on a colored fill:

```js
function labelColor(bg){ /* relative luminance per WCAG */
  const L = relLum(bg) + 0.05;
  /* whichever of ink/white contrasts more against the fill */
  return L * L >= 1.05 * (relLum(INK) + 0.05) ? 'var(--ink)' : '#FFFFFF';
}
```

(An earlier draft used a fixed `L > 0.44` threshold; that maps mid-luminance fills like `#D9A21B` to white at ~2.3:1, contradicting the 4.5:1 rule below, so the shipped function compares the two candidates' actual contrast instead. `L*L ≥ 1.05·(L_ink+0.05)` is the algebraic form of "ink's contrast ≥ white's contrast".)

Since Phase 3.5 the identity and department palettes are constrained below the ink-flip
luminance (§2.2), so on **bars** this function always lands on white — the function
stays as the single adjudicator for everything else it already covers (white edge
chips, pills, the project page's light subtask shades).

No hand-picked per-bar text colors. Pills use the same rule. A jsdom test (`tests/test-contrast.js`) iterates every palette constant and asserts ≥4.5:1 — the palette can't regress.

### 2.6 Chrome (toolbar & sidebar)

Existing tokens are good — codify them as the only chrome colors:
`--ink #0D131D`, `--ink-2 #141C29`, `--chrome-line #3A4A66`, accent `--acc #2F6FE4` / `--acc-deep #1D5AC9`, warn `--warn #F0A814`, danger `--late #DC2626`, sidebar `--side #EDF1F7` / `--side-line #C9D4E3`, paper `--paper #F5F7FA`. New UI must draw from these; no ad-hoc hex in new code (a grep-able rule a reviewer can enforce).

**Amended v1.24.0 (suite guide §13 step 2):** the `:root` now carries the TwoSeven
suite tokens (`--ts-*`, `TwoSeven-Application-Style-Guide.md` §10) and `--paper`,
`--side`, `--side-line`, `--txt`, `--acc`, `--acc-deep` alias them. **Secondary chrome
text is `--ts-muted #596B81`** (≥4.5:1 on every light surface) — hints, section heads,
eyebrows, empty states, close glyphs, panel dates and codes. The old greys (`#7488A3`,
`#94A3B8`, `#A3B1C4`, `#B4C0D0`, `--txt-dim`, `--txt-micro`) survive only on the canvas:
sidebar-row sub-lines and assignment dates, the project-page date axis, gutter and
legend off-state — the canvas keeps its quiet ramp until its own step. **Input
boundaries are `--ts-control-line #7C8BA0`** (3:1); pale dividers (`#E2E8F0`,
`#DDE5EF`) are dividers only. `tests/test-contrast.js` enforces both.

**My Dashboard is its own place (v1.2.0, owner objective 1):** mechanically it stays
the Departments lens + person filter, but it presents like a page — a project-style
trail bar (`All Projects › My Dashboard · name`, × exit) fixed under the toolbar, the
sidebar lens toggles replaced by a "My Dashboard" label, no collapse affordances (all
assigned phases paint flat), and the summary dock carrying the same collapse chevron
as the project page's dock (its own persisted key). Exits: the crumb, the ×, or
anything that clears the person filter.
**The place follows the person into either lens (v1.6.4, owner review):** a person
filter set from the Projects lens is the same Summary/Dashboard place, project-grouped
— trail bar, label swap, dock, and the hidden lens toggle all apply whenever a person
is on. Only the Departments reading paints flat (`dash-flat`); project-grouped rows
keep their carets and expand as normal. The lens is locked while inside — regrouping
means exiting and re-entering from the other lens. The My Dashboard toolbar button
always lands on the dept (flat) reading.
**Someone else's plate is a Summary (v1.6.2, owner review):** the same view serves two
readings. When the filtered person is the signed-in identity it is *My Dashboard* —
trail reads `My Dashboard · name`, the toolbar button lights, the sidebar label says
My Dashboard. When it is anyone else it is a workload summary — trail reads
`Summary · name`, the button stays dark, the sidebar label says Summary. Mechanics,
dock, and filter behavior are identical in both readings.

**The mellowed bar (v1.0.2, owner objective 12):** the toolbar no longer paints the
near-black ink gradient — it owns a soft slate-navy pair, `#2A3850 → #202C41`, with a
`#141D2C` bottom edge and a lighter shadow. `--ink`/`--ink-2` keep their original values
(they also serve text and the `labelColor()` ink candidate); `--chrome-line` was lifted
to `#3A4A66` to stay visible on the lighter bar. Secondary bar text (`.tb-app`, the
version pill, the search placeholder) sits at `#8CA0BF`, button text at
`rgba(255,255,255,.9)` — all ≥4.5:1 on the new fills.

**Toolbar grouping rule (native direction — supersedes the REV88 eyebrow model;
see `Toolbar-Native-Direction.md`):** every row-2 control sits with the question
it answers, in reading order — position (Today / go to date) · view (zoom scale ·
**Color by ▾** · **View ▾**) · filter (search · **Filters ▾** · active chips · Clear).
Status, client and person share one **Filters ▾** menu; each active constraint
shows as a removable chip beside the button, the button carries a count
(`Filters (2)`), and **Clear** appears only while a filter is on. The client
picker lists only clients that have a project on the board, never the whole
Clients master.
**The menu's one reset is outcome-phrased (v1.6.6, owner review):** a single
**Show everything** button at the top of the dropdown clears every filter —
statuses restored, client picks cleared, person to Everyone (leaving a summary
the way the × does). The old status-scoped "Show all / Clear all" pair is gone:
"Clear all" read as clear-the-filters but actually hid every project. The Person
radios stay in the menu inside a Summary/Dashboard (the v1.2.2 hide reversed), so
the person can be switched in place or cleared there; the person still never
chips or counts as a filter while the place is on, and the toolbar **Clear
filters** still keeps it.
**Separators and spacing carry the grouping — no eyebrow labels** (the category
names are for maintainers, not printed in the UI; the shell relies on familiar
controls rather than teaching users the app's taxonomy). **Views** is the named
bundle of the whole row, so it sits at the right edge, beside **Protect dates** (an
editing guard, not a view) and the `?` legend. Weight is reserved: **New
Project** is the one accent; standalone toolbar buttons sit flat (transparent at
rest, lit on hover); the segmented scale group keeps a frame; an active view/nav
state stays lit. A new control joins the cluster whose question it answers; a
control that answers none goes to the edge. Single-choice and low-frequency view
controls belong in menus, not standing buttons: **row height** (density) and
**month shading** (Vivid) live in the **View ▾** menu, and the colour lens is a
**Color by: X ▾** dropdown — only the mutually-exclusive zoom scale stays a
visible segmented control (it is the most-touched, with D/W/+/− keys).

---

## 3. Typography

Families: `--sans` (Bahnschrift-led via `local()` since v1.7.1 — Windows ships it; other platforms fall through to the Segoe UI stack) for prose/labels, `--mono` (Cascadia stack) for codes, dates, numbers, REV chips. Mono is a brand asset here — anything that would appear on a work order (cost codes, dates, day counts) is mono. **The wordmark** — the toolbar title reading `TWOSEVEN INC.` (v1.7.2; the company logo/wordmark) — is the one surface set in **Brauer Neue Std Bold** (`design/fonts/BrNStdBd.otf`, the single committed weight, licence confirmed 2026-09-01); everything else stays on the two families above.

**Scale — four working sizes + one micro:**

| Token | Size / weight | Use |
|---|---|---|
| `--fs-title` | 15px / 700 | Overlay titles, project page name |
| `--fs-body` | 13px / 400–600 | Default text, inputs, menus |
| `--fs-label` | 11.5px / 500 | Buttons, sidebar rows, pills |
| `--fs-fine` | 11px / 500 | Dates in bars, axis day numbers, meta strips |
| `--fs-micro` | 9px / 700 caps, tracked | **Decorative only** — section eyebrows (SORT, COLOR, SCHEDULE), REV chip. Never information a user must read. |

Rule: nothing informational below 11px. The current 8.5–10px toolbar/mini labels move up to `--fs-fine` or become tooltips. Line-height 1.4 for prose, 1 for chips/pills. Letter-spacing (.14–.24em) is reserved for the micro eyebrow style and the brand block.

---

## 4. Space, shape, elevation

- **Spacing unit 4px.** Gaps and paddings are multiples: 4/8/12/16/24. (Most of the app is already close; drift no further.)
- **Radii:** keep tokens `--r-s 5px` (chips, pills), `--r-m 8px` (buttons, inputs, bars), `--r-l 14px` (overlays, cards). Bars use `--r-m` ends.
- **Hairlines** for structure (1px, `--side-line` on light / `--chrome-line` on dark); **shadows only for things that float** (menus, overlays, drag ghosts): `0 4px 18px rgba(13,19,29,.18)`. Nothing at rest casts a shadow except the toolbar.
- **Row heights:** three densities — **Comfortable 56px / Snug 44px / Compact 32px** (token `--row-h`). Bars stay 32px tall at Comfortable and Snug (only the gutter tightens, 24px → 12px); Compact drops the bar to 24px (gutter 8px). *Owner ruling 2026-08-26 (REV78, superseding both the original 44/32 spec and the interim 56/44): Comfortable keeps the pre-B5 default, the old spec values become Snug and Compact.* All hit targets ≥ 24px even in Compact.

---

## 5. Iconography

Inline SVG, 16×16 viewBox, 1.5px stroke, `currentColor` — pasted literally into the HTML (no build step, no font, no external file). Replace the unicode set: print ⎙, settings ⚙, reset ⟲, expand ⇕, eye, drag-dots, plus chevrons and the row-edge indicators from the audit. One style: outlined, geometric, drafting-instrument feel. Never mix emoji/unicode glyphs with SVG in the same surface.

---

## 6. Interaction patterns

> **Terminology (v1.4.0, owner 08-31 brief):** the UI now says **Milestone** where it
> said Checkpoint, and **Note** where it said Task (the dated to-do — phase bars were
> never "Tasks" in the UI). A milestone edits as date + plain-text name + phase (the
> type dropdown and notes field are retired); a note edits as date + single-line text
> only (phase and who retired from its editors). On the project **Gantt** the
> milestone/note markers carry no inline label — the hover title names them, click
> opens the edit popover. Stored SharePoint fields keep their old names. Sections
> below keep historical wording ("checkpoint", "event", "task") where they narrate
> past decisions.
>
> **Calendar markers (v1.6.1, owner review 08-31):** on the project **calendar**,
> milestones and notes render as plain text behind a small indicator glyph — no fill
> band. A milestone is ink text behind the yellow diamond; a note is grey text behind
> the white circle (the Gantt's own glyphs). A milestone on a phase leads with the
> phase (department) name as a prefix, long text wraps, and marker rows justify to
> the **bottom** of each week row while phase bands keep the top. Verbs are
> unchanged: drag moves, click edits, right-click deletes.

**The three-path rule.** Every action is reachable three ways: pointer (visible button/menu), context menu (right-click), keyboard (shortcut shown in the menu). The project page already lives by this; it becomes app-wide law. Anything drag-only (bar move/resize, OOO ranges) gets a click-editable equivalent (inspector fields or popover with date inputs).

**Click hierarchy on the timeline.** Single **left-click on a bar opens its edit-details modal** — the primary read/edit path. **Departments-lens exception (v1.3.0, owner objective 08-31/5): there a phase click navigates to the project edit page instead** — the inspector is the edit surface; the modal stays the Projects-lens path. Drag moves; edge-drag resizes; right-click opens the context menu. Disambiguation: the modal opens on mouse-up only if total pointer travel is under ~3px; any real drag suppresses it. Click on empty canvas deselects; double-click on empty canvas is reserved (no action yet — don't spend it casually; the **project calendar** spent its own in v1.1.0 — see the calendar rules under N11 below). Double-click on a phase bar on the **main timeline** is spent on rename (v1.38.0, tracker #3, owner default 2026-10-05): the first click opens Edit Phase with its **Name** field focused and selected, and the backdrop ignores clicks for 400 ms so the second click cannot close it — the net effect is "double-click a bar, type its name". No in-place box on the dashboard: bar labels there are clipped or hidden on narrow bars, so the dialog is the only edit surface. On the **project pages**, double-click a phase/subtask **title or bar** to rename it in place (owner request 2026-08-27 for titles, v1.38.0 for the bar itself — this binds the project-page double-click the earlier ruling had reserved; see the edit-popover amendment under N11 below).

**Click hierarchy on the project page (N11).** The two buttons never overlap in meaning: **left-click only selects and edits** (a bar selects into the inspector — on a draft, opens its popover; empty canvas deselects), and **right-click only adds** — every context menu on the chart offers add-new actions (subtask, event, task) seeded with the clicked day. *(The inline name field this originally described is retired — see the edit-popover amendment below; a New action now opens the popover on the fresh item.)* Opening either surface closes the other, and right-click no longer changes the selection. Rename, duplicate and delete live in the inspector (with R and Del as the keyboard paths) — destructive actions deliberately have **no context-menu path on this chart**; the right-click is reserved for creation, with **one exception (v1.38.0, tracker #3, owner default Q3): a bar's or band's menu leads with "Rename R"**, which opens the same in-place box a double-click does (the dashboard has no right-click menu and gets none). **Duplicate follows Rename on a bar's menu (v1.47.0, TODO item 7)**: it makes a new bar, so it is an add, not an edit — the add-only rule holds. Bars show the timeline's faint **⋯** at their right end on hover, so the menu is discoverable. The calendar follows the same rule (this supersedes REV53's left-click create menu on empty cells). Calendar phase bands also **drag to move and resize from edge handles** (REV71/72) — same 3px click/drag disambiguation, workday snap and Protect-dates lock as the Gantt; merged "+N" bands move and resize as one, and a handle only exists on a band segment holding the phase's true start/end (a week-clipped edge is not grabbable). **A resize follows the pointer live (v1.1.0, owner objective 9):** the grabbed edge tracks the mouse px-for-px (clamped to its week row) while the REV83 day tint and tooltip show the snapped result, and the full-day snap still owns the outcome on release. Only the grabbed segment stretches live — a multi-week phase's other rows redraw on release. **Double-click on blank calendar space creates a phase (v1.1.0, owner objective 7):** it opens the "Add a phase" department picker at the pointer (a phase needs a department — the same list the right-click menu offers), seeded with that day; the fresh phase arrives selected with its edit popover open on the name field. This spends the reserved blank-space double-click on the calendar only — the Gantt's stays reserved. Checkpoint/task bands carry the Gantt diamonds' verbs: drag moves, click opens the edit popover (see amendment below), right-click deletes. **The calendar collapses each phase by default (REV84):** one band per phase (the +N roster merge intact); left-clicking a phase band selects it — opening the bottom phase editor — and brings that phase's subtask bands into view; deselecting collapses them again. This expansion follows the selection only and is independent of the Gantt's ▸ expand state. **On the calendar, blank space never deselects (v1.0.3, owner revision of obj 8):** the expanded phase persists — a blank click only dismisses an open popover/menu — and the phase collapses when its **parent band** is clicked a second time (the department's first bar, the REV56 positional parent). Re-clicking a selected *subtask* band just reopens its editor. Esc, the breadcrumb and the × still peel the selection as before; the Gantt keeps its empty-canvas deselect. **Phases multi-expand (v1.0.4, second owner revision):** expansion is its own per-phase state (`NPV_CAL_OPEN`), not a shadow of the selection — clicking another phase expands it *without* collapsing the first, any number can be open at once, deselecting collapses nothing, and creating/duplicating a subtask expands its phase on both surfaces. The reset is a **Collapse all** button in the legend bar against the right margin (calendar mode only). The calendar's expansion stays independent of the Gantt's ▸ state. **Calendar detail levels (v1.21.0, owner ask 2026-09-09):** a fully stacked job (nine phases, ten markers) made the calendar unreadable at one titled row per phase per week, so expansion is now a three-step **per-phase level** — **0 (default): a 7px colour strip, no text**; **1: the titled band**; **2: title + subtask bands**. The **legend chips are the controls** in calendar mode: each phase chip is a button that steps its level 0 → 1 → 2 → 0 (hollow swatch at 0, filled at 1, a ▾ caret at 2); the **Milestone** and **Note** chips toggle marker text on and off (off by default — bare diamonds and circles), and markers pack into shared rows unless two fall on the same day. Clicking a strip still selects and jumps its phase to level 2, the selected phase always reads at full size, and Collapse all puts everything back to level 0 with marker text off. The Gantt legend stays plain text. *§9 exception, on the record:* the level-0 strip is a ~9px hit target, below the 24px line — its hit pad cannot grow without stealing clicks from the neighbouring strip, so one click on a strip (which expands it to a full-size band) is the escape; the tooltip still names the phase. Levels reset per project visit like the earlier expand set; nothing is persisted.

**Edit-in-place popover (owner request, 2026-08-27).** The N11 split above is refined, not replaced — right-click still only adds, left-click still selects — and **editing** now happens in **one edit-in-place popover** shared by all four item types (phase, subtask, checkpoint, task) on both the Gantt and the calendar. Right-click keeps its limited add menu and does *not* open the popover; the popover is the left-click / double-click editor.

- **Left-click** an item opens the popover anchored to it (the primary edit path) *and* keeps driving the bottom inspector. The two carry the same fields and the same data and share one commit path, so an edit made in either surface reads back in both — the popover is the timeline's portable copy of the dock (§7.5), now on the saved page too, not only on drafts.
- **Right-click → New subtask/checkpoint/task** stays a plain quick-add through the same limited menu as before (undo toast intact) — a subtask selects into the inspector, a checkpoint/task lands in the agenda. The old inline name field is retired (it was overwritten by the next menu press); name the new item afterward with a left-click (popover) or a double-click. Right-click does **not** open the editor. *(An interim build opened the popover on New-X — "create, then edit"; the owner asked for the plain limited menu back, 2026-08-28.)*
- **Double-click a phase or subtask title or bar** (Gantt gutter, Gantt bar or calendar band) renames it in place, Explorer-style — Enter or blur commits, Esc cancels. This binds the project-page double-click the 2026-08-27 ruling had reserved. Because a bar's first click parks the popover under the pointer, the popover hands on a double-click within half a second of opening (closes itself, opens the rename box on the selected bar) unless the double-click lands in one of its own fields (v1.38.0, tracker #3).
- Opening the add menu closes the popover and vice-versa (the N11 "either surface closes the other" rule, now covering the popover). The popover dismisses on Esc (one layer, ahead of the selection in the unwind order), outside-click, or scroll, and layers above the toolbar so a top-clamped tall popover keeps its own header and close control. It carries **no add buttons** (REV61 below still holds), and a Duplicate beside its Delete (v1.47.0, TODO item 7: repeat work is found where the bar is edited); Pin stays inspector-only to keep it compact.

**REV61 amendment (owner decision, 2026-08-20):** the left-click editors carry **no add buttons** — the +Subtask/+Event/+Task buttons were removed from the phase inspector and the draft popover as duplicates of the context menu. Creation on the chart is context-menu + keyboard (S/E/T); the agenda section's own +Event/+Task buttons remain as the visible-pointer path for dated items. This is a deliberate exception to §6's three-path rule for subtask creation: two paths, not three. "Who" sits on its own line above Start/End/Days on both surfaces and is always a picker fed by the people list — never free text.

**v1.32.0 amendment (tracker #16):** a department's extra work periods ("ranges") follow the same two-path exception — the **+** beside the department under Project Schedule (pointer) and the department row's context menu ("Add another range here"); no keyboard path. A range is a top bar of the department's own row: full department colour, never nested, never clamped to the primary's window, never carried by Link; subtasks keep every rule above.

**Bar resize works from both edges.** Each bar has a grab zone at its start *and* end: minimum 8px hit width (grows to 12px below 60px bar width, at which point the zones are the bar's outer thirds), `ew-resize` cursor, and a visible handle affordance on hover (2px inset rule at each edge in the label color at 40% opacity). Left edge edits the start date, right edge the end date; both snap to workdays, respect Protect dates, and show a live date tooltip while dragging. Undo toast on release, like every mutation.

**Bars are free after birth (owner decision, 2026-08-25).** The scheduler chain exists only at project creation: `generateSchedule` lays phases back-to-back from the deadline, and from then on bars are independent — no stored dependencies, no ripple, no warning when phases overlap or invert. This is deliberate. Half the shop's jobs are multi-site rollouts where design, fabrication and finishing run in tandem for months on rolling chunk handoffs; the overlap amount is unpredictable and differs per job, so a dependency model would be wrong the day after it was drawn. Overlap therefore has **no scheduler setting**: the strict chain is a starting layout that PMs sculpt into tandem by hand (drag, both-edge resize, inspector date fields). Chunk/site pipelines are drawn with the subtask model — parallel subtasks outside the parent window are real data, not errors. Do not add rippling, dependency links, or overlap knobs without a new owner decision.

**Feedback.** Every mutation: optimistic apply + toast with **Undo** (existing pattern — never ship a mutation without it). Sync state stays in the pill. Toasts never sit over bars (v1.26.2, tracker #23): on the project page they sit in the blank strip under the rows, or at the top right of the legend/date band when that strip is too small; on the dashboard at the top right of the date header; elsewhere bottom-right. Each carries a × to dismiss, duplicates collapse into a ×N badge, quick undoable edits collapse into one "N changes · Undo" (Undo reverses the latest), the stack caps at 3 visible with a counter (1 on the band or the header, where it would hang into the rows), and a toast's body lets a drag start on whatever is under it (only its controls take the pointer). **Update toasts (v1.33.0)** use the same strip and the Undo button recipe with their own label: "vX is available · Reload" stays until acted on (× dismisses); "This version has been retired — reloading in N s · Reload now" is the error strip with no ×, and its countdown holds while anyone is on New Project, editing, dragging, in an overlay or menu, on the tour, typing anywhere, or saving (owner rule 2026-10-05: an update never costs work; even a deliberate Reload is refused while a save hasn't landed or a record is mid-edit, and a dirty draft is stashed across the reload); "Updated to vX · What's new" fades like any toast and opens Help ▸ Release notes.

**Menus.** Right-click menus list shortcut keys right-aligned in mono. Escape unwinds exactly one layer (existing behavior — protect it in tests).

**Overlays.** One overlay at a time; dark scrim `rgba(13,19,29,.55)`; title at `--fs-title`; primary action bottom-right (accent), safe action to its left (neutral). Destructive actions are never the rightmost button and always name their object ("Delete project" not "Delete").

**Hover.** Bars: brightness lift + cursor hint; row-edge indicators appear on rows whose bars are off-viewport; controls show their one-sentence effect tooltip after 400ms.

**Motion.** 120–180ms ease-out for hover/menus, 240ms for overlays; `prefers-reduced-motion` already zeroes it — keep that.

---

## 7. The timeline, specifically

- **Bar anatomy:** [status pill][name · code][chips PM/D/L — L is the project lead, v1.30.0; it read F while the role was Lead fabricator] left-aligned, ellipsis in that reverse order (chips drop first, then code, pill and name survive longest). Min renderable width shows pill only; below that, a 4px identity-colored tick. **The label sticks to the visible left edge (v1.36.0, tracker #4):** when a bar starts off-screen to the left, its label (pill included) parks at the left edge of the visible chart, next to the sidebar, and rides with the bar again once the bar's start scrolls into view; it never leaves its own bar — it stops 40px short of the bar's end and the ellipsis trims it from there. The project page's phase bars follow the same rule, parked just right of the name column.
- **Today** is the strongest line on the canvas. Deadline markers are per-project flags (▸ pennant at header + dotted drop-line at 60% opacity), visually distinct from Today and from install red.
- **Weekends/holidays** never disappear at any zoom; they compress.
- **Zoom** (v1.5.0, owner objective 08-31/7 — supersedes the B3 fixed px-per-day steps): three **viewport-fitting** steps — **Week / Month / 3-Month** put 7 / 30 / 91 days across the visible canvas, so "Week" always means one week on screen whatever the window size. px-per-day derives from the live viewport each render. `W`/`M` jump to Week/Month, `+`/`−` step in and out, and the fit persists per user (in `UI_KEY`; old stored step names migrate — Day/2-Day→Month, Week→3-Month). **The date bar zooms as well as pans:** a drag that starts more vertical than horizontal (a 45° split — the axis locks for the drag) slides the fit *continuously* anywhere between Week and a full year (365 days — v1.7.2, owner request; the buttons still stop at 3-Month), anchored on the date under the pointer; drag up to come closer. Below ~8px/day the header's month row alone carries time, per the degradation ladder below. A drag-set fit between steps highlights no button. The axis header follows px-per-day, not the step name: ≥25px/day numbers every day, 18–25 numbers Mondays only, below that week cells label themselves down to ~8px/day, then the month row alone carries time. All densities keep the bar-anatomy rules above. **The project page carries the same steps plus Fit** (whole job across the panel — its historical scale and still the default), Gantt mode only; the choice persists per browser. **Its date strip drives the same gestures as the global header (v1.6.2, owner request):** drag left/right pans, drag up/down zooms continuously across the same Week-to-year range (same 45° axis pick), anchored on the date under the pointer; a drag-set fit is a float that lights no step button, persists per browser, and the Fit button returns to whole-job. **Step zooms scale about Today (v1.6.1, owner review):** the buttons and W/M/+/− hold Today's on-screen position fixed while the scale animates briefly (~180ms; instant under `prefers-reduced-motion`) — never a re-render followed by a scroll-back. When today is off-screen the anchor is the date mid-viewport. The drag gesture keeps its own anchor: the date under the pointer.
- **Go to date** (shipped REV76, B3 navigation half): one small popover — a native date input plus quick picks (Today, +1 mo, +3 mo, Next install) — reached by the `G` key or a click on any month name in the axis header (pointer cursor + underline on hover). *(v1.6.1: the "Go to date…" legend entry retired — the legend is a legend again; §6's rule holds via the pointer + keyboard paths.)* Choosing a date centers it in the viewport, smooth unless `prefers-reduced-motion` (the T6 rule). The **Today button, `T`, the popover's Today pick and the default view all put Monday of the current week at the left edge** (v1.27.0, tracker #2; it replaced centring today) — on first load *and* whenever the app arrives at the timeline via routing (Done, the breadcrumb, Back), rather than the far-left earliest date a fresh render otherwise lands on (owner request, 2026-08-28); the other jumps still centre their date. Days before today wear a light grey wash (`.past-col`, §2.4) so the eye lands on today and the work ahead. The popover rides the toolbar-menu machinery: one open at a time, Escape or outside click closes.
- **Legend:** a popover under Help documents: status treatments, red = install, chip letters, marker shapes. One screen, no scrolling, nothing but the legend (v1.6.1: its Navigate entries retired). **Keyboard shortcuts are a sibling popover** under the same Help menu (route-aware: timeline keys or project-page keys; `?` toggles it) — the two share the toolbar-menu machinery, so opening one mutes the other.

---

## 7.5 The project page — inspector docks to the bottom

The Setup / Project Team / Project Schedule / Agenda inspector (the two middle sections were "Team" and "Departments" until v1.31.1, tracker #22) is **not a sidebar**. It renders as a horizontal panel across the bottom of the window, underneath the project timeline — the title block of a shop drawing, in exactly the drawing-sheet spirit of the toolbar.

- **Layout:** chart takes the full window width and the majority of the height; the inspector panel sits below it as a fixed-height dock (target ~260–300px Comfortable, user-draggable divider, height persisted in localStorage like the old sidebar width was).
- **Inside the panel,** sections run **side by side as columns** — Setup | Project Team | Project Schedule | Agenda — instead of stacked accordions. At full width all four are open at once; below ~1200px, Agenda wraps or the panel becomes horizontally scrollable with sticky section headers. No accordion collapse in the default state: the narrow rail forced that; the dock doesn't have to.
- **Selection still drives content:** nothing selected → project sections; a bar selected → that phase's fields occupy the panel (with a breadcrumb back to the project). Same rule as before, better stage for it.
- **Project Schedule carries inline controls (v1.32.0, tracker #16):** a **+** beside each department adds another work period after its last one, and each extra range has its own date line with its day count and a **×** (24px boxes until v1.62.1, 28px since). Since v1.33.1 the primary's day count sits on its date line too, beside the dates it counts, so every line of a department reads the same way. The dock stays the edit surface; the chart's row menu offers the same add.
- **The meta strip** (client · cost code · installs · days out · phases · agenda count) stays at the top of the page; the panel is for editing, the strip is for glancing. The breadcrumb trail sits on **its own bar above the strip**, separated by a hairline (owner request, REV84) — navigation and glance-numbers never share a bar. The bar's right edge carries an **× exit** (owner decision 2026-08-27, REV85), the fourth exit alongside Esc, Done, and the breadcrumb — same action as Done.
- **Footer = a project action bar** (owner handoff, 2026-08-28). The footer holds actions on the *current project*, grouped and separated by role: **left** carries passive status only — `✓ Changes saved`, muted text that reads as state, not a control; **right** carries the project actions, weakest→strongest — **Delete project** (subdued destructive: transparent, red only on hover, always confirms), **Done** (the primary/accent control — it's the exit from editing and the most frequent action). (Mark complete sat between them until v1.85.0: a job is marked complete in Office, item 143.) New-project drafts show Cancel (neutral) + Create project (primary) in the same right cluster. **Shortcuts left the footer** — keyboard help is application-level, so it lives in Help ▾ → Keyboard shortcuts (route-aware: the project page opens its own `pp-ks` sheet) and the `?` overlay. Governing rule: controls acting on the *application shell* do not sit in the project action bar.
- **Collapse toggle** (owner request, 2026-08-28): a chevron button collapses the form so the chart takes the whole window; the footer bar stays, so nothing is stranded. Because it acts on the interface container, not the project, it is **not a footer button** — it sits in its own fixed bordered area at the dock's bottom-right corner, outside the footer's button row, present in both states (chevron flips down→up). The state is persisted per user in `localStorage` (`shopTimelineDockCollapsed`, alongside the dock height) and restored on the next load, holding across login sessions. Applies to the Gantt and Calendar alike (the dock is shared). Edits still happen in the edit-in-place popover (§6) while collapsed.
- The edit-details modal (§6) and this panel share field components and layout rules — the modal is the timeline's portable version of the same inspector.
- **Restyled to the wireframes (v1.62.1, item 52 step 3).** The panel follows `TwoSeven-Application-Style-Guide.md` §4–§6: a 14px/600 header; column headings 13px/600 in **Title Case as written** — Setup, Project Team, Project Schedule, Milestones & Notes, This Phase, On This Phase (owner, 2026-11-19: no sentence case, no small capitals); 12px field labels; 36px fields and 32px buttons with 6px corners; compact 28px rows for department dates and agenda items; a 2px focus ring offset 2px instead of the faint halo. My Dashboard's dock shares the section markup and got the same look in v1.62.2 (Working On, Time Off, Your Stale Projects), and the dialogs, the edit-details modal among them, in v1.62.3: 17px titles, the same labels, fields and focus ring, 10px corners and no blur behind. The shared `.btn` became the 32px button there too, so the footer's Changelog, Delete project and Mark complete are white secondary buttons (Delete in red text) beside the blue Done. Values in `Style-Guide.md` §7.3–§7.4 and §7.9.

## 7.6 Company Data pages — the master-data pattern (v1.7.0)

People and Clients are **first-class pages** (`#/people`; Clients was `#/clients` until it
became its own app, `clients/`, in v1.58.0, item 86), not management
modals — the 2026-09-01 Master Data UX Refactor handoff
(`docs/Archive/Master-Data-UX-Refactor-Handoff.md`). This is the reusable pattern
for every future company master-data section (departments, project types, holidays…):

- **A place, not a dialog.** Each dataset gets a route on the project-page chrome
  precedent: breadcrumb trail (`All Projects › People`) with the × exit, timeline-only
  toolbar row hidden (`body.cd-route`), Esc walks home. The nav group is **Company
  Data** (was Resources).
- **Index → record → explicit edit.** The page is a searchable master/detail: a
  compact list-table on the left (columns from the real data model), the selected
  record on the right rendered **read-first** — fields as information, not form
  controls. One intentional **Edit** action swaps the pane to the edit state
  (Cancel/Save); **+ Add** opens the same editor blank. No batch-form editing of the
  whole dataset.
- **Record-level actions, consequences named.** Remove lives inside the edit state,
  never as a casual per-row ×, and its confirm counts the record's live relationships
  ("on 6 phases across 4 projects") before asking. A true Active/Archived lifecycle
  waits on a status column (TODO §5).
- **System-of-record cues, restrained.** The trail bar carries `N records ·
  SharePoint` (or `· this browser only` when degraded); the toolbar sync pill stays
  the authority on last-sync time. Relationship context (project counts, assignment
  counts) renders only where derivable from data already in memory — never fabricated.
- **Same visual system.** Existing tokens, compact density, no dashboard cards. The
  pages read as authoritative through structure — location, read-first, explicit
  edit — not visual weight. Persistence is untouched: edits clone the shared list,
  swap one record, and ride the existing save paths.
- **Edit affordances are role-gated (v1.8.0).** For non-admins the pages keep their
  read modes but render no + Add / Edit / Remove; Clients is admin-only outright (since
  v1.58.0 its app shows a non-admin "Clients is for admins." and the way back to Timeline). App-wide, the viewer role follows the same read-first grammar: locked
  fields flatten to information (`body.viewer` + disabled controls), admin-only
  chrome disappears rather than disabling, and every refusal toast says who to ask.
- **The developer's view-as picker (v1.9.0; unified 2026-09-04).** A staff row whose
  admin column reads `dev` is a *developer* — a full admin whose toolbar gains a
  **view-as picker** (`#tb-viewas`) next to the version number (top right, every
  route). It offers three views, remembered per tab (`VIEW_AS`), and lights while
  previewing:
  - **Developer** — your real view: dev-only chrome shown (Help ▸ App settings /
    Bug reports, the developer demo-tour), admin doors open, your own page is My
    Dashboard. This is the only view where `devUI()` answers true.
  - **Admin** — a non-developer admin: dev-only chrome hidden, admin doors still open.
  - **Non-admin** — a non-developer viewer: `isAdmin()` answers false everywhere so
    every real door closes (Protect dates forces on, restored on exit), dev-only chrome
    hidden.
  In either preview you are *someone else*, so your own Summary reads exactly as others
  see it (`dashSelf()` false — User Notes hidden, the personal line visible); identity
  and the DEV badge stay yours. The developer flag is typed straight onto the list by
  the owner; the People editor never assigns it, but People-page saves preserve it.
  (Replaces the separate Viewer / "Not me" toggles — three states, one control, and the
  impossible fourth combo is gone.)
- **My Dashboard dock columns (v1.9.0; re-laid v1.10.0, owner ask):** Working on +
  Time off *stacked in one column* | Milestones | Notes | **User Notes** — a personal
  multi-line scratch pad at the far right, stored on the person's staff row
  (`personalNotes`) and saved on blur through the normal staff sync. Personal by
  spec: the column exists only on your OWN dashboard (viewers included — the one
  self-row exception to the people-edit gate) and never appears on someone else's
  Summary.
- **Granular viewer grants (v1.11.0, owner ask).** The viewer role stays the default,
  but each edit door can be opened app-wide from **Help ▸ App settings** — a
  developer-only page on this same chrome (`#/settings`; non-devs bounce home).
  Switches live on the app-side `ShopTimeline_Config` list (key/value; browser-local
  with an inline warning until the list exists) and are read at sign-in. In code the
  question is always `vcan('project'|'phases'|'subtasks'|'milestones'|'notes')`;
  granted chrome re-appears via `body.vg-*` classes and locked boxes pass their door
  to `viewerLock(box, kind)` — agenda rows grade themselves by row kind. Defaults all
  OFF (owner: non-admins stay mostly gated).
- **Signed-in identity in the chrome (v1.10.0).** The top-right global row reads
  `[Viewer] · version · sync pill · Apps · name DEV|ADMIN` (v1.57.0: the name moved last,
  where the wireframes' account control sits). The chip shows the account's
  REAL access and does not flip while the Viewer preview is on (the lit Viewer button
  already carries that state).
- **The shell (v1.57.0, item 52 step 4; owner's picks 2026-11-18).** The TWOSEVEN INC.
  wordmark is a link to the Systems page; the product's name beside it, "Timeline", is the
  button home to the full timeline from any route (draft pages keep their discard confirm,
  and leaving for the Systems page with unsaved work gets the browser's own warning).
  Apps ▾ lists the four Systems products in the Systems page's order: the one you're in
  ticked, the others as links, the unbuilt ones greyed; a non-admin doesn't see Clients.
  Timeline's own buttons stay in the header row.
- **One tour, chained (v1.10.0, owner ask).** The home tour's last step highlights
  **+ New Project** and asks for a real click — the overlay turns click-through for
  that one target (`#coach.chain`; a capture guard swallows everything else, Enter
  presses the button) — and the project-page tour continues on the draft that opens.
  Viewers skip the chain step (the button is hidden for them). v1.49.0: Next stays
  on that step and presses the button too, so the card's forward corner always moves
  forward (hiding it put Back there: tracker #7's 6↔7 loop). The footer is
  Skip tour · Don't show again on the left, Back · Next on the right.
- **"Listening to" (v1.12.0, experimental — `exp.listening`).** A personal line in
  the dock header, SUMMARY view only: right-justified muted text
  `listening to|reading|thinking about: Title`, title hyperlinked when a link is set.
  Edited on your own dashboard through a thought-cloud icon on the User Notes
  header bar, right-justified (v1.14.0) — a field-sized popover anchored to that
  section that commits once, on close, through the self-row staff save. Empty title
  or Show off = hidden; the whole feature sits behind the App-settings switch.
- **Previewing as someone else (v1.14.0 "Not me"; folded into the view-as picker
  2026-09-04).** The picker's **Admin** and **Non-admin** views both render the
  developer's own Summary the way everyone else sees it (`dashSelf()` false — User
  Notes hidden, the personal line visible). The reading flips, not identity or the DEV
  badge. See the view-as picker above.
- **People departments are coarser than phase departments (v1.14.0).** The People
  page speaks a canonical people list (`pdCanon`): DFAB folds the machine-level
  Digital Fab depts, Finishing folds Pre-Finishing + Painting. Phase departments,
  the dept lens and stored task rows keep their machine-level ids; legacy people
  ids read as their canon and heal on save.
- **People index at-a-glance (v1.14.0):** Name · Title · Phone · Email · Perms ·
  Status columns under a micro-caps header row; permission chips (DEV / ADMIN / FB)
  use the token type ramp; checkbox sets render as stacked auto-fill grids, never a
  free wrap.

## 8. Print & Meeting Sheet

Print inherits the same tokens (the Quiet canvas is already print-friendly; vivid tints never print). Meeting Sheet stays the reference artifact: mono numerals, hairline rules, generous Notes column. Any new report copies its header block verbatim — since v1.40.0 that block is two lines over a 2px ink rule: `TWOSEVEN INC.` and the title with the date range on the right, then version · printed date · count · the filters in use (a project's page: cost code · client · PM · due date). Paper is designed, not screenshotted: the app lays out its own page boxes at the paper's size (Letter or Tabloid, picked once in the Print menu), so a project is never split from its phases, a calendar month never from its weeks, and every page carries the header, a legend and "Page X of Y". Colour on paper is a light tint with a solid edge in the full colour and ink text; status is a pattern or an outlined chip, never a fill, so the page reads in greyscale. Nothing informational below 11px. The export is the browser's Save as PDF.

---

## 9. Accessibility checklist (per PR that touches UI)

- [ ] Text on fills passes 4.5:1 (run the palette test)
- [ ] New action reachable by pointer, context menu, and keyboard
- [ ] Focus visible on every interactive element (`:focus-visible` token outline)
- [ ] Status readable with hue removed (pattern/pill carries it)
- [ ] Informational text ≥ 11px
- [ ] Hit targets ≥ 24px
- [ ] Toasts don't cover controls; errors offer an action

---

## 10. Implementation notes for a single-file app

- All tokens live in the existing `:root` block — extend it; components reference tokens only. A reviewer can `grep '#[0-9A-Fa-f]\{6\}'` new diffs for stray hex.
- JS constants that mirror CSS (`NPV_ROWH` etc.) already have a drift test — add `--row-h` and any new mirrored values to it.
- Ship the system as **CSS-first PRs** (tokens + one surface at a time), each with before/after screenshots on `/preview/`, each with a `docs/Milestones/` record. No big-bang restyle commit.
- Nothing in this doc requires SharePoint schema, auth, or dependency changes.
