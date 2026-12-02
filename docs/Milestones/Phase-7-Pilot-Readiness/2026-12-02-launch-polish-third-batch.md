# Launch polish, third batch — v1.66.0

**Date:** 2026-12-02 · **Version:** v1.66.0 · **Items:** 113 to 117 · **PR:** #259

This finishes the launch polish Claude can build (items 107 to 117). What's left before
the launch waits on the owner:
- the Office tile for people who aren't admins (item 118);
- two decisions (items 26 and 105).

## What changed

- **A person's projects, listed (item 113).** Under "On the schedule", a person's record lists
  the unfinished projects they have phases on, A–Z. Each shows its code and links to the project
  in Timeline. It lists projects only, no phases, as the owner asked. Finished projects stay out.
- **Undo in Office (item 114).** Saving or removing a client or a past project shows a toast
  with Undo:
  - A changed client goes back to its old name and alias.
  - A new one comes off the list.
  - A removed client comes back as a new list row. Its past projects are pointed at that row,
    and Timeline's projects still find it by name.
  - If the removal never reached SharePoint, Undo puts the same row back, with no copy made.
  - Each Undo waits for the save it reverses to reach SharePoint, so a new row has its ID first.
- **People and Office on a phone (item 115).** The shared header fits a phone: no version, a
  smaller wordmark, and a short sync pill whose title holds the full text.
  - Office: the client list first, then the record with **Back to clients**. Back keeps the
    selection and the search.
  - People: the list keeps Name, Title and Status. Tapping a person brings their record into view.
  - Checked at 375px in the browser's phone emulation: nothing scrolls sideways on either page.
- **Get help or request access (item 117).** A link under the Systems page's tiles opens
  Timeline's Report a Bug or Request a Feature form (`timeline/#/issues`), as the owner chose.
- **Tile sentences (item 116).** Each Systems page tile says in a sentence what its product is
  for, with the wording the owner approved:
  - Timeline: "Plan schedules, assignments and production."
  - Office: "Find clients, their cost codes and their full project history."
  - People: "Find colleagues, roles and availability."

  Timeline and People use the wireframe's sentences. Office's describes what it does today,
  because the wireframe's lines name setup, closeout and contacts, which aren't built yet.

## Screenshot

![A person's current projects](screenshots/after-people-projects.png)

The Systems page tiles, before and after item 116:

![Before](screenshots/before-systems-tile-sentences.png)
![After](screenshots/after-systems-tile-sentences.png)

Fictional seed data, stubbed sign-in. Headless Chrome won't lay a page out below about 500px, so
the phone layouts were checked in the app's browser at 375px rather than saved as files.

## Limits

- A removed client's Undo makes a new list row, so a Timeline project that stored the old row's
  ID matches by name instead. That holds while the name is unique, which Office enforces.
- An Undo reverses the last save only. A newer save's toast replaces the older one, rather than
  folding into Timeline's "2 changes".
