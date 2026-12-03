# Office: client details and contacts, and the lists spec — v1.69.0

**Date:** 2026-12-03 · **Version:** v1.69.0 · **Build:** 2 of 12 · **Items:** 105, 127 · **PR:** #264

**Wireframe pages built:** Office's Clients page
(`design/wireframes/TwoSeven-Office-Wireframe.html`), with the status, account owner and
note of the earlier Clients wireframe.

## Why

A client was a name and a cost-code alias. A lead, an estimate and a job each need to say
who the client's contact is and who here looks after the client. And every later build
needs somewhere to save: this build delivers the one spec for all of it.

## What the owner applies first

**Nothing new shows on preview until Part A of the spec exists in SharePoint:**
[`specs/2026-12-03-systems-temporary-lists.md`](specs/2026-12-03-systems-temporary-lists.md).
Part A is five columns on `ShopTimeline_Clients` (`status`, `sector`, `accountOwner`,
`accountOwnerId`, `note`) and one new list, `SystemsTemp_Contacts`. Each field appears the
moment its column exists; until then Office looks and saves as before.

The spec's other four parts (leads and estimates; cost codes and opening; closeout,
documents and activity; People) can wait for their builds or be done in one sitting. No
list or column in it holds a dollar figure.

## What works once Part A exists

- **A client's details:** sector, status (Active, Prospect, Inactive), account owner (picked
  from People) and a relationship note, beside the alias. The sector sits under the
  client's name.
- **Contacts:** a list on the client's record with name, role, email and phone. One contact
  per client is Primary; making another one primary takes it from the first. The client's
  details name the primary contact. Add, edit and remove each offer Undo.
- **Status in the list:** filter the clients by status; a prospect or an inactive client is
  marked.
- **Archive instead of remove:** an active client's editor offers "Archive client", which
  makes it inactive and deletes nothing. Only an inactive client can be removed, for one
  added by mistake.
- **Timeline's client picker** no longer offers an inactive client. A project that already
  carries one keeps it.

Working now, with or without Part A: **a project on a client's record opens the project's
record in Office**, which has "Open in Timeline". Before, it opened Timeline directly.

## What is drawn locked

Nothing in this build. A client has no dollar figures of its own.

## What isn't built, and why

- **Tabs on a client** (Overview, Contacts, Projects, Financials, Activity) from the older
  Clients wireframe. The Office wireframe, the newer target, shows a client as one page; the
  money and the activity belong to the project's record.
- **"The client's contact for this job"** on a lead, an estimate or a past project. It
  arrives with leads (build 3), now that contacts exist.
- **Removing a client for good** leaves its contacts' rows on the temporary list. Undo
  re-links them; without Undo they are orphans in a list that is deleted at the move to the
  Systems database.

## Which of v2's tests this moves

Office's test starts with a lead entered once, naming a client and its contact. Both now
exist to be picked.

## Screenshots

Fictional names and jobs, stubbed sign-in, with Part A's columns and list present.

| Before | After |
|---|---|
| ![](screenshots/before-office-client-record.png) | ![](screenshots/after-office-client-record.png) |

The client editor and the contact form:

| | |
|---|---|
| ![](screenshots/after-office-client-editor.png) | ![](screenshots/after-office-contact-editor.png) |

## Checked

- `tests/test-v1690.js`: before the spec is applied nothing new shows or is written; the
  details, the editor and what a save sends; the status filter; Archive and its Undo; the
  contacts list, form, Undo and the one-primary rule; Timeline's picker; no money field.
- Three older assertions (`test-v1580`, `test-v1590`) now expect a client's projects to open
  the record in Office.
- Accessibility (`design/Design-Language.md` §9): every new field has a visible label; the
  status filter is labelled; contact names are buttons and emails are links; the Primary
  mark is text, not colour alone.

## Known limits

- The account owner is stored as a name and the person's ID. If that person is later
  removed from People, the stored name still shows.
- Anyone who can open the SharePoint site can read the contacts list, as with every list
  today. That is why no private detail belongs in it.
