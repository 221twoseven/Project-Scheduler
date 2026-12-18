# Shop Timeline — release notes

The single source for **Help ▸ Release notes** in the app. Plain language, shop-facing,
newest first. `npm run notes` generates the in-app list from this file (never edit the
`RELEASE_NOTES` block in `index.html` by hand); CI fails if a version ships without an
entry here.

Format: `## <label> — <date>` then one `- ` line per change. Keep lines concrete — say
what changed *for the team*, not how. Developer-only tooling doesn't need a line.
Collect lines for the next version under `## Unreleased` and rename it when you ship.

## v1.89.0 — Dec 18, 2026
- A project's Gantt: the dates across the top now stay in place while you scroll down through the phases.
- A project's Gantt: hold the mouse down on empty space and drag to shade a stretch of days in blue, with how many days it covers. It's only a guide: it changes nothing and disappears when you let go.
- A project's Gantt: a Time off row above Milestones shows when anyone on the job is out (the crew, the PM and the Technical Designer), one striped bar per person. It's read only; time off is still entered in My Dashboard or People.
- A project's page now has its own Protect dates switch on the chart's toolbar. It's the same setting as the switch on the timeline, so turning either one on or off changes both.
- Printing starts at today: the timeline print's From date starts at today, and a project's Gantt and Calendar prints leave out the past. A job that's already finished still prints whole.
- Printed Gantts shade every other day in light grey, so you can follow a day down the page.

## v1.88.0 — Dec 11, 2026
- Departments view: drag a project's bar from one person's row to another's in the same department, and that person's part of the job moves to the new person from today: their place in the PM, Technical Designer or Project lead role, and every phase and subtask they're on. One Undo puts it all back.
- Departments view: drag a project bar's left or right end to move that person's first or last phase on the job, or drag its middle to shift all of them. Pinned phases and Protect dates still hold.
- Changing a project's PM, Technical Designer or Project lead now also moves the phases and subtasks the old holder shares with someone else, so the job no longer stays on the old person's row.
- The Project Schedule's "Hand over from today" note now also lists PM and Technical Design subtasks still held by someone who no longer has the role.

## v1.87.0 — Dec 11, 2026
- Office: a record's tabs are now the job's steps, in order on one line (Lead, Estimate, Open project, Schedule, Closeout), with a tick on each step done and a dot on the current one. They replace the stage bar under the record's name.
- Office: a new Lead tab holds the lead's own details (contact, location, scope, who follows up, outcome); the Overview keeps the summary.
- Office: the client's approval is now recorded at the top of the Open project tab, its first step, instead of on the Estimate tab.
- Office: a lead whose estimate the client approved is now labelled Approved; the Projects page's filter still calls the stage Ready to open.
- Office: the Schedule tab shows the job's phases from Timeline on a month calendar. It is read-only; phases are still changed in Timeline.
- Office: the tour's second step says the tabs are the lead's steps, and the Schedule step says the job's Outlook events will show there later.

## v1.86.0 — Dec 11, 2026
- Office: the tour now moves on by itself once you've done a step, after a moment showing Done; it waits while you're still typing in a field. It used to stop at Done until you found Next.
- Office: a new lead's Overview has a Create estimate button; it makes the estimate and opens the Estimate tab.
- Office: on a client other than the Sample client, the Estimate tab now says the estimator works on the Sample client's jobs until the Systems database.
- Office: a client's record lists its open leads, so a lead moved to another client shows on that client's record.
- Office: a report now opens as a preview over the page, not a full page; the browser's Back button or Close shuts it and leaves you where you were.
- Office: every record shows where the job is under its name: Lead, Estimate, Approved, Open project, Active, Closing out, Closed. A lead stays a lead, with no cost code and nothing in Timeline, until it is opened as a project.
- Office: the record's "Project open" tab is now "Open project"; old links still open it.
- Office: the tour's second step now explains that the lead stays a lead until you open it as a project.

## v1.85.1 — Dec 9, 2026
- Office: in the tour, a report with nothing on it for your job now previews a made-up sample, and says so; it was a blank box.
- Office: the tour's first step now reads "Click + New lead, follow the arrow through the form and save."
- Office: a tick that can no longer be changed (a submitted or closed job's closeout checks) now reads clearly as ticked.

## v1.85.0 — Dec 9, 2026
- A job is now marked complete in Office, not Timeline: its Closeout tab has "Mark production complete", and closeout starts from there. Timeline's "Mark complete" buttons are gone. A job still completes by itself once its last install or shipping date has passed.
- Office: the tour no longer sends you into Timeline. Its Timeline step explains what is scheduled there and moves on with Next; "Mark production complete" is the first click of its closeout step.
- Office: the tour explains each of the six reports in its own step, with a small preview of that report for the job you just priced.
- Office: on Closeout, "PM submission" reads "Submitted" once the PM has submitted (it read "Closed" on a closed job), and closing a job with an unpaid invoice now says how much is still outstanding.

## v1.84.4 — Dec 9, 2026
- Office: through the whole tour, the highlight, an arrow and the tour's card now go to the exact button or field to use next (Create estimate, Add item, the hours, Mark as sent, each opening check, the budget, each closeout step) and move on as you finish each one.

## v1.84.3 — Dec 9, 2026
- Office: in the tour, an open form shows an arrow on the next field to fill in, then on its button. In New lead it walks the project name, contact, project manager, target end date and scope: what a job needs before it can be opened.

## v1.84.2 — Dec 8, 2026
- Office: in the tour, "+ New lead" opens with the Demo client already picked, and the form no longer dims the tour's card.

## v1.84.1 — Dec 8, 2026
- Office: the tour now looks like Timeline's: the page dims, the step is spotlit, and the card moves beside it. You can still click and type anywhere on the page. "End tour" reads "Skip tour", as it does in Timeline.

## v1.84.0 — Dec 8, 2026
- Office: "Take the tour" on the Overview page walks you through one job on the Demo client, from a new lead to a closed project. You do each step yourself; a card at the bottom right says what to do next and marks each step Done. It picks up where you left off after a reload or a trip to Timeline.

## v1.83.1 — Dec 8, 2026
- Office: opening a project no longer fails with "A column is missing from the list". The cost codes list named one column with a capital letter the app didn't expect; the column is corrected, and Office no longer depends on a column's capitals there.
- Office: a job marked complete before its last scheduled day now reads "Work ends Jan 4" on Closeout, where it read "-27 days ago".
- Office: "+ New lead" is now at the top of the Projects page as well as Overview.
- Office: on the lead form, project managers are listed first under Project manager, then everyone else. "Target date" now reads "Target end date" and "Follow-up" reads "Who follows up", so it is clear which date and which person is meant.

## v1.83.0 — Dec 8, 2026
- Office: on the Sample client, an estimate item now takes 2D and 3D print lines, and a material can be added from a short made-up catalog. The print rates are on Estimate Settings. These show how it works; the shop's real print pricing and cost categories are checked later.

## v1.82.0 — Dec 7, 2026
- Office: the Sample client's projects now take a made-up budget, costs and invoices, so a sample job can be shown from lead to closeout with every money step. Reports shows the Sample client's totals. Every other client's dollar figures stay locked.

## v1.81.0 — Dec 7, 2026
- Office and the Systems page: if the staff list can't be read, nobody is treated as an admin until it can, and Office says it couldn't check. A roster saved in the browser no longer decides.

## v1.80.0 — Dec 7, 2026
- Systems: the page now lists the last records you opened, and Office's and People's tiles say what they are for.
- Systems: admins have a Company Settings page for the company's address, website and phone number. "Ask everyone to reload" moved there from Timeline's App Settings.

## v1.79.0 — Dec 7, 2026
- Office: an estimate on the sample client now has the workbook's six reports (Invoice, Labor Review, Bill of Materials, Outsourcing, Hours Per Item, Material Cost Per Item), each ready to print or save as a PDF.

## v1.78.0 — Dec 7, 2026
- People: three new pages. Availability shows the week: who is in, away or working by the job. Organization shows departments and who reports to whom. Administration (admins) has the Employee Contacts import, freelancers' availability, and onboarding and offboarding checklists.
- People: Department and Engagement now sit beside the name in the list.

## v1.77.0 — Dec 4, 2026
- People: a person now has who they report to, how they are engaged (employee, freelance, contractor or seasonal), their skills and a profile note. Admins fill them in from Edit.
- People: the list runs the full width with the record under it, and has two more columns, Department and Engagement. Search finds people by skill as well as by name and role.
- People: archiving a person also removes their admin permission.

## v1.76.0 — Dec 4, 2026
- People: a person's record has tabs. Overview is their profile; Assignments lists their current projects, from Timeline; Administration shows their employment status, with the private HR details locked; Activity is there for the history to come. People also has the side rail the other apps have.
- People: Archive replaces Remove. An archived person leaves the pickers in Timeline and Office and keeps their name on the work they did. Choose Archived in the department filter to see them; Restore brings them back, and only an archived person can be removed for good.
- Office and People: the Undo button on a "saved" message is readable again. It was showing as a white box.

## v1.75.0 — Dec 4, 2026
- Office: an estimate on the sample client prices itself. Add locations and items, enter labor, materials and install lines, and the cost, the invoiced total and each location's tax work out as you type, with the estimating tool's arithmetic.
- Office: every markup, the rounding step, the global markup and discount, and each line's rate, method and markup can be changed on the estimate itself. A new revision starts from the figures of the one before it.
- Office: a client can be given the status Sample. Only a sample client's estimates take dollar figures, and those are made up; every other client's stay locked.
- Office: a client's cost-code alias can be four letters.

## v1.74.0 — Dec 4, 2026
- Office: a Reports page. It counts the jobs that need closeout and the leads, estimates and approved jobs in the pipeline, lists each job in closeout with its status and age, and lists the active projects. Dollar figures are drawn locked until the Systems database.
- Office: an Administration page. The cost code registry shows each client's alias, how many codes it has been issued and the next code Office will issue; a client with no alias, or two clients sharing one, is marked. It also says which outside systems are connected today.
- Office: a project's Financials tab shows its billing state (not invoiced, invoice sent or exception) once closeout has recorded it.

## v1.73.0 — Dec 4, 2026
- Office: closeout, on a finished job's Closeout tab. The PM ticks four lines and submits; the closeout is verified or returned with a reason; the invoice is recorded as sent, or an exception is raised; then the job is closed.
- Office: a finished job opened in Office shows under Needs closeout with how long ago its work ended, until it is closed. An earlier finished job stays closed unless someone starts its closeout.
- Office: a project's Documents tab keeps its folder location and links to its key documents; its Activity tab lists each step taken, who took it and when.
- Timeline: the Meeting Sheet shows a finished job's closeout status under its status.

## v1.72.0 — Dec 4, 2026
- Office: a job is opened from its lead, on the record's Project open tab. A checklist shows what is still needed; "Open project" waits for all five lines.
- Office: opening issues the cost code, the client's alias and the next number. Nobody types it, and two people can't be given the same one.
- Office: the opened project goes to Timeline with its name, client, cost code, PM and date. The QuickBooks and TimeClock+ handoffs are each marked as recorded.
- Timeline (once Office opens projects): "+ New Project" schedules a job opened in Office. Pick the job; its name, client, cost code, PM and date arrive filled and can't be changed here.

## v1.71.0 — Dec 4, 2026
- Office: a lead's Estimate tab records its estimate. "Create estimate" gives it the next number; nobody types it.
- Office: an estimate is marked as sent, and a client's change is a new revision; the earlier revisions stay in its history.
- Office: "Record client approval" keeps the date, what shows the approval and who recorded it, marks the lead Won, and moves the job to Ready to open.
- Office: the project register shows a lead's estimate number, and a lead with an estimate sits under Estimates. Prices and costs stay locked until the Systems database.

## v1.70.0 — Dec 3, 2026
- Office: opens on a new Overview page, with counts of the jobs ready to open, active, needing closeout and in the pipeline, the list of what needs attention, and the current projects. Each count opens the project register on that stage.
- Office: enter a job lead with "+ New lead": the project's name, its client and contact, the PM, a target date, the location, the scope and who is following up. Leads appear once their list has been added to SharePoint.
- Office: a lead has its own record, and an outcome: open, won, lost, cancelled or postponed. A won lead reads Ready to open; a lost or cancelled one is kept under Closed.
- Office: the client list is now the Clients page in the left rail. Old links to the client list still open it.

## v1.69.0 — Dec 3, 2026
- Office: a client's record can hold its sector, status (Active, Prospect or Inactive), account owner and a note, and a list of its contacts with one marked Primary. Each appears once its column or list has been added to SharePoint.
- Office: filter the client list by status. A client that isn't active is marked in the list.
- Office: an active client is archived instead of removed. An archived (inactive) client keeps its record and history, and no longer shows when you pick a project's client in Timeline.
- Office: a project on a client's record now opens the project's record in Office, which has the way into Timeline.

## v1.68.0 — Dec 3, 2026
- Office has a Projects page: every project in one list, Timeline's and the ones from before Timeline, each with its stage, cost code, PM and date. Search it, or filter by stage, client or PM.
- Office: a project opens its own record, with tabs for its details, schedule and financials. Tabs that aren't built yet say so.
- Office: dollar figures read "Available with the Systems database" until that database is approved.
- Office has a menu down the left side to switch between Projects and Clients.

## v1.67.0 — Dec 2, 2026
- The Systems page now asks you to sign in with your company account before it shows your apps, and shows who's signed in.
- If you aren't an admin, the Office tile on the Systems page reads "Request access" and opens the Report a Bug or Request a Feature form instead.

## v1.66.0 — Dec 2, 2026
- People: a person's record lists the unfinished projects they're on, each linking to the project in Timeline.
- Office: saving or removing a client or a past project now offers Undo.
- People and Office fit a phone: Office shows the client list, then the record with "Back to clients"; People's list keeps Name, Title and Status.
- The Systems page has a "Get help or request access" link to the Report a Bug or Request a Feature form.
- The Systems page's tiles say in a sentence what each product is for.

## v1.65.5 — Dec 2, 2026
- People and Office: the person or client you have open stays open when you reload the page or come back from Timeline, and you can copy the address to share that record.
- People: click a column heading to sort by it; click again to reverse. An arrow shows the direction.
- People and Office: when a search finds nothing, the message repeats what you typed and has a Clear button that brings the whole list back.
- People: the count at the top follows your search and filters, for example "2 of 14 people".
- People and Office show "Loading…" while they open, instead of a blank page.

## v1.65.4 — Dec 1, 2026
- People: "Available" and "Away until …" are now in darker green and amber, so they are easier to read.

## v1.65.3 — Dec 1, 2026
- A person's time off is back across their whole row on the Departments view, now drawn over the project bars in see-through stripes so you can still read the projects underneath. My Dashboard shows it the same way.

## v1.65.2 — Dec 1, 2026
- On the Departments view, the "more" arrow sits on its own line under the person's name instead of over their department.
- A person's time off now has its own line under their projects instead of being drawn behind the project bars. Time off that has already ended no longer shows there.

## v1.65.1 — Dec 1, 2026
- On the Departments view, each person's row shows only the projects running today. A "more" arrow under the row shows the rest for that person, and "Show less" hides them again.
- My Dashboard no longer shows projects whose phases have all ended.

## v1.65.0 — Dec 1, 2026
- On the Departments view, each person's row gives every project its own line with one bar for their whole assignment on it, instead of a bar for every phase. A project's phases and milestones stay on its project page.
- The list beside each person names one project per line, level with its bar, with its dates. Finished projects sink to the bottom instead of dropping off.
- On the Departments view, clicking a project's bar opens the project, and clicking an empty spot on a line starts a New Phase on that line's project.

## v1.64.0 — Nov 30, 2026
- My Dashboard gives each project its own row, holding only your phases on it, instead of stacking every phase in one row under your name. Projects you're working on now come first; finished ones sink to the bottom.
- On My Dashboard each bar shows its phase name, and the left column shows each project's client and cost code instead of a list of dates.
- A bar no longer repeats a project's cost code when the project's name already includes it.

## v1.63.0 — Nov 30, 2026
- Office: a past project now takes a venue, a description and the location of its project folder.
- Office: clicking a past project's name opens its Project Details, with a Copy button for the folder's location to paste into File Explorer; Edit project changes them.
- Office: the "Before Timeline" tag is gone from a client's project history.

## v1.62.8 — Nov 20, 2026
- The project page's summary line (Client, Cost code, Installs and the rest), its Schedule heading and the chart's Milestones and Notes rows are now in plain type instead of small capitals or italics, with slightly larger values.

## v1.62.7 — Nov 20, 2026
- The Changelog page (Company Data ▸ Changelog) matches the new look: a proper filter box and slightly larger, easier-to-read rows.

## v1.62.6 — Nov 20, 2026
- Release Notes and My Settings match the new look: a larger page title above its description, easier-to-read notes that stop at a comfortable width, and larger setting choices with the one you picked outlined in blue.
- The My settings page is now titled "My Settings", and its "Project page" section reads "Project Page".

## v1.62.5 — Nov 20, 2026
- Open Issues matches the new look: each column's heading sits above its description, the column labels are no longer small capitals, and an arrow beside the date shows the list's order.
- The tags on each report read Bug, Idea, Pending and In review instead of capitals.

## v1.62.4 — Nov 20, 2026
- The toolbar menus (Filters, View, Help, Saved Views and the rest) and the right-click menu on a project's chart now match the pop-up windows: a lighter frame, larger rows that are easier to hit, and section labels in plain type instead of small capitals.
- "Show everything" in Filters is now a small white button, like the other secondary buttons.

## v1.62.3 — Nov 20, 2026
- Pop-up windows (Edit Phase, Print Preview, Meeting Sheet and the rest) now match the project page: plain labels instead of small capitals, taller fields, and the blue focus ring.
- Cancel, Close and the other secondary buttons are now white with an edge, the same on pop-ups and the project page's footer, and Delete is red text.
- In Edit Phase, the crew list shows names in normal type beside their tick boxes, no longer in capitals.
- Meeting Sheet's Landscape and Portrait choices sit in a row beside their names, the way Paper's do, instead of stacking out of line.

## v1.62.2 — Nov 19, 2026
- My Dashboard's bottom panel now matches the project page's: headings in plain type (Working On, Time Off), slightly larger rows, and the same notes box and blue focus ring.

## v1.62.1 — Nov 19, 2026
- The project editing panel under the chart has a cleaner look: headings in plain type instead of small capitals, taller fields, larger buttons, and a clear blue ring on whichever field or button you're on.
- Pop-up windows keep the Tab key inside them, and closing one puts you back on the button you opened it from.

## v1.62.0 — Nov 19, 2026
- People is its own app, opened from the Systems page or the Apps menu. The roster, each person's record, time off, the Employee Contacts import and merging duplicates work just as they did in Timeline.
- Timeline's Company Data menu now lists only the Changelog, and an old link to Timeline's People page opens the People app.
- Office and People show their version number in the header, beside the sync status, as Timeline does.

## v1.61.1 — Nov 19, 2026
- On the Systems page and in the Apps menu, Office now comes before People, and the Timeline card reads "Project schedules, phases and teams".

## v1.61.0 — Nov 19, 2026
- Clients is now called Office: the same client list at a new address, and where job setup and closeout will come. Old Clients links and bookmarks still open it.

## v1.60.0 — Nov 18, 2026
- In Clients, a client's project history can now include projects from before Timeline: "+ Add a past project" records its name, cost code, dates and team.
- Past projects sit in the history by their finish date, tagged "Before Timeline"; click one to change or remove it.

## v1.59.0 — Nov 18, 2026
- In Clients, the client list now scrolls on its own and stays beside the client you're reading.
- Each current project on a client shows its cost code, its start and due dates, which phases are running now and which starts next, its status, and its PM, lead and designer.
- A client's record now has a project history: every finished project, newest first, with its cost code, dates and everyone who worked on it.

## v1.58.0 — Nov 18, 2026
- Clients has its own app. Open it from the Systems page or the Apps menu. It's the same client list, and each client shows its current projects with a link into Timeline.
- Timeline's Company Data menu no longer lists Clients. When a project's client isn't on the list, its note links to the Clients app, and a client you add there shows up in the project's dropdown as soon as you come back to Timeline.
- People shows greyed on the Systems page and in the Apps menu, "In Timeline for now", until it gets its own app.

## v1.57.0 — Nov 18, 2026
- Timeline's header has an Apps menu at the right listing the Systems apps: Timeline, People, Clients and Office (not built yet).
- TWOSEVEN INC. in the header now opens the Systems page. To get back to the full timeline, click "Timeline" beside it.
- In a narrow window, the project page's top line (All Projects › the project's name) no longer hides under the toolbar.

## v1.56.0–v1.56.1 — Nov 17, 2026
- The app's address now opens the new Systems page, with a tile for each product: Timeline, People, Clients and Office (not built yet).
- Timeline has its own address, ending in /timeline/. Bookmark it to skip the Systems page; links to a project or page still open in Timeline.

## v1.55.9 — Dec 17, 2026
- A project's Gantt: the dates across the top now stay in place while you scroll down through the phases.
- A project's Gantt: hold the mouse down on empty space and drag to shade a stretch of days in blue, with how many days it covers. It's only a guide: it changes nothing and disappears when you let go.
- A project's Gantt: a Time off row above Milestones shows when anyone on the job is out (the crew, the PM and the Technical Designer), one striped bar per person. It's read only; time off is still entered in My Dashboard or People.
- A project's page now has its own Protect dates switch on the chart's toolbar. It's the same setting as the switch on the timeline, so turning either one on or off changes both.
- Printing starts at today: the timeline print's From date starts at today, and a project's Gantt and Calendar prints leave out the past. A job that's already finished still prints whole.
- Printed Gantts shade every other day in light grey, so you can follow a day down the page.

## v1.55.8 — Dec 11, 2026
- Departments view: drag a project's bar from one person's row to another's in the same department, and that person's part of the job moves to the new person from today: their place in the PM, Technical Designer or Project lead role, and every phase and subtask they're on. One Undo puts it all back.
- Departments view: drag a project bar's left or right end to move that person's first or last phase on the job, or drag its middle to shift all of them. Pinned phases and Protect dates still hold.
- Changing a project's PM, Technical Designer or Project lead now also moves the phases and subtasks the old holder shares with someone else, so the job no longer stays on the old person's row.
- The Project Schedule's "Hand over from today" note now also lists PM and Technical Design subtasks still held by someone who no longer has the role.

## v1.55.7 — Dec 1, 2026
- A person's time off is back across their whole row on the Departments view, now drawn over the project bars in see-through stripes so you can still read the projects underneath. My Dashboard shows it the same way.

## v1.55.6 — Dec 1, 2026
- On the Departments view, the "more" arrow sits on its own line under the person's name instead of over their department.
- A person's time off now has its own line under their projects instead of being drawn behind the project bars. Time off that has already ended no longer shows there.

## v1.55.5 — Dec 1, 2026
- On the Departments view, each person's row shows only the projects running today. A "more" arrow under the row shows the rest for that person, and "Show less" hides them again.
- My Dashboard no longer shows projects whose phases have all ended.

## v1.55.4 — Dec 1, 2026
- On the Departments view, each person's row gives every project its own line with one bar for their whole assignment on it, instead of a bar for every phase. A project's phases and milestones stay on its project page.
- The list beside each person names one project per line, level with its bar, with its dates. Finished projects sink to the bottom instead of dropping off.
- On the Departments view, clicking a project's bar opens the project, and clicking an empty spot on a line starts a New Phase on that line's project.
- My Dashboard gives each project its own row, holding only your phases on it, instead of stacking every phase in one row under your name. Projects you're working on now come first; finished ones sink to the bottom.
- On My Dashboard each bar shows its phase name, and the left column shows each project's client and cost code instead of a list of dates.
- A bar no longer repeats a project's cost code when the project's name already includes it.

## v1.55.3 — Nov 19, 2026
- On a project page, a milestone that belongs to a subtask now shows on that subtask's own row in the chart, not on its department's row.
- Dragging a milestone onto a subtask's row now gives it to that subtask; dragging it back onto the department's row puts it back.

## v1.55.2 — Nov 19, 2026
- In a phase's details, the "Pin dates" checkbox now sits beside its words instead of floating on its own under the End date.
- Hovering a milestone diamond on the timeline now shows just that milestone — its name, date and project — instead of the whole phase's details.
- A milestone can now belong to a subtask: on a project page, its phase list also names each subtask, and the milestone then shows on that subtask's bar alone. Pick the department again to put it back.

## v1.55.1 — Nov 17, 2026
- In the Changelog, a long entry (like a bulk change that lists every phase it touched) now shows its first four lines. Click "more" under them to see the rest.

## v1.55.0 — Nov 17, 2026
- Merging two people on the People page now also moves projects, phases and notes that were linked to the duplicate under an older spelling of their name.

## v1.54.1 — Nov 17, 2026
- On a project's schedule, scrolling sideways no longer lets a selected phase bar, a milestone or a holiday slide over the names on the left. The names stay on top.

## v1.54.0 — Nov 17, 2026
- Shop departments that are scheduled as a department (CNC, Painting, Printing and the rest) no longer put the department's name in the crew, where it read like a person. A Painting phase no longer says "Finishing" under it, and its hover card skips the empty crew line. People you assign to those phases show as before.

## v1.53.0 — Nov 17, 2026
- A project's Client is now picked from a dropdown of every client on the Clients page, so a client can't be misspelled or typed in twice under different names. A new client is added on the Clients page first. A project whose client isn't on the list yet keeps it and says so under the field until you pick one.

## v1.52.0 — Nov 11, 2026
- Renaming someone on the People page, or a client on the Clients page, now updates that name on every project, phase and to-do that already lists them, instead of leaving the old name behind. Every project, phase and to-do now remembers which person and which client each of its names means.

## v1.51.3 — Nov 9, 2026
- No more stacked Microsoft login windows. When your sign-in expires in an open tab (overnight, usually), the app first signs you back in silently; only if that fails does it show one "Your sign-in expired" message on the page itself, and the only login window is the one its button opens. Anything you changed before signing back in saves right after, and a signed-out tab sits quietly instead of retrying in the background.

## v1.51.1–v1.51.2 — Oct 19, 2026
- Ticking names in a crew list (the bar's popover or the panel below the chart) no longer jumps the list back to the top, and every tick counts, even several in a row on an install's full staff list.

## v1.51.0 — Oct 19, 2026
- The project page has a **Today** button beside the zoom buttons. On the Gantt it scrolls back so this week starts at the left edge; on the Calendar it jumps to the current week.

## v1.50.0 — Oct 16, 2026
- On a project's Gantt, a milestone with a phase now sits on that phase's bar, so "ALL CNC DONE" shows on the CNC bar. Milestones with no phase or a Project Management phase, or whose phase isn't scheduled on the job, stay in the Milestones row.
- Drag a milestone up or down onto another phase's row to change its phase; drop it on the Milestones row to make it Project Management's. Dragging sideways still changes its date, and one drag can do both.
- New page: Help ▸ My settings, for everyone. Under "Milestones on the Gantt" you can keep milestones on their phase (the default), show them in both places, or put them all back in the Milestones row. Your choice follows your sign-in to any computer.

## v1.49.0 — Oct 16, 2026
- The tour no longer sends you back and forth between steps 6 and 7: step 7 now has a Next button that opens a new project and carries on, where before the button in that spot was Back.
- The tour card has a new "Don't show again" button. It closes the tour, and the tour won't start by itself for you again on any computer. Help ▸ Take a tour still runs it whenever you like.

## v1.48.5 — Oct 14, 2026
- On the People page, time off entered as back-to-back or overlapping requests now reads as one absence: "Away until" shows the day the person is really back, even across a weekend or holiday.

## v1.48.4 — Oct 14, 2026
- The Meeting Sheet's progress bar now shows how much of the scheduled work is done, not how much time has passed, so a quiet stretch between departments no longer makes a project look further along. The dates under it are unchanged.

## v1.48.3 — Oct 14, 2026
- Teammates' changes now also wait while you're on a New Project page, typing in a toolbar box, or have a save waiting to retry, so nothing redraws under you. They appear as soon as you're done.

## v1.48.2 — Oct 14, 2026
- When something can't be saved or loaded, the message now says why — this computer is offline, your account has no access, a list or column is missing, or SharePoint is busy — and what to do next. The technical message stays under **Details**.

## v1.48.0–v1.48.1 — Oct 13, 2026
- A project page now shows who last edited the project and when ("Last edited by Sam · Oct 12, 2:14 PM"), and the Meeting Sheet prints the same line under each project. Any change counts, phases and notes included.
- Projects nobody has touched in 14 days get a grey **Stale** tag in the sidebar, so a forgotten schedule stands out. Completed and On Hold projects never do.
- If a stale project's schedule is still right, press **Schedule still accurate** on its page: the tag clears without editing anything, and the header notes who confirmed it and when. My Dashboard lists the stale projects you manage, each one a click away.

## v1.47.0–v1.47.3 — Oct 13, 2026
- Repeat work is easier to find on a project page: right-click a bar, or click it to open its editor, and choose **Duplicate** to copy it as a new bar. Bars show a faint ⋯ when you point at them, as on the timeline.
- New Project's footer now counts the required fields and lists what's still missing — click a name to jump to that field. The bar between the chart and the form shows its drag grip all the time.

## v1.46.1 — Oct 12, 2026
- Protect dates now stays the way you left it: turn it on or off once, and it's the same the next time you open the app, on any computer you sign in on.

## v1.46.0 — Oct 12, 2026
- Saved views now follow you: a view you save, rename, delete or star opens on any computer you sign in on. Views already saved in your browser move over the first time you open the app.

## v1.45.1 — Oct 9, 2026
- Open Issues: a report's thread now shows every comment, labelled Team or Reporter. When the person who filed a report answers the team's email, their answer appears in the thread too.

## v1.45.0 — Oct 9, 2026
- "Lock dates" is now **Protect dates**, and it means one thing everywhere: dragging a bar never changes its dates, on the timeline or a project page. You can still drag a bar to another lane, and typed dates still change. Its tooltip says so.

## v1.44.3 — Oct 9, 2026
- Project Schedule no longer lists the automatic Project Management row; the PM is set under Project Team, and the phases now number from 1 (Technical Design first). The row only appears when a PM bar needs handing over to a new PM.

## v1.44.2 — Oct 9, 2026
- A project's bar on the dashboard, in print and in the header's Shop starts now begins at its first phase. The hidden Project Management row no longer pulls it earlier.

## v1.44.1 — Oct 9, 2026
- Job code is now called Cost code on screen: the project's Setup panel, the header strip, the tour and the Clients directory. The codes themselves are unchanged.
- Changelog rows name fields in plain words: "Cost code" and "Technical Designer" instead of the stored names.

## v1.44.0 — Oct 8, 2026
- Time off is private: only admins see the note typed on someone's time off. Everyone else sees the dates, on the People record, the lanes, phase hover tips and the person panel ("Out of office").

## v1.43.0 — Oct 8, 2026
- People: every phone number reads one way, 555-555-5555, however it was typed or imported, and searching the bare digits finds it.
- People (admins): a one-time "Tidy N phone numbers" button rewrites the numbers still stored another way on the SharePoint list, and then goes away.
- People: a new Office Extension column, for calls between office phones. Type it in the editor; it has its own column beside Phone and its own line on the record.
- Import from Employee Contacts now asks the HR list only for the fields it uses (name, status, email, phone, title, department), so pay and personal-email columns never reach your browser.

## v1.42.0 — Oct 8, 2026
- Changing a project's PM, Technical Designer or Project lead now moves the project to the new person from today: it leaves the old person's lane and My Dashboard and shows under the new one. The days already worked stay with the old person on the chart.
- A Project Management, Technical Design or Main Shop Fab bar still held by someone who is no longer in that role now says so under Project Schedule, with one click to hand it over from today.

## v1.41.1 — Oct 6, 2026
- The Projects / Departments switch above the list now fits a narrow sidebar: below about 240px it reads "Proj" / "Dept" instead of cutting "Departments" off.

## v1.41.0 — Oct 6, 2026
- Print: pick the paper (Letter or Tabloid) and the bars right in the Print Preview. A note there names the matching setting for the browser's print dialog, where Tabloid is called "Ledger".
- Print: choose Color bars with yellow milestones for the shop wall, or Outline bars with hollow milestones for the desk, clipboard and notes. Your choice is remembered.
- Print: pages print on plain white, with no gray weekend columns, holiday blocks or header fills, so they use far less ink.
- Print: milestones on a project's Gantt no longer print on top of each other. They stack in rows, and labels near the right edge read leftward.
- Print: Calendar weeks grow to fit all their milestones, and a month that runs long continues on the next page. A milestone named after its block (for example "SHIPPING : AVE") no longer repeats the block name in front.

## v1.40.1 — Oct 6, 2026
- Open Issues: each list now has column labels (Type, Status, Report, and the date), and says which date it shows — Open issues by when each report was submitted, Resolved by when it was resolved. Hover a date for every date the report has in full: submitted, resolved and the latest developer comment.

## v1.40.0 — Oct 5, 2026
- Print: every view prints to Letter or Tabloid, designed for paper, with Save as PDF — pick the paper in the Print menu (remembered), and the timeline, a project's Gantt or Calendar ("Print this project…" on its page, one month per page) and the Meeting Sheet (landscape or portrait, now honouring the Client and Person filters too) each print as real pages with the house header, a legend and "Page X of Y"; "Timeline + Meeting Sheet" makes one PDF.
- Printed pages follow the sidebar's Active / Completed / All switch and say which one is on in the header; a completed job prints with its grey Completed tag.

## v1.39.0 — Oct 5, 2026
- Open Issues: every open report now carries a status tag — PENDING until the team has looked at it, IN REVIEW once someone has replied on its ticket. Resolved reports keep their own column.

## v1.38.0 — Oct 5, 2026
- Name a block: double-click any bar on the project page or the calendar to rename it in place (Enter saves, Esc cancels), or right-click it and pick Rename; on the dashboard, Edit Phase now has a Name field and opens with it ready to type, so a second "Main Shop Fab" can read "Possible mock up days".
- A block's own name now shows on its calendar milestone bands and in the Meeting Sheet's "Phase now" column, not just the department name.

## v1.37.0 — Oct 5, 2026
- Dashboard: an Active / Completed / All switch in the sidebar header. The dashboard opens on Active, so completed jobs no longer clutter the main view; Completed and All bring them back (for revisions, closeout or billing), and your choice is remembered on this browser. The Meeting Sheet and print follow the same rows.
- Dashboard: a completed job in the sidebar is muted and carries a grey "Completed" tag under its name. Changing its status on the project page puts it back under Active.

## v1.36.0 — Oct 5, 2026
- Bar names and status pills stay readable while you scroll sideways: when a bar starts off-screen, its label (and the project row's status pill) now sits at the left edge of the chart next to the sidebar — on the dashboard and the project page — and rides along with the bar once its start comes into view. A label never spills past its bar's end; it is trimmed with "…" when the visible part is too short.

## v1.35.0 — Oct 5, 2026
- Departments view: a project's line under a person now reads its Cost Code (in the same type as the dates) instead of the project name, so it fits whole; hover the line for the client, the full project name and the code. A project with no Cost Code still shows its name.

## v1.34.1 — Oct 5, 2026
- Project setup, Departments: changing a department's days after typing its start date now moves the end date; the start stays where you put it.
- The Days field in the phase panel and the bar's edit popover does the same on a saved project (it used to change the number without moving the end).

## v1.34.0 — Oct 5, 2026
- Open Issues: the Resolved column now shows the date a report was resolved, not the date it was sent, and lists the most recently resolved first.
- Open Issues: the team can post a note under a report (a `/comment` on its ticket) that shows as a developer comment in the app without emailing the person who filed it; `/reply` still does both.

## v1.33.1 — Oct 5, 2026
- Project Schedule: each department's day count now sits beside its own date range, next to the dates it counts — the same spot every extra work period already uses.

## v1.33.0 — Oct 5, 2026
- The app now notices when a newer version has been published — it checks twice a day and whenever you come back to the tab — and shows "vX is available" with a Reload button, so a tab left open no longer runs an old build for days. After the reload, a one-time "Updated to vX" toast opens the release notes.
- A developer can ask every open tab to reload onto the current build from Help ▸ App settings; a tab on an older build shows "This version has been retired" and reloads within 30 seconds — but never while you're creating a project, editing, dragging or saving, so nobody loses work; an unsaved New Project draft is kept across the reload.
## v1.32.0 — Oct 2, 2026
- Project Schedule: a department can now have several separate work periods on one project. Press + beside a department (or right-click its row on the chart) to add another range after the last one; each range has its own dates and day count, draws as its own bar with the gap left empty, and an extra range is removed with ×.
## v1.31.1 — Oct 2, 2026
- Drafter is now called Technical Designer on the project page and in the Help legend.
- On the project page, the Team section is now Project Team and the Departments section is now Project Schedule.
- The hint under Project Schedule now says how a phase is actually added (tick a department, or double-click the calendar); right-click has offered only milestones and notes since v1.2.1.
## v1.31.0 — Oct 2, 2026
- Dashboard: each project now shows its client — under the name in the Projects view (client · cost code · date) and in front of the project name on the Departments view's person lines; hover a line to read the full text. Project names are shown as typed.

## v1.30.0 — Oct 2, 2026
- Project setup: the Team section's Lead fabricator is now Project lead — pick one person from any department (grouped by department), or leave it blank; the chart chip, the bar tooltip and the legend show L for the lead. Existing projects keep their lead.

## v1.29.0 — Oct 2, 2026
- Project setup: the Team lists are now alphabetical, each has a Search box that narrows the names as you type, people already checked stay at the top of their list, and the lists show about nine names before scrolling.

## v1.28.0 — Oct 2, 2026
- Report a bug or idea: the form now asks for a one-line Subject, which is what the Open Issues page shows, and clicking a report there unfolds its full text. Nothing is cut off at 80 characters any more.

## v1.27.0 — Oct 2, 2026
- Today (and the T key) now puts Monday of the current week at the left edge of the timeline, in every zoom, and the timeline opens that way too; the other jumps still centre their date.
- Days before today wear a light grey wash on the timeline, so the eye lands on today and the work ahead.

## v1.26.3 — Oct 2, 2026
- People page: each column keeps its own width when you resize another, long text is cut off with … (hover for the full value), and a wide table scrolls sideways inside the list instead of running under the record panel. Double-click a column edge to fit it; right-click the header for Reset widths.

## v1.26.2 — Oct 2, 2026
- Undo notifications no longer cover the chart: they sit below the bars (or at the top right of the date header), each one has a × to close it, several quick edits share one notification, and dragging a bar that is under one goes straight through.

## v1.26.1 — Oct 2, 2026
- Project page: clicking any empty part of the chart, including below the last row, now closes the phase panel, and anything you were typing in it is saved first. The panel's close control now reads Close × and is big enough to hit.

## v1.26.0 — Oct 1, 2026
- A project's install date now comes from its Installation block under Departments (or its Shipping block when Installation is not scheduled). The LATE tag, the Installs / Ships date and Days out in the project header, the date line on the chart, the PM late prompt, the Meeting Sheet and the Due date sort all follow it, so moving the install moves them too.
- Project setup: on a saved project the editable Install date is replaced by a read-only Created on (when the project was first saved). A new project asks for one Target install / ship date, which lays out the schedule and becomes the Installation (or Shipping) block.
- A project with neither Installation nor Shipping scheduled shows no install date and is never marked late.

## v1.25.2 — Oct 1, 2026
- Project setup: Installation and Shipping dates now stay exactly as you type them, weekends and holidays included, and their day count is calendar days.
- Project setup: when a shop department date lands on a weekend or holiday it still moves to a workday, but a note under the field now says why, and the start can no longer end up after the end.

## v1.25.1 — Sep 30, 2026
- Open Issues: the reply toggle under a report now reads "developer comments".

## v1.25.0 — Sep 30, 2026
- Open Issues: replies from the team now show under a report. Click "1 reply from the team" to read them, and the person who filed the report gets the reply by email with a link straight to it.

## v1.24.0 — Sep 27, 2026
- Easier to read: the grey helper text across the app (hints, section labels, empty-state notes, dates and codes in panels) is darker, and the boxes around form fields are clearer. Colours on the schedule itself are unchanged.

## v1.23.0 — Sep 15, 2026
- People page: a Freelance checkbox in the editor marks people with no set weekly schedule. It greys out the day and hour controls, and the Schedule column reads "Freelance".

## v1.22.0 — Sep 15, 2026
- People page: each person can carry a weekly schedule. Tick the days and pick or type the hours (half-hour steps) in the editor; it reads as "M-F 9-6" or "T-W-Th 11-4" in a new Schedule column after Status and on the record.

## v1.21.2 — Sep 9, 2026
- The Changelog no longer prints the full text of a phase's notes. A notes change now reads as added, edited or cleared; older entries fold the same way.

## v1.21.1 — Sep 9, 2026
- The project-page tour has a new step on the calendar legend: how a phase steps from a slim strip to its title to its subtasks, and how to show milestone and note text.

## v1.21.0 — Sep 9, 2026
- Project calendar: phases start as slim colour strips and milestones as bare diamonds, so a fully stacked job fits its weeks again. Click a phase in the legend to step it up to a titled bar, then to its subtasks; click Milestone or Note to show their text. Collapse all resets.

## v1.20.9 — Sep 8, 2026
- My Dashboard: subtasks show their own name on the bar, in the sidebar list and in the hover card, not just the project.
- Project page crew picker shows nicknames like everywhere else.

## v1.20.8 — Sep 8, 2026

- A project cannot be created without a Project Manager. Create now asks for one under Team, the same way it asks for a name and an install date.
- My Dashboard lists every milestone, working-on bar, time-off entry and note. Long lists scroll inside their column instead of stopping at "+N more".
- Leaving a New Project page you have not touched no longer asks whether to discard it.

## v1.20.7 — Sep 4, 2026

- The Report a bug or idea page has a third column: resolved reports, newest first, so you can see what has already been dealt with.

## v1.20.6 — Sep 4, 2026

- Shipping is a new phase on the project page, right after Installation. Tick it instead of (or as well as) Install when a job ships out; its bars are red like installs, and the project counts as complete once the last install or shipping day has passed.

- Release notes now go all the way back to the beginning — every version since the first alpha, in one place.

## v1.20.5 — Sep 3, 2026

- Added a Repository link to the Help menu — opens the source code on GitHub.

## v1.20.4 — Sep 3, 2026

- Tidied the Help menu — “Report a bug or idea” already shows the open issues, so the duplicate “Open issues” entry is gone.

## v1.20.3 — Sep 3, 2026

- Undo/redo moved to the end of the top row, next to Help, and made a little smaller.
- Refreshed the browser-tab favicon.

## v1.20.2 — Sep 3, 2026

- The undo/redo arrows are now custom-designed arrows.
- The browser tab got the company favicon.

## v1.20.1 — Sep 3, 2026

- Resolved reports leave the Open Issues list (they stay on the developer page, marked).
- Technical Design no longer carries an “Other” bucket — it’s standalone, like Project Management.
- The undo/redo arrows got their proper curved shape.

## v1.20.0 — Sep 3, 2026

- Crew pickers only offer people from that phase’s department.
- Holidays are named on the calendar with a small pill, and the schedule already plans around them.
- Undo and redo everywhere: the ↩ ↪ toolbar buttons, Ctrl+Z / Ctrl+Y (⌘ on Mac).
- Milestones and Notes moved to the top rows of the project chart.
- New Help pages: Release notes and Open issues (with the report form built in).

## v1.19 — Sep 2, 2026

- A changelog: every recorded change to every project — who, when, what.
- Nicknames show everywhere a name is displayed (set them on the People page).

## v1.18 — Sep 2, 2026

- Availability on the People page (freelancers can be marked Not available).
- Admins can preview the app exactly as non-admins see it.

## v1.17 — Sep 2, 2026

- People page: at-a-glance columns, filters by department and permission, resizable panes.

## v1.16 — Sep 2, 2026

- A short intro before the guided tour: what the Shop Timeline is and who it’s for.

## v1.14–1.15 — Sep 2, 2026

- Nicknames on people records; duplicate people can be merged.
- A person’s department list is simpler — machine-level splits folded into DFAB and Finishing.

## v1.10–1.13 — Sep 2, 2026

- Logistics is its own department.
- Dashboard layout refinements and a round of owner-requested fixes.

## v1.9 — Sep 1, 2026

- My Dashboard: personal notes, milestones and time off in one place.

## v1.8 — Sep 1, 2026

- Accounts: view-only by default, with admin roles managed on the People page.
- Bug reports email the team as well as landing on SharePoint.

## v1.7 — Sep 1, 2026

- Company Data pages: People and Clients, imported from the HR contact list and the client master.

## v1.5–1.6 — Aug 31, 2026

- Smooth zoom from a week to a full year (drag the date bar).
- The bug report / feature request form.

## v1.0–1.4 — Aug 31, 2026

- First company release: the shared timeline, project pages, calendar view, milestones and notes.

## Beta · Wrap-up (REV101) — Aug 28, 2026

- A full audit pass before the first release (REV90–91).
- The timeline opens parked on today when you come back to it.
- Version numbers switched from REV counts to v1.0.1-style numbers.

## Beta · Footer action bar (REV100) — Aug 28, 2026

- Project-page actions moved into a footer bar.

## Beta · Collapsible edit dock (REV99) — Aug 28, 2026

- The edit panel can collapse out of the way.

## Beta · Edit-in-place popover (REV98) — Aug 27, 2026

- Edit names and dates right where they are, in a small popover.

## Beta · Menu-bar redesign (REV92–95) — Aug 27, 2026

- The toolbar became a proper menu bar — Print, Company Data and Help — in four steps.

## Beta · Learnability (REV89) — Aug 27, 2026

- A ? shortcuts sheet, a sample project, and hover cues to help you find your way.

## Beta · Parity audit (REV80–88) — Aug 26–27, 2026

- The inspector converged into one, a completion flow, the × exit, a toolbar regroup, and a project-page tour.

## Beta · Navigation at scale (REV75–79) — Aug 25–26, 2026

- Zoom steps, jump-to-date, a compact density, and saved views.

## Beta · Calendar parity (REV71–74) — Aug 25–26, 2026

- Calendar drag and wording, full parity with the timeline, live resize, and coach marks.

## Beta · Identity (REV65–70) — Aug 21–25, 2026

- Sign in as yourself: a person filter, a person panel, the My Dashboard button, the client list, and a Teams-backed staff picker.

## Beta · Feature interlude (REV53–64) — Aug 19–21, 2026

- Create from the calendar, standalone events, subtask hierarchy, breadcrumbs, and checkpoints everywhere.

## Beta · Visual system (REV52) — Aug 13–14, 2026

- A consistent type scale, the bottom dock, today and deadline markers, a status legend, a quieter canvas, SVG icons, and docked toasts.

## Beta · UX overhaul (REV~51) — Aug 13, 2026

- Readable labels and stable project colors, clean click-vs-drag, resize from both ends, two-line sidebar names, off-screen bar indicators, plain-language errors, and tooltips everywhere.

## Beta · Foundations (REV50) — Aug 12–19, 2026

- The company copy begins: preview and sandbox deploys, a render and bandwidth performance pass, and the two-tier toolbar.

## Alpha · The original Timeline (REV1–50) — before Aug 12, 2026

- The original Timeline app, built before this project — its REV 50 is the frozen baseline everything here grew from.
