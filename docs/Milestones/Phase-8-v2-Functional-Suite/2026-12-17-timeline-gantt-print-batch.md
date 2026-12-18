# Timeline: project Gantt and print changes from the tracker — v1.55.9 (hotfix)

**Date:** 2026-12-17 · **Version:** v1.55.9, a hotfix built on `main` · **Items:** 147 to 152 ·
**Tracker:** #43, #45, #46, #47, #48, #49, #50 · **PR:** [#295](https://github.com/221twoseven/Project-Scheduler/pull/295) to `main`; on `development` as v1.89.0

## Why

The owner and a shop user filed seven tickets between 2026-12-07 and 2026-12-17 about the
project Gantt and printing (#43 and #48 ask for the same thing). Each was specced on
2026-12-17 and approved the same day. The owner asked for them as one hotfix to `main`, so the
shop gets them now rather than with v2.0.0. #45 was revised first: the highlight shows only
while the mouse is held.

## What changed

| Ticket | Before | Now |
|---|---|---|
| #48, #43 (item 147) | Scrolling down a project's Gantt took the dates up and out of view | The date bar stays on top while the rows scroll under it. The global timeline's header already stayed put |
| #45 (item 148) | Dragging across empty chart space did nothing | Hold and drag to shade a run of days in blue, labelled with its dates and day count. It goes on release and changes nothing. A plain click still deselects |
| #49 (item 151) | A project's page showed no time off | A read-only Time off row above Milestones shows the crew's, PM's and Technical Designer's time off, one striped bar per stretch. Overlapping stretches take a second line. Only admins see a note |
| #50 (item 152) | Protect dates sat on the timeline's own toolbar row, hidden on a project page | The chart toolbar has the same switch. It's one setting: flip either, both follow |
| #46 (item 149) | Prints started at whatever was on screen, or at the job's start | The timeline print's From starts at today. A project's Gantt and Calendar prints leave out the past; a phase already under way starts at the page edge with its label. A finished job prints whole |
| #47 (item 150) | Paper had a dotted line at each week and nothing per day | A light grey strip on every other day runs down the page |

## Evidence

Made-up job "Lobby Feature Wall", rendered headless from the stubbed page.

| Before (v1.55.8) | After (v1.55.9) |
|---|---|
| ![before, top](screenshots/before-timeline-project-top.png) | ![after, top](screenshots/after-timeline-project-top.png) |
| ![before, scrolled](screenshots/before-timeline-gantt-scroll.png) | ![after, scrolled](screenshots/after-timeline-gantt-scroll.png) |
| ![before, highlight](screenshots/before-timeline-gantt-highlight.png) | ![after, highlight](screenshots/after-timeline-gantt-highlight.png) |
| ![before, print](screenshots/before-timeline-project-print.png) | ![after, print](screenshots/after-timeline-project-print.png) |

1. **Top of the page:** the Time off row (Ines, Leo, Kim) and the Protect dates switch, at the
   right end of the toolbar.
2. **Scrolled down:** before, the dates are gone; after, they stay.
3. **Highlight:** the mouse is held over a week; before, nothing shows.
4. **Print:** before, the page starts Nov 30 with finished phases. After, it starts today
   (Dec 17), with the Time off row and the day strips.

Tests: `tests/test-v1559.js` asserts each requirement on the draft page and a saved project.
`test-v1500`'s milestone-row positions now follow the Time off rows.

## Limits left in place

- The Time off row always shows on screen ("No time off" when nobody is out), but paper drops it
  when nobody is out, as paper already drops empty marker rows.
- On a saved project the print still reads the due date from the page's form when no on-site
  phase is scheduled (behaviour from before this change). That due date decides whether a job
  counts as "finished" for printing.
- The highlight is on the Gantt only, not the Calendar.
- Follow-up from #50 (item 153): replace Protect dates and the Done button with Save and Exit.
  It needs a design pass first.
- Ported to `development` as v1.89.0 (2026-12-18), with the same tests, so v2.0.0 keeps them.
