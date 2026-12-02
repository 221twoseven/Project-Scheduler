# The Systems page signs in — v1.67.0

**Date:** 2026-12-02 · **Version:** v1.67.0 · **Items:** 124, 118 · **PR:** #260

## Why

The Systems page started as a page of links only: item 49 left sign-in out to keep its first
version small. The owner, 2026-12-02: "why doesn't the portal require a login? that seems
baseline", then "add sign in". It also settles item 118: without a sign-in, the page couldn't
know who is an admin, so it couldn't lock Office's tile.

## What changed

- **Sign-in (item 124).** The page signs in with the products' shared sign-in
  (`common/common.js`), which returns to the page's own address. Until you're signed in it
  shows "Signing in…" and no tiles. If the browser blocks the sign-in window, a **Sign in**
  button opens it. Once you're in, the tiles show and the header names you.
- **The locked Office tile (item 118).** The page reads the staff list's admin column, with
  Office's own rule. Someone who isn't an admin sees Office's tile with ↗ and "Request access
  · admins only", and it opens the Report a Bug or Request a Feature form. It's only the
  look: Office still turns them away itself.
- **Sign-in addresses.** The owner added the `/Systems/preview/` redirect URI the same day.
  `/Systems/` and `/Systems/preview/` now stay after the rename (items 88 and 91), and
  `docs/SETUP.md` says so.
- An old `#/…` link still goes on to Timeline without signing in on the Systems page first.

## Screenshots

Fictional names, stubbed sign-in.

| Before | Signed out, popup blocked |
|---|---|
| ![Before](screenshots/before-systems-sign-in.png) | ![Signed out](screenshots/after-systems-sign-in-signedout.png) |
| **An admin** | **Not an admin** |
| ![Admin](screenshots/after-systems-sign-in-admin.png) | ![Locked](screenshots/after-systems-sign-in-locked.png) |

## Limits

- If the staff list can't be read, the copy Timeline keeps in that browser decides, as in
  Office. With neither, the tile shows unlocked, and Office still turns a non-admin away.
- The wireframe's avatar, Apps menu, "Recently opened" and signed-in footer are not built.
  Each would be an item of its own.
- The first screenshot pass caught two bugs the tests missed: the tiles' own layout rule beat
  the `hidden` attribute, and the Sign in button had no style. Both are fixed, and a test
  now checks the first.
