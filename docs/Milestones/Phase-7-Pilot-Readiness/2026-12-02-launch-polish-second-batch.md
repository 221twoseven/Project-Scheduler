# Launch polish, second batch — v1.65.5

**Date:** 2026-12-02 · **Version:** v1.65.5 · **Items:** 111, 112 (and 108–110 from the first batch, see its record) · **PR:** #258

## What changed

- **Back and Reload keep what you had open (item 111).** The person or client you open is now
  part of the page address:
  - `people/#/person/<id>`
  - `office/#/client/<id>`, with `/past/<id>` added when a past project is open

  Reloading, coming back from Timeline or opening a copied link reopens that record. A client is
  addressed by its list ID, so the link survives a rename. Picking records replaces the address
  rather than adding to it, so Back still leaves the page in one step. A sign-in reply's address
  is never touched.
- **Sortable People columns (item 112).** Every column heading except Perms is a button:
  - one click sorts A to Z;
  - a second click sorts Z to A;
  - an arrow (▲ ▼) shows the direction;
  - blanks always sort last;
  - Title sorts by the title as shown, without its HR code.

  Screen readers hear "Sort by Title, sorted Z to A".

## Screenshot

![People sorted by Title, Z to A](screenshots/after-people-sort.png)

Fictional seed data, stubbed sign-in.

## Limits

- The sort and the search and filters reset on reload. Only the open record is kept.
- Timeline doesn't link to a person's People record yet. Its old `#/people` link still opens the
  People list.
