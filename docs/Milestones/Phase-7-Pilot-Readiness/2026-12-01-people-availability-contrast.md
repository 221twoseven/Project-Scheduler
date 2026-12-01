# People's availability colours easier to read — v1.65.4

**Date:** 2026-12-01 · **Version:** v1.65.4 · **Item:** 107 · **PR:** #257

## What changed

The first piece of the launch polish. In People, "Available" (teal) and "Away until …" (amber)
were about 3:1 and 3.6:1 against the page, under the style guide's 4.5:1 for text. They are
now darker shades of the same colours:

| Text | Before | After | Worst case (selected row) |
|---|---|---|---|
| Available | `#1AA59C` | `#11756F` | 4.95:1 |
| Away until … | `#B7791F` | `#8F5E08` | 4.98:1 |
| Not available | grey, unchanged | — | 4.89:1 |

The driver ✓ in the list takes the same teal. The amber is the one the sidebar's "soon" chip already uses. `design/Style-Guide.md` records both.

## Screenshots

| Before | After |
|---|---|
| ![before](screenshots/before-people-availability-contrast.png) | ![after](screenshots/after-people-availability-contrast.png) |

Fictional seed data, stubbed sign-in.

## Limits

- Timeline's teal ✓ on the auto-schedule hint keeps `#1AA59C`; it isn't part of the launch list.
