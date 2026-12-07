# Systems: the page's wording, Recently opened, and Company Settings — v1.80.0

**Date:** 2026-12-07 · **Version:** v1.80.0 · **Build:** 11 of 12 · **Items:** 131, 138, and the first part of 130 · **PR:** #275

## Why

The Systems page still described Office as a client list, and lacked two parts of its
wireframe. The company's address, website and phone had been added as settings for an
estimate's reports, but they belong to the whole suite and had no page of their own (owner,
2026-12-07: "We need app settings permission gated somewhere app agnostic").

## What the owner applied

Three rows in `ShopTimeline_Config`: `company.address`, `company.website`,
`company.phone` (2026-12-07). From this build they are edited on the Company Settings page.

## What changed

**The Systems page**

- Office's tile: "Leads, estimates, job setup and closeout, with every client's contacts and
  project history." People's: "Find colleagues, their roles, availability and who reports to
  whom."
- **Recently opened:** the last four records you opened, in any product. It is kept in your
  own browser, so it is yours alone and nothing about it is stored on the site.
- **The footer:** "Signed in with your company account", the help link, and for admins a
  link to Company Settings.

**Company Settings** (admins, from the footer)

- **Company:** Address, Website and Phone number, each its own field.
- **Updates:** "Ask everyone to reload", moved here from Timeline's developer App Settings.
  It still refuses on the preview.

**Each fact in one place** (item 130, in part): Timeline no longer copies a roster saved in
a browser up to an empty staff list. The staff list is People's.

## Evidence

Fictional data, stubbed sign-in.

| The Systems page | Company Settings |
|---|---|
| ![](screenshots/after-systems-page-recent.png) | ![](screenshots/after-systems-company-settings.png) |

## How it was checked

`tests/test-v1800.js`: the wording and footer; the recent list's order, links and limit of
four, and that the live page and the preview keep apart; that People, Office and Timeline
each note the record they show; the settings page for an admin and for someone who isn't,
and each request Save sends; the reload button on the live page, on the preview and when
declined; and that Timeline pushes nothing to an empty staff list.

## Known limits

- **The admin gate is the page's, not the data's.** Anyone who can open the SharePoint site
  can read the settings list, so nothing private goes in it.
- Recently opened is per browser: a different computer has its own list.
- The DNS and domain settings are not here. They are set at the registrar and in GitHub
  Pages, not by the app.
- Still open in item 130: whether a roster saved in the browser may decide who is an admin
  when the staff list can't be read; and a past project's team, which stays typed text.
