# Roadmap

`@eurth/style` is the shared look and shell of Eurth's worldbuilding tools: one package that every tool installs, so they look and behave as one suite. The rules it carries out are in the [handbook](HANDBOOK.md).

Three parts: what comes next, what each release added (newest first), and what's not planned. Points from reviews are in the [feedback log](docs/feedback-log.md).

## Next

- **The Big Fat Quiz onto `keeps` (1.19.0):** its staff pages carry a stopgap, a line of thanks that calls the quiz "the exception to the promises below" (`staff/src/StaffPage.astro` in eurth-org/eurth-quiz). Once 1.19.0 is released, the quiz sets `keeps` in `staff/eurth.config.mjs` and drops that line, and the same words from its `about`.
- **Pitches in `tools.json`:** the one-liners for doors 5 to 15 come from the mock-up boards and may be reworded by each tool's own brief before its door opens.
- **Safari and Firefox:** the pinned name line (1.12.0), the blue bar's return on the way up and the About window (1.15.0) were checked in Chrome only, at desktop and phone widths, in both themes. The bar's glide needs a browser that can animate a registered custom property (Chrome 85, Safari 16.4, Firefox 128); in an older one it arrives at once, without the glide.
- **What the About texts turned up (2 December):** every tool now says what it does in its own words (merged on 2 December; Seats and Seal wrote their own, Governmint keeps its own About). Found on the way, not fixed: Wiki fails four of the suite's adoption checks on `main`; Passport plays a sound but doesn't set `sound`; Time keeps a "Keys" list of its own for the chart; the hub's About names the advent dates and needs a new line in January.
- **The Community Board (board.eurth.org):** it is not built with `Page`: it copies the header's markup by hand and builds the stylesheet in. So it takes a new release only when its own repository is next built (it has no nightly update), and what `Page` brings by itself it writes by hand. Its About window, pill and "?" button are its own, laid out as the suite's (eurth-board#1, 5 December); the blue bar does not return on the way up there yet. The Tools menu's fix for phones (1.15.4) reaches it with its next build.
- **Governmint's own About:** it keeps its own window, pill and "?" button, so the suite's stay away and its switch for single keys is its own, not the visit's shared one. Moving it onto the suite's About (with its keys in `keys`) is Stijn's call.
- **A toast under an open window:** `toast()` adds its note to the page, which a modal window covers and silences. "Link copied." in the Share dialog is dimmed by the backdrop and not read out. The note should go into the open window instead.
- **Bank, Passport and Seats under the pinned name line:** each pins something of its own that still stops at the top of the screen, behind the line. Bank: the result (`top: var(--space-3)`) and, on a narrow screen, the stage (`top: 0`), in `src/ui/Designer.svelte`. Passport: the tab bar (`top: 0`) and the result under it, in `src/ui/Designer.svelte`. Seats: the chamber reads its own `--seats-masthead` (`src/ui/Calculator.svelte`), set by its stopgap `src/components/StickyBrand.astro`, which goes, with its five uses in `src/pages/`. All three say `top: var(--eu-sticky-top, 0px)` plus their own space instead; `eurth-smoke` names the part and stays red until they do. Bank and Passport each have an issue for it (eurth-bank#2, eurth-passport#2).
- **The launch workflow, run for real:** `tool-launch.yml` has not opened a door yet; Arms is the first, on 10 December. Since 1.16.0 it holds the door itself. Until every staged tool's `launch.yml` and the hub's `advent.yml` have the new shape, the old one applies there: start it by hand at about 22:45 UTC. Other tools' own menus still gain a new door on the nightly run, which keeps whatever time GitHub gives it.
- **The hub's chain of midnights, run for real (1.17.0):** the hub's `advent.yml` has to pass `last: '2026-12-25T00:00:00+01:00'` before any run starts the next night's holder; that is a change in eurth-org/eurth-tools, after this release. Until then each night's holder is started by hand there (its roadmap says how). The chain was played out in the tests and the doorkeeper's whole path was run against a stand-in for GitHub's API; it has not yet handed a real night on.
- **1.17.1 on a real deploy:** the new cache rule and the worker's install were checked in Chrome against a stand-in server, and Cloudflare's answers on a live site; no tool has been deployed with them yet. After the first nightly run that takes 1.17.1, `curl -sI https://<tool>.eurth.org/_astro/nope.js` should say `max-age=0, must-revalidate`.
- **After 24 December:** check that style.eurth.org/schemas/eurth-profile-1.json has appeared on the nightly run.
- **What older versions left in the browser:** Flagwright and Governmint used to keep the theme and saved designs in localStorage. Those entries stay on returning visitors' devices, unread; removing them means touching localStorage once more, which is Stijn's call.
- **Flagwright and Passport onto `pictureFilename()`:** Flagwright's WebP button still saves a PNG called `.webp` in Safari (`savePicture` in its maker); Passport carries its own copy of the fix (`src/passport/files.ts`), to be replaced by the shared helper. Any other tool with a WebP button does the same.
- **After 25 December:** check that every site's footer has gained its GitHub link on the nightly run.
- **Every tool onto the shared layouts (1.13.0):** each tool still lays out its own maker and pages (63 to 275 style rules of its own per tool, counted on 28 November). Until a tool moves onto `MakerPage`, `MakerLayout`, `GuidePage`, `GlossaryPage` and `GalleryPage`, changes to those arrangements don't reach it. Ten makers fit as they are; Dynasty needs `resultLeft`, Prompts a result with no settings; Time, Rank, Passport and Calendar use the parts that fit and say what is missing. Each tool's repository has the move in its open issue. There is no check that fails for this yet: one could be added once the layouts have proved themselves in a few tools.
- **The hub: `issues: write` in its `nightly.yml`**, so an update that was held back says so in an issue (1.13.0). Governmint and Flagwright have it since 29 November (eurth-government#16, eurth-flag#6); each other tool has the line in its issue about the shared layouts. Without it the red run is the only notice.
- **The held-back path of the nightly, run for real:** the new nightly ran once on Flagwright on 29 November and took 1.13.0 (checks in the browser, deploy, update kept). The other path, where a check fails and the update is held back, was rehearsed on a copy of Flagwright with a smoke test made to fail; it has not yet happened in GitHub Actions.
- **Every tool onto the 1.8.0 parts:** each tool still has to draw its own mark around the yurt, and lay its result out as "Save & share" and "Export". The starter shows both. Since 1.11.0 a tool's tests say so, and each tool's repository has an issue listing what is left.
- **Every tool onto the 1.4.0 parts:** the blue bars, white labels and the centred footer arrive by themselves on the nightly run. Each tool still has to switch its own Random button to `RandomButton`, add Markdown to its share row and downloads, use line-md icons in its toolbar and results, and build its guide, glossary and templates pages from `PageHead`, `Figure` and the `eu-terms` and `eu-gallery` classes, with pictures. The starter shows each.
- **Two line-md icons without a still drawing:** `lineMoonRisingFilledAltLoop` and `lineMoonRisingTwotoneAltLoop` show nothing with reduced motion (their finished state can't be read from their animations). No part of the shell uses them; use `lineMoonRisingFilledLoop` instead until they are fixed.

## 30 December 2026: 1.19.0

- **A site that needs an account can say so: `keeps` in `defineSite()`.** The footer of every site says "no ads, no analytics, trackers, cookies or accounts. What you make is yours, and lives in its link.", and About and `llms.txt` say the same in their own words. On the Big Fat Quiz's staff pages, rebuilt on this package on 30 December 2026, that isn't true: staff sign in with their eurth.org account, one cookie lasts 30 days, and the quiz is saved on a server. With `keeps`, a sentence or two from the site itself takes the place of the untrue part in all three; "no ads, no analytics or trackers" stays. In About the heading is then "What is kept".
- **Nothing changes for a site without it:** every tool's footer, About and `llms.txt` read as before.
- **Checked** by building two small sites with Astro in the tests (`tests/keeps.test.js`), one with the field and one without, and reading what a visitor reads.

## 18 December 2026: 1.18.0

- **Tooltips stay on the screen on a phone:** a tooltip hung from its button's right edge, up to 320px wide, so on a phone a pill at the left of its row pushed its tooltip off the left of the screen (Stijn, 5 December 2026, on Seal's wax colours; feedback log, 47). Without the fix, most of Seal's tooltips did, the Deluminator's included. Now, as each tooltip shows, the shell turns it to the side with more room and makes it no wider than that room (`fitTip()`, `fittingTips()` and `TIP_MARGIN` in `src/fun.js`, `--eu-tip-room` in the stylesheet). A side set with `data-tip-align` stays the first choice. `eurth-smoke` points at every tooltip on the start page at 390 and 320px wide and fails if one leaves the screen. Seal carried its own copy of the fix (`src/ui/tipfit.ts`), which goes once it has 1.16.0.

## 18 December 2026: 1.17.1

- **A script that was missing for a moment is no longer kept as missing for a year** (found after Names' deploy of 17 December 2026; Stijn: "Fix it"; feedback log, 46). While a deploy spreads across Cloudflare, a page of the new version can reach a server still on the old one, which doesn't have its scripts. Cloudflare sends a path's headers with that "not found" answer too, and for `/_astro/*` the build's `_headers` said a year, `immutable`. A browser caught in those minutes never asked again: the script stayed missing after every reload, and the service worker, which fetched its files through the same store, failed to install, so the tool wasn't kept for offline either. Astro's own retry rescued the parts of a page it loads itself; nothing rescued the rest. Seen on names.eurth.org, where three scripts were still "not found" in one browser a day later with the server long since right.
- **The rule is now `max-age=0, must-revalidate`** for `/_astro/*`, as Cloudflare already says for pages: a browser asks each time and gets "unchanged" (304, no body) for a file it has. From the second visit on the service worker hands the files over without any request, as before.
- **The service worker asks for each file again when it installs** (`cache: 'no-cache'`), past the browser's own store. That is what mends a browser already caught under the old rule: the worker installs with the real files and serves them from then on.
- **Nothing for a tool to do:** `_headers` and `sw.js` are always written by the build, so each tool takes both on its nightly run. In the minutes a deploy spreads a page can still fail to start; now a reload mends it.
- **Checked** in Chrome against a stand-in server that has the script missing at first and present later, the released behaviour beside the new: released, the script stays missing with no request sent and the worker's install fails; new rule, the reload gets the file; new worker under the old rule, the install succeeds and the next load has the script. On names.eurth.org Cloudflare answers 304 with no body to a request that carries the file's ETag, and a "not found" carries none.

## 10 December 2026: 1.17.0

- **Each midnight starts the next night's holder** (Stijn, 10 December 2026, a minute after midnight: "Is the automated release working? Door 1 should have opened by now."; feedback log, 45). It was not: GitHub started none of the hub's twenty-four scheduled runs of 9 December, so no run held the door, and door 1 was opened by hand at 00:03. The half-hourly schedule of 1.16.0 only helps when GitHub starts at least one run in time. So `tool-nightly.yml` takes a new input for the hub, **`last`**, its calendar's last door (`last: '2026-12-25T00:00:00+01:00'`): the run that lets one midnight's build go first starts the holder of the midnight after it, and so on to the last door. From the first door on, no night waits for GitHub's scheduler; the schedule stays as the net under the chain, and the plain nightly run under both. If the next holder can't be started, tonight's door still opens and the run says so. After the last door a run has nothing to do. Without `last` nothing changes: no run starts another night's.
- **The hub's door is held from a day before, not twelve hours.** A run GitHub starts after midnight used to be turned away as too early for the next door; now it holds it, as a run for a tool's own door does. With GitHub five to twenty-three hours late, most runs come after midnight.
- **To stop the chain:** cancel the run that is holding. To start it by hand at any hour: `gh workflow run advent.yml`.

## 5 December 2026: 1.16.0

- **Doors open at midnight, whatever GitHub's scheduler does** (Stijn, 5 December 2026: "a door opens every day at midnight, Brussels time"; feedback log, 44). GitHub started this organisation's scheduled runs five to twenty-three hours late on each of the last six nights, and a launch left to one line of cron would have opened its door that late. The doorkeeper first written for Time (`bin/door.mjs`) is now part of both reusable workflows: `tool-launch.yml` for a tool's own door, and `tool-nightly.yml` with `ahead: true` for the hub, whose door is every midnight in Brussels. A workflow is scheduled every half hour; the first run to arrive in the last stretch before the door holds it, hands on to a fresh run every five hours, and lets the build go in time to deploy on the minute. Every other run steps aside.
- **The starter's `launch.yml`** has the new shape: three cron lines, the inputs `rehearsal` and `relay`, and `actions: write` for handing the door on. A `launch.yml` of the old shape still works as it did, but can't hold a door for a day: each staged tool and the hub's `advent.yml` take the new shape in a change of their own.
- **A rehearsal:** `gh workflow run launch.yml -f rehearsal=+4` walks the whole path in five minutes with a pretend door, and deploys nothing.

## 5 December 2026: 1.15.4

- **The Tools menu on a phone:** on a narrow screen the blue bar wraps and the Tools pill often lands at the left, where its list, hung from the pill's right edge, ran off the left of the screen and could not be read (Stijn, 5 December 2026; feedback log, 43). Up to 720px wide the list now hangs from the bar instead: under it, from gutter to gutter. Wider screens are as before. `eurth-smoke` opens the menu at three widths and fails if any of the list is off the screen.

## 5 December 2026: 1.15.3

- **Seal launches today,** 5 December 2026 at midnight, Brussels time, instead of on Boxing Day (Stijn, 5 December 2026; feedback log, 42). It still has no door, and in `tools.json` it now stands where its date puts it, between the hub and Arms.

## 2 December 2026: 1.15.2

- **Two shortcuts with the same words:** the About window told its rows of keys apart by what they do, so a tool listing two ways to do one thing (Flagwright: Ctrl ⇧ Z and Ctrl Y, both "Redo") would have broken the list. Rows are now told apart by their place.
- **The yurt, smaller:** Stijn's optimised `eurth-yurt-circle.svg` (446 to 333 bytes, drawn the same), merged earlier today, reaches the tools with this release.

## 2 December 2026: 1.15.1

- **Seal launches on Boxing Day,** 26 December 2026 at midnight, Brussels time: a late present after the advent calendar, still without a door (Stijn, 2 December 2026; feedback log, 41).

## 2 December 2026: 1.15.0

Stijn, with Governmint as the example (feedback log, 40): the style guide lacked an About button in the header, the "?" button on the pinned line, and a way back to the blue bar without scrolling to the top. All three are now part of the shell, so every tool gets them on its next nightly update.

- **About, on every page:** `AboutDialog.svelte`, placed by `Page`. What the tool does, where work is kept, where ideas go, the keyboard shortcuts, and this visit's switches (single-key shortcuts, sound, motion). An **About pill in the blue bar** and a **"?" button at the right end of the name's line** open it, and so does the **? key**. On a phone the pill keeps its icon only.
- **A tool describes itself in `defineSite()`:** `about` (a paragraph or two; the description stands in), `keys` (its own shortcuts, listed in the window; "Mod" shows as Ctrl or ⌘) and `makes: false` for a site that makes nothing to keep. `about: false` leaves the suite's About out.
- **Single-key shortcuts can be switched off for the visit** (WCAG 2.1.4): a fourth choice beside theme, sound and motion, read with `shortcutsOn()`. It rides in `window.name` as a fourth part that is only written when shortcuts are off, so a tool still on an older release reads every other visit's choices as before.
- **The blue bar comes back on the way up:** scroll up anywhere and it slides in above the name's line; scroll down and it leaves. `--eu-sticky-top` grows by the bar's height while it shows, as a registered length the browser glides, so a tool's own pinned parts move down with it instead of being covered. Only the reader's own scrolling brings it back; a jump the page makes itself lands where it aimed. Keyboard focus in the bar brings it back too, which also means focus there is no longer out of sight on a scrolled page.
- **A tool with an About of its own keeps it:** `Page` looks for a link to `#about` in the `bar` slot (Governmint's pill) and then adds nothing. Governmint gets the returning blue bar and nothing else.
- `openAbout()`, `aboutWindow()` and `pinnedHeader()` are exported; `--eu-name-height` joins `--eu-topbar-height`.
- `eurth-smoke` checks all of it in real Chrome: the bar back on a wheel up and gone on a wheel down, `--eu-sticky-top` following, a jump leaving the bar away, About opening three ways, and the ? key silent once single keys are off.

## 1 December 2026: 1.14.0

- **Seal in `tools.json`:** id `seal`, at seal.eurth.org, pitch "Signed, sealed, delivered". It comes after the advent calendar, so it has no door. Its launch is a placeholder, 31 December 2027, the same as Seal's `LAUNCH_AT`, so no site shows it. Stijn sets the real date once he has seen Seal, here and in Seal's `LAUNCH_AT` together.

## 29 November 2026: 1.13.0

Stijn's question (feedback log, 38): how do all tools take every tweak made here by themselves? What the package owns already did, every night. What a tool wrote or copied itself never could. So more of each tool moves into the package, and the nightly update gets a safety net.

- **Layouts a tool imports instead of writing:** `MakerPage.astro` (the start page: opening words, the maker, how it works, questions, with its structured data), `MakerLayout.svelte` (the toolbar, the settings beside the result, and under both what leaves; one column on a phone, the result first), `GuidePage.astro`, `GlossaryPage.astro` and `GalleryPage.astro` (terms and tiles given as data, in one list or in groups). A change to any of these arrangements now reaches every tool that uses them on its next nightly update.
- **The parts inside them:** `Section.svelte` (a card with its heading, icon, step and count), `Downloads.svelte` (the "Download as" row), `SaveShareCard.svelte` and `ExportCard.svelte` (the share row and the export panel in their cards), `NextStep.astro` (how a written page ends: to the tool, and from there to Eurth).
- **The starter has no layout of its own left:** its maker lost its `<style>` block, and its five source files went from 643 lines to 391. It is the model for the move.
- **For a layout that wraps `Page` or `PageHead`:** both take `filled`, saying which slots were really given, because a slot handed on always looks filled.
- **A live site only takes new packages that pass in a real browser:** the nightly run now does the accessibility checks and the smoke test on the new build before it deploys new `@eurth` packages to a tool whose door is open. If either fails, the site keeps the packages it had (rebuilt with them, so a newly opened door still reaches its menus), the lockfile is left alone, the run ends red, and the tool's repository gets an issue saying what failed, if its `nightly.yml` grants `issues: write` (the starter's now does). Until now a release that broke a tool's page in the browser would have been deployed.
- Surveyed first: all fifteen tools' makers and pages (28 November). Ten makers share one shape, which is the layout's default; the switches (`pin`, `resultLeft`, `settingsFirst`, `resultWidth`, no settings) cover the differences found.

## 29 November 2026: 1.12.1

What a second look at 1.12.0 found, in Chrome at 1280, 390 and 320px wide and on an 844 by 390 screen, with and without script.

- **Without script nothing is pinned.** On a phone the blue bar wraps to two or three rows; only the script can tell how tall that made it, and with the stylesheet's guess of one row, 52 to 104px of blue stayed on the screen above the name and jumps landed under it. Without script the header now scrolls away, as on a short screen and on paper, and `--eu-sticky-top` is 0.
- **The scroll line is back on a short screen.** Under 420px of height the header isn't pinned, and the line, inside it since 1.12.0, scrolled away with it. There it runs along the top of the screen, as it did before.
- **More checks in a real browser:** `eurth-smoke` now scrolls to the foot of the start page at a phone's width too, and fails if `--eu-sticky-top` or the page's `scroll-padding-top` falls short of the height the line covers, or if the scroll line isn't shown exactly once, under the name. On every page it looks for parts of the tool's own that stick to the top of the screen higher than the line reaches, and names them. Without script it checks that nothing stays pinned.
- **This turns three tools red on their next push to `main`:** Bank, Passport and Seats (see Next), each with a part that stops behind the line. On purpose: the message names the part and the fix. A scheduled launch and the nightly update don't run the smoke test, so no door is held up.

## 28 November 2026: 1.12.0

- **The name's line stays in view** (feedback log, 37): on every page of every tool the blue bar scrolls away and the line with the yurt, the tool's name and "by Eurth" stops at the top of the screen. Wherever a visitor is on a page, Eurth's name is on it. Nothing for a tool to switch on.
- **The scroll line runs under it:** the thin eurth-blue line moved from the very top of the screen to the lower edge of the pinned line.
- **`--eu-sticky-top`:** the height the pinned line covers, kept true by the shell (`pinnedHeader` in `fun.js`) when a line wraps. A tool's own pinned parts say `top: var(--eu-sticky-top, 0px)`; the page's `scroll-padding-top` and the contents list of written pages (`eu-toc`) already use it, so a heading you jump to and a field you tab to stop clear of the line.
- **Short screens and paper:** under 420px of height (a phone on its side, 400% zoom) and in print the header scrolls away as before.
- **A check in a real browser:** `eurth-smoke` scrolls to the foot of the start page and fails if the tool's name is no longer at the top of the screen.
- **Tools that pin parts of their own:** Governmint and Flagwright had their bars moved under the line first, in their own repositories (eurth-government#15, eurth-flag#5). Bank, Passport and Seats pin something too and have still to follow (see Next); none of the three has opened its door. (As released, this line said no other tool pinned anything: that came from copies of the repositories six days old, and was wrong.)

## 22 November 2026: 1.11.0

- **Checks for what only a tool can do** (feedback log, 36): `standardSuites` now includes `adoptionSuite`. A tool's tests fail until it shows a mark of its own on every page, groups its settings into sections, uses `RandomButton`, has a card headed "Save & share" with the share row, and opens each written page with `PageHead` and at least one picture. The messages say what is missing and where to look. The hub and the docs aren't tools and aren't asked; Governmint and Flagwright, which keep their own design, are held to their mark alone.
- **Doors and nightly updates are not held up:** `tool-launch.yml` and `tool-nightly.yml` set `EURTH_SKIP_ADOPTION`, so these checks redden pushes and pull requests only. A tool that is behind still launches on its day and still takes the package's updates.
- This is the one kind of 1.x release that can turn a tool's CI red without the tool changing: on purpose, and on Stijn's word.

## 16 November 2026: 1.10.0

- **A tool's buttons on the name's line** (feedback log, 35): `Page` takes an `actions` slot, at the right end of the line that carries the mark and the name, for Governmint, whose toolbar has always shared that line. One line where there were two.
- **`--eu-gutter`:** a tool that keeps its own design with a narrower gutter sets it on `:root`, and the edges of the header and footer line up with the tool's.

## 16 November 2026: 1.9.0

- **"With thanks"** (feedback log, 34): the footer opens with that heading and a list of short lines, each with its icon, as Governmint first had it, in place of the row of links to the other tools. The other tools are named in the list's last line. A tool adds lines of its own with `ThanksItem.astro` in `Page`'s `thanks` slot; the `inspirations` slot still works and becomes one line.

## 16 November 2026: 1.8.0

Stijn's next round (feedback log, 31 to 33).

- **"Save & share" and "Export", as in Governmint:** `ExportPanel.svelte` is new: a row of formats (Markdown first), a line saying what the chosen one is for, the text itself, Copy text and Download. `ShareButtons` puts Share second and takes the profile's Load and Save as children, so one row makes the "Save & share" card. The handbook asks for the two cards wherever a result has words, with a picture's own downloads beside the picture. This replaces the "Copy and share" and "Save as a file" pair of 1.6.0.
- **More, always:** the share window's More button is there in every browser. Where there is no share sheet it copies the words with the link. The handbook names the suite's share window as the one every tool uses.
- **Every tool has a mark of its own, with the yurt in it:** the handbook now asks for one of each tool, after Governmint's coin and Flagwright's flag: in front of the name in the header (the `mark` slot of 1.7.0), as favicon and home-screen icon, and on the sharing image (`sharingImage({ mark })`). `assets/eurth-yurt.svg` is the yurt alone, to place in a mark. The starter has one: a motto plate carrying the yurt.

## 16 November 2026: 1.7.0

- **A tool's own mark in the header** (feedback log, 30): `Page` takes a `mark` slot, shown in front of the name in place of the yurt, for a tool that had a mark of its own before the suite. Governmint puts its gold coin there, as its own component, so the coin still flips when the name is pointed at.
- **One more pill in the blue bar:** `Page` takes a `bar` slot, after the tool's pages, for Governmint's About.

## 16 November 2026: 1.6.3

Found while restoring Flagwright's own design.

- **`RandomButton` takes `tip`:** the tooltip for as long as there is nothing to lose ("A random flag that tries to look good"); once there is, it says what will be replaced, as before.
- **The handbook names Flagwright** beside Governmint as a tool that keeps its own design.

## 16 November 2026: 1.6.2

Found while restoring Governmint's own design.

- **`eurth-axe` knows the brand's pair in wide colour:** eurth-blue written in Display P3 reads as `#2798d4`, one step from `#2698d4`; the pair is now recognised give or take a step.
- **Targets under the AA setting** are judged by axe-core's own WCAG 2.2 rule (24px, or room around a smaller one) and no longer by the flat measure made for the suite's 44px, which flagged a slider's thin track.

## 16 November 2026: 1.6.1

- **The foot's icons, as Governmint had them** (feedback log, 28): a globe for Map, a newspaper for News, a heart with a pulse through it for Status, speech bubbles for Forums. They are Font Awesome icons that draw their own outline and fill in when pointed at (`draw` on `Fa` and `Icon` now does that anywhere).

## 16 November 2026: 1.6.0

Stijn's third round (feedback log, 23 to 27).

- **The bars' pills, turned round:** a pill in the blue bars is eurth-blue with a white outline and a white label; the page you're on is the white pill with the eurth-blue label (it was filled with night). The Tools menu, the Deluminator and the foot's links follow.
- **What is chosen is eurth-blue, everywhere:** `--selected` is eurth-blue and `--on-selected` white in both themes, for chosen options, pressed switches, step numbers and sliders, as on eurth.org and in Governmint. A label that size on eurth-blue is 3.2:1, short of WCAG AA; it is the brand's pair and kept on Stijn's word. `eurth-axe` lets that one pair through its contrast rules, and Lighthouse's own contrast audit is left out (it can't tell the pair from a mistake).
- **Markdown's own mark:** Copy Markdown wears `faMarkdown`, and so does the starter's Markdown download.
- **Copying and saving, apart:** the handbook asks for two groups under their own headings, "Copy and share" and "Save as a file", and the starter's result side is built that way.
- **A live tool keeps its own design:** the handbook now says so, after the Governmint branch was restyled to the suite's rules and should not have been. For such a tool: `scrollLine: false` in `defineSite()` leaves out the suite's scroll line, and `"eurth": { "axe": { "level": "aa", "targets": 24 } }` in its `package.json` holds it to WCAG AA and 24px targets. Both on Stijn's word only.
- **`RandomButton` as a dice:** `iconOnly` and `class`, for a Random that sits beside a field.

## 16 November 2026: 1.5.0

Stijn's second round on the shell, four points (feedback log, 19 to 22).

- **Spaces beside links are kept:** since Astro 7 a line break next to a link in a page's source lost its space ("made byOrioni forEurth"). The integration now sets `compressHTML: true`, which keeps every space that shows, so each tool is right again the next time it is built, with no change of its own. The Pages suite gains a check: a word that runs straight into a link fails the build.
- **The scroll line:** a thin eurth-blue line along the top of the screen grows as the reader scrolls, on every page, as Governmint's does. `scrollLine()` in the shell reads the scroll position and the stylesheet draws it; without script it isn't shown.
- **Sections of a tool:** `eu-card-title` (a heading with an icon), `eu-step` (the number of a step) and `eu-count`, lifted from Flagwright and Governmint, and a handbook rule: settings that belong together share a card under a heading with an icon, numbered where the order matters. The starter's maker is built that way.
- **One footer bar for every tool:** the icons in the blue bar at the foot (Forums, Map, News, Status, Join Eurth) are set once, in the shell, since 1.4.0. They differed between sites because the sites were on different versions; they are the same everywhere once each site has taken 1.4.0 or later (the hub on its nightly run, Flagwright and Governmint when their pull requests are merged).

## 16 November 2026: 1.4.1

Found while bringing Flagwright and Governmint onto 1.4.0.

- **`RandomButton` can be pressed from elsewhere:** bind the component and call `press()` for a keyboard shortcut or a second control; it asks the first time, as a click does. One yes now answers for every Random on the page.
- **Random is red only while there is something to lose:** with `guard` false it is a plain button; with `guard` true it stays red when pointed at and keeps its tooltip, also after the one yes.
- **A disabled risky button stays quiet:** `eu-btn--risky` no longer turns red when it can't be pressed.
- **Tooltips are no longer covered** by something placed after their button: the button comes forward while pointed at.
- **A picture on its own in `eu-figures`** keeps the size of the paired ones; on a phone they stack.

## 16 November 2026: 1.4.0

Stijn's review of the shell, nine points (feedback log, 10 to 18). A new look for every site on the shell, with nothing a tool relies on removed.

- **The header is a blue bar with white pills, as on eurth.org:** the tool's pages, the Tools menu and the Deluminator sit in an eurth-blue bar; the yurt, the name, "by Eurth" and the tagline sit under it on the page's own ground. The page you're on is the pill filled with night. The usual pages get an icon by themselves, a page of a tool's own takes one (`pages[].icon`), and on a phone the other pages show their icons only.
- **Join Eurth has left the header:** it is in a blue bar at the foot of the page, with Forums, Map, News and Status.
- **"Orioni" in the footer goes to the forum:** the profile at eurth.org/u/orioni, no longer the wiki.
- **The footer lines up with the page:** its text sits in the same centred column as the content, on any width of screen. `eu-column` and `eu-bar` are that column, for anything else that should line up.
- **White on eurth-blue:** primary buttons, the Join Eurth pill and the pill on sharing images now carry white labels, as the forum does. White with eurth-blue is 3.2:1, so the pair is the suite's one exception to AAA: it is held to AA for large text and only ever set at 19px bold (`BRAND_TEXT` in the contrast pairs; `eurth-axe` lets it through the AAA rule at that size and nowhere else).
- **line-md, everywhere it fits:** every line-md icon is in `@eurth/style/line`, drawn by `Line.astro` and `Line.svelte`. They draw themselves when the page opens, when they scroll into view and when their button is pointed at; with reduced motion each shows its finished drawing. The shell now uses them in the blue bars, the share row (a tick draws itself once something is copied), the footer's hearts, the sound and motion switches, Install app, the offline note and the dialogs.
- **Random that warns once:** `RandomButton.svelte`. Pointing at it turns it red and says what will be replaced; the first click asks; after one yes it never asks again. `eu-btn--risky` and `eu-btn--danger` are there for any other action that throws work away.
- **Markdown:** `ShareButtons` takes `markdown` and shows Copy Markdown; `markdownTable()` writes a table. The handbook now asks for Markdown wherever a result has words, in the share row and among the downloads.
- **Written pages with pictures:** `PageHead.astro`, `Figure.astro`, `Note.astro` and `Toc.astro`, and classes for a contents column, figures side by side with "Does" and "Doesn't", glossary cards, a gallery of tiles and a closing panel. The starter's guide, glossary and templates are rebuilt from them, with pictures the tool draws itself, and the handbook says a page of bare text is not done.
- **The starter** has all of it: Random, Copy Markdown and a Markdown download, line-md icons, and the three illustrated pages.

Not changed: the theme tokens, the link format, the service worker, and every class, prop and export from 1.3.0.

## 16 November 2026: 1.3.0

Found while checking Passport in Safari.

- **A picture named for what the browser made:** `pictureFilename(name, picture, asked)` takes a file's ending from the picture itself, and gives a sentence for a toast when that isn't what was asked for. Safari 27 can't make WebP from a canvas: asked for `image/webp`, it hands back a PNG without saying so, so a WebP button saved a PNG called `.webp`. Firefox 159 and Chrome make real WebP. `svgToPicture()` and `download()` are as they were; a tool gets the fix by naming its pictures with the new helper (see Next).

## 15 November 2026: 1.2.1

- **The hub is live early:** tools.eurth.org opened on 15 November 2026 on Stijn's word, with every door still locked, so its launch in `tools.json` moves from 9 December to 15 November. Every site on the shared shell gains the "All tools" link in its header and footer the next time it is built: style.eurth.org has it, and Flagwright and Governmint get it when they move onto the shell (see Next). The handbook on style.eurth.org now shows its Launch section. The fifteen doors keep their dates, 10 to 24 December.

## 15 November 2026: 1.2.0

Found while moving Governmint onto the shared shell.

- **Kept once fetched:** files left out of the first download with `offlineSkip` (a gallery of flags, say) are now kept from the moment they are first shown, so they are there offline afterwards.
- **`ShareButtons` tells you when Share is opened:** an `onshare` callback, beside `oncopy`.
- **`ref()` and `wikipedia()` for browser code:** exported from `@eurth/style` as well as `@eurth/style/build`.
- **`eurth-smoke` and one-page tools:** the start page is always opened offline, also when a tool has no pages of its own in the header.
- **`eurth-axe` and inputs that aren't drawn:** an input that is `display: none`, or whose label is itself kept out of sight, is no longer measured as a target.
- **The starter checks its Svelte components' types:** `npm run check` is `astro check && svelte-check`.

## 15 November 2026: 1.1.1

Found while moving Flagwright onto the shared shell.

- **Old caches are cleared:** the service worker now removes every cache on the site but its current one, so what an older, differently named service worker kept (Flagwright's and Governmint's own, before the shared shell) no longer stays on returning visitors' devices.
- **`eurth-smoke` waits longer for a cold start:** up to three minutes for `wrangler dev` on a busy machine.
- **The web manifest's description** is the site's description as written, no longer the tagline and the description run together.

## 14 November 2026: 1.1.0

- **`eurth-smoke`:** the built site in real Chrome, served by `wrangler dev` under its real headers. It checks what unit tests can't: nothing blocked by the Content-Security-Policy, the theme before the first paint and from page to page, nothing stored, the service worker, every page offline, and real HTML without script. Every tool has it as `npm run smoke`, and the tools' CI runs it on `main`.
- **The profile's schema at its address:** style.eurth.org/schemas/eurth-profile-1.json, in builds made after the last door has opened, so it arrives by itself on the nightly run.
- **`eurth-axe` and hidden inputs:** an input kept out of sight is measured by its label, the thing that is actually pressed, so a file picker behind a button no longer counts as a 1 by 1 pixel target. Both browser checks are also more patient on a busy machine.
- **The tools' CI only runs what the lock file installed:** `npx --no-install`, so a command is never fetched from the registry by name.
- **Proved:** a tool locked to 1.0.0 moves to the newest 1.x with the nightly run's update step, also on a machine with no SSH keys; and the shared CI workflow runs from the tools' own repositories.

## 14 November 2026: 1.0.1

- **Seasonal yurts switched on:** Valentine's Day (1 to 14 February), Earth Day (16 to 22 April), Halloween (October) and December join Pride, so the header's yurt dresses for all five of the design kit's events.

## 14 November 2026: 1.0.0

The first release: everything a tool needs to look and behave like the rest of the suite.

- **Tokens:** `tokens.json`, in the Eurth design kit's shape, built into `dist/eurth.css`: custom properties for the light theme and Night, and base styles for buttons, the Join Eurth pill, options, chips, fields, sliders, cards, dialogs, focus rings, tooltips and toasts. Text colours for errors, successes and cautions that reach WCAG AAA.
- **The shell:** `Page.astro` (head tags, sharing tags, structured data, skip link), `Header.astro` (the yurt, the tool's pages, the Tools menu, the Deluminator, the Join Eurth pill) and `Footer.astro` (the rest of Eurth, the promises, the credits, this visit's switches).
- **Components:** `Deluminator`, `ShareButtons` with `ShareDialog`, `Toast`, `OfflineNote`, `InstallButton`, `VisitSwitches`, `Icon` and `Fa`.
- **Nothing stored:** the theme, sound and motion choices last for the visit, carried in `window.name`; the head script sets the theme and the browser's theme colour before the first paint.
- **A design in its link:** `encodeState`, `decodeState` and friends put a versioned state in the query string.
- **Delights:** click answers, the paper plane, `playTones`, "Nice." on 69, the Konami emu, beating hearts and the seasonal yurt (Pride switched on).
- **`tools.json`:** every tool with its address, pitch and launch date; menus and footers show only what has launched when a site is built, and GitHub links wait for 25 December 2026.
- **The Astro integration:** `eurth(site)` writes the security headers with script hashes, the service worker, the web manifest, `robots.txt` and `llms.txt`.
- **Checks for every tool:** `standardSuites()` (contrast, headers, privacy, no spoilers, pages, launch), `eurth-axe` (WCAG 2.2 AAA rules and 44px targets, both themes) and a Lighthouse configuration.
- **Workflows:** reusable CI, nightly update and launch workflows for the tools; a release workflow that moves the `v1` tag.
- **A guard on version 1:** a snapshot of the public surface, so nothing a tool relies on can disappear without a version 2.
- **The starter:** the smallest tool that passes every check, proved in CI on each change.
- **style.eurth.org:** the components in both themes, the tokens with their contrast, and the handbook.
- **`HANDBOOK.md`:** the rules, for whoever builds a tool.

## Not planned

- **Browser storage of any kind** (cookies, localStorage, sessionStorage, IndexedDB): the suite's promise is that nothing is stored. A choice lasts for the visit; a design lives in its link or in the profile file. The one exception is the Big Fat Quiz's sign-in, which says so itself (`keeps`, 1.19.0).
- **Fonts, icons or scripts from another address:** nothing is loaded at run time from anywhere but the tool itself.
- **A client-side router:** every page is real HTML and loads as one; the visit's choices travel without it.
- **Per-tool themes or colours:** a tool's character comes from what it does and how it speaks, not from a palette of its own.
- **Publishing to the npm registry:** tools install from GitHub by tag, which needs no account and no token.
- **Analytics, even privacy-friendly ones:** "no analytics" is in every footer.
- **Donation links.**
- **A year in the browser for the hashed files** (`immutable`): a `_headers` rule can't tell a found file from a missing one, so the same year goes to a "not found" (1.17.1). Telling them apart needs a Worker script, which the suite does without; the service worker already spares a returning visitor the requests.
