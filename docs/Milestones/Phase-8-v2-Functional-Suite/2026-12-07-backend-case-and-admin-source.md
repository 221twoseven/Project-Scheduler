# The backend's case for management; one source for who is an admin — v1.81.0

**Date:** 2026-12-07 · **Version:** v1.81.0 · **Build:** 12 of 12 · **Items:** 132 (written; two blanks left), 130 (finished) · **PR:** #276

## Why

v2 is meant to present as finished and waiting only on management's sign-off of the backend
(owner, 2026-12-03). That needs one short document management can read. And the last part
of "each fact in one place" was who decides that someone is an admin.

## What changed

**The document:** [`docs/Backend-Case-for-Management.md`](../../Backend-Case-for-Management.md).

- What is asked: a small monthly cost, three named people, and what counts as private.
- Why some fields are locked, in plain terms.
- Every locked field in Office and People, listed from the apps as built.
- The cost, as an estimate from published prices, and how the test replaces it.
- Who runs it, the rules it is built under, what moves from the temporary lists and how,
  what happens after a yes, and what could go wrong.

**Who is an admin** (owner, 2026-12-07: "No, nobody is"): when the staff list can't be
read, Office and the Systems page treat nobody as an admin until it answers. Office says
"Couldn't check who is an admin." A roster a browser once saved no longer decides.

## How it was checked

- The locked-field tables were read off `lockedField()` and `lockedNote()` in
  `office/index.html` and `people/index.html`.
- `tests/test-v1670.js` and `tests/test-v1580.js`: with the staff list down, the Office
  tile is locked even when a roster saved in the browser says "admin", there is no Company
  Settings link, and Office shows the "couldn't check" note with no client list.

## Known limits

- **The cost is an estimate.** The measured figure waits on the Azure test's report
  (item 51), which waits on the Azure setup.
- **Three names are blank:** the billing owner, the second administrator, the alert
  recipient.
- A past project's team stays typed text (item 130's one limit).
