# Office: print lines and a catalog in the estimator — v1.83.0

**Date:** 2026-12-08 · **Version:** v1.83.0 · **Build:** 16 (added by the owner, 2026-12-08) · **Item:** 136 (finished) · **PR:** #279

## Why

The estimating tool prices 2D and 3D print and picks materials from a catalog. Office had
the print arithmetic since v1.75.0 but no way to enter a print line, and a material's price
was always typed. The owner asked for "print and catalog next" (2026-12-04).

## Read this first

**These lines show the function; they are not how the shop prices yet.** The owner,
2026-12-08: "print lines and cost categories are not accurate for how we price things. this
will need to be audited after the demo is approved to move forward with azure". That check
is item 140. Every rate and catalog price here is made up, and it is on the Sample client
only.

## What changed

On an estimate of the **Sample client**:

- **An item's Lines** gain **2D Print** (material, overlaminate, square feet, die cut, rush)
  and **3D Print** (material, cubic inches, quantity, rush). A line with no material picked
  reads "Missing a price".
- **Materials & Services** gains **Add from catalog**: it adds a line with the catalog
  entry's name and price, which can then be changed on the line.
- **Estimate Settings** gains the eleven print rates (machine, laminator, labor and die
  cutter rates, die cut time, waste and setup, the rush fee, the order minimums, 3D scrap).
  An estimate saved before this shows the sample rates.

The catalog is built into Office's page (owner: "Built into Office"), so there is no list
to create. A pick is copied onto the line, so changing the catalog later never moves an
estimate already written.

## Evidence

Made-up figures on a made-up client, stubbed sign-in.

| An item's print lines | The print rates |
|---|---|
| ![](screenshots/after-print-lines.png) | ![](screenshots/after-print-rates.png) |

## How it was checked

`tests/test-v1830.js`: the rates and their labels; a 2D line through material,
overlaminate, die cut and rush, to the cent; a 3D line and the order minimum; a changed
rate; Add from catalog; a kept revision with nothing to pick or add; another client's
estimate still locked.

## Known limits

- **Not the shop's pricing yet** (above; item 140).
- **Sample client only**, with a made-up catalog nobody can add to from the page.
- Print lines count in the estimate's totals and its Invoice report. They are not on the
  Bill of Materials or Material Cost Per Item.
- Not checked against the estimating tool's own 50 tests: that needs its source code.
- From the tool and still not in Office: views by trade and profit/loss, comparing two
  revisions, Undo and Redo of each typed figure, templates.
