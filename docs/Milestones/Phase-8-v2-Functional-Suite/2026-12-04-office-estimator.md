# Office: the estimator, on the sample client — v1.75.0

**Date:** 2026-12-04 · **Version:** v1.75.0 · **Build:** the thirteenth (added by the owner, 2026-12-04) · **Items:** 134, 135 (the estimate's part) · **PR:** #270

## Why

An estimate in Office was a record with no figures: a number, a revision, a state. The
company prices its jobs in a separate estimating tool, built from the Project Director's
own documents. The owner's rule: "we should duplicate all math: variables, operators, and
mechanics from that estimator", and "all variables are editable by the user (e.g. markup
can be changed per estimate). this feature should remain."

Real dollar figures still can't be kept in a SharePoint list. So the estimator works on one
kind of client only: a **sample** client, with made-up figures, to show the function.

## What the owner applies

Part F of [the lists spec](specs/2026-12-03-systems-temporary-lists.md):

1. Add one column to `SystemsTemp_Estimates`: `figures`, Multiple lines of text, plain text.
2. In Office, give one client the status **Sample**.

Until the column exists, a sample client's Estimate tab says the figures aren't set up.

## What changed

**A sample client's Estimate tab**

- **Estimate Settings**, all of them this estimate's own: global markup, global discount,
  the rounding step, and six markups (labor, materials, outsourced services, install,
  install services, print).
- **Locations:** each with a name, a tax rate and a tax-exempt tick; each shows its
  invoiced amount, tax and total.
- **Items:** a name, a type (Common, Custom, Group Design Fee, Group % Fee, Project Design
  Fee, Project % Fee), a taxable tick and a quantity per location. A fee item takes a
  percentage instead.
- **An item's lines** (the Lines button): Labor, Materials & Services, Install & Shipping.
  Each line has its quantity, its method (per item or flat rate), its rate and, if you
  type one, its own markup.
- **Three totals:** Total cost, Invoiced (before tax), Total to client. They and every
  line's figures work out as you type; the field you are typing in is never redrawn.
- A new item starts with nine labor lines at made-up sample rates. Change any of them.
- A revision that was sent, approved or superseded shows its figures and can't be changed.
  **Create revision** starts the new one from those figures.
- The Projects register's Value column shows a sample lead's price.

**The arithmetic** is the estimating tool's, rule for rule: a line is costed, marked up,
then rounded up on its own; the global markup and discount apply before the rounding; an
item's price is shared across its locations by quantity; with a design fee on the estimate,
Design labor is billed through the fee; percentage fees are worked out from the items, not
from each other; tax is per location, on taxable items, and not rounded. The print formulas
(2D and 3D) are in the pricing and tested; their entry fields come next (item 136).

**Clients**

- A new status, **Sample**, with a line under the field saying what it is for.
- A cost-code alias can be four letters (owner, 2026-12-04: the cost code workbook is
  canon, and a four-character alias is part of the convention).

**Every other client:** unchanged. The price and cost are locked fields and nothing is saved.

## Evidence

Fictional data, stubbed sign-in.

| Before | After |
|---|---|
| ![](screenshots/before-office-estimator.png) | ![](screenshots/after-office-estimator.png) |

The register: ![](screenshots/after-office-estimator-register.png)

## How it was checked

`tests/test-v1750.js`: each pricing rule against a case worked by hand (made-up numbers),
then the tab itself: typing a figure, changing each kind of variable, a second location, a
fee, Remove and Undo, the saved document, another client staying locked, the missing
column, a sent revision, a new revision.

The pricing was read from the tool's own page script (the owner signed in; the script holds
the whole pricing function). None of the tool's rates, clients or estimates is in this
repository.

## Known limits

- **Not yet checked against the tool's own 50 tests**: they are in its source code, which
  the owner is asking its developer for.
- Print lines' entry fields and the materials catalog: item 136. Until then a material's
  cost is typed on its line.
- Not from the tool yet: the views by trade, labor review, materials review and
  profit/loss; comparing revisions; the client's PDF; Undo and Redo of each typed figure.
  Removing a location, item or line does have Undo.
- The whole estimate is saved on each change; two people typing in the same revision at
  once would overwrite each other. The Systems database saves a line at a time.
- Office does not stop a second client being marked Sample.
- The budget and invoice amounts on a sample project are still locked (item 135).
