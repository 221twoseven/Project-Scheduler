# Launch polish, first batch — v1.65.4

**Date:** 2026-12-02 · **Versions:** v1.65.4 (item 107, PR #257); v1.65.5 (items 108–110, PR #258) · **Items:** 107, 108, 109, 110

*Built as one batch for #257, but #257 was merged before the second commit (items 108–110) was pushed, so those three reached `development` with #258 and ship in v1.65.5.*

The first four pieces of the polish before the Systems launch, in one PR. The owner asked on
2026-12-02 for small items to be bundled rather than given a PR each, because each PR costs a
full CI run.

## What changed

- **Availability colours easy to read (item 107).** In People, "Available" and "Away until …"
  were about 3:1 and 3.6:1 against the page, under the style guide's 4.5:1 for text. They are
  now darker shades of the same colours:

  | Text | Before | After | Worst case (selected row) |
  |---|---|---|---|
  | Available, driver ✓ | `#1AA59C` | `#11756F` | 4.95:1 |
  | Away until … | `#B7791F` | `#8F5E08` | 4.98:1 |
  | Not available | grey, unchanged | — | 4.89:1 |

  The amber is the one the sidebar's "soon" chip already uses. `design/Style-Guide.md` records both.
- **"No matches" says what you searched for (item 108).**
  - People: No one matches “Casey”. A filter alone reads "No one matches these filters.", and both
    together read "No one matches “Casey” with these filters."
  - Office: No clients match “Casey”.
  - Each has a **Clear** button. It empties the search (in People, the filters too), brings the
    whole list back and returns you to the search box.
- **The people count follows the search and filters (item 109).** "2 of 14 people · SharePoint"
  while anything is hidden. Without a search or filter it still reads "14 people · SharePoint".
- **"Loading…" while the page opens (item 110).** People and Office used to stay blank until
  the lists arrived.

## Screenshots

| Before | After |
|---|---|
| ![before](screenshots/before-people-availability-contrast.png) | ![after](screenshots/after-people-availability-contrast.png) |
| ![before](screenshots/before-people-no-matches.png) | ![after](screenshots/after-people-no-matches.png) |

Fictional seed data, stubbed sign-in.

## Limits

- Timeline's teal ✓ on the auto-schedule hint keeps `#1AA59C`. It isn't part of the launch list.
