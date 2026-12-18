# Feedback log

Every numbered point from the reviews, and the release that did it. The releases themselves are in [roadmap.md](../roadmap.md).

| # | Asked for | Done |
| --- | --- | --- |
| 1 | The theme choice carried in `window.name`, for the visit only | 1.0.0 |
| 2 | Door order from the hub's board, with Cities fourth | 1.0.0 (`tools.json`) |
| 3 | Seasonal yurts as SVG, shown on the docs site for approval first; the Discord files left alone | 1.0.0 (only Pride is switched on) |
| 6 | The four other seasonal yurts switched on | 1.0.1 |
| 7 | Carry on with the roadmap: the smoke test in CI, the profile's schema at its address | 1.1.0 |
| 8 | Flagwright and Governmint onto the shared shell | Under way, on a `shared-shell` branch in each; what it turned up in this package went into 1.1.1 and 1.2.0 |
| 9 | A WebP download that Safari answers with a PNG is named `.png`, for every tool | 1.3.0 (`pictureFilename()`; each tool still has to call it) |
| 10 | Header: the big Join Eurth pill is too obvious; it belongs in the footer | 1.4.0 (in the blue bar at the foot of every page) |
| 11 | Footer: its text hugs the left edge on big screens, not the centred column | 1.4.0 (`eu-column`) |
| 12 | Icons: line-md was asked for, and hardly any were in use | 1.4.0 (`@eurth/style/line`, `Line`, used across the shell; each tool still has its own toolbar to do) |
| 13 | Random on every tool, red when pointed at, warning the first time only | 1.4.0 (`RandomButton.svelte`) |
| 14 | Subpages look basic; add pictures where relevant | 1.4.0 (`PageHead`, `Figure`, `Note`, `Toc`, the page classes, the starter's pages; each tool still has its own pages to do) |
| 15 | White labels on eurth-blue, as on the forum, on pages and on sharing cards | 1.4.0 (at 19px bold: AA for large text, the one exception to AAA) |
| 16 | A blue header with white buttons and blue labels, as on Governmint, Flagwright and eurth.org | 1.4.0 |
| 17 | Export and save: Markdown is often missing | 1.4.0 (`markdown` on `ShareButtons`, `markdownTable()`, a handbook rule; each tool still has its own exports to do) |
| 18 | Footer: "Orioni" links to the profile on eurth.org, not to iiwiki | 1.4.0 (`EURTH.orioni`) |
| 19 | A progress bar while scrolling, as Governmint has | 1.5.0 (the scroll line, on every page) |
| 20 | Settings grouped into sections: a shared ground, a bigger title with an icon, a number where it helps | 1.5.0 (`eu-card-title`, `eu-step`, `eu-count`, a handbook rule, the starter; each tool still has its own maker to do) |
| 21 | In-line links missing a space here and there, in Flagwright's footer and other tools | 1.5.0 (`compressHTML: true` in the integration, and a check in the Pages suite) |
| 22 | Footer bar icons differ between tools | 1.5.0 (they are set once in the shell since 1.4.0; the sites were on different versions) |
| 23 | The reworked Governmint is unacceptable: its perfected design, sticky navigation included, must never be replaced by a lesser one | 1.6.0 gives a live tool the means to keep its design (`scrollLine: false`, `eurth.axe`) and the handbook the rule; the restoring itself is on Governmint's branch |
| 24 | Header: the active pill white with a white outline and eurth-blue text; the others eurth-blue with a white outline and white text | 1.6.0 |
| 25 | The Markdown button uses the correct Markdown icon | 1.6.0 (`faMarkdown`) |
| 26 | Split the buttons for copying and for saving | 1.6.0 (a handbook rule and the starter; each tool has its own to do) |
| 27 | Active buttons are eurth-blue, everywhere | 1.6.0 (`--selected`, `--on-selected`) |
| 28 | Footer icons: Map always a globe, News a newspaper, Status a heart with a sparkline through it, as on Governmint | 1.6.1 |
| 29 | Flagwright too stays as it is live ("Keep it like it is in the first image") | 1.6.3 names it in the handbook; the restoring itself is on Flagwright's branch |
| 30 | Governmint's header: the gold coin in front of the name, still animated when pointed at; no Preview badge, no counter | 1.7.0 (the `mark` slot of `Page`); the rest is in Governmint |
| 31 | Governmint's two sections, "Save & share" and "Export", for all tools where it makes sense | 1.8.0 (`ExportPanel.svelte`, children on `ShareButtons`, a handbook rule, the starter; each tool has its own to do) |
| 32 | The share window with "More" is the gold standard | 1.8.0 (More is always there; the handbook names the suite's window as the only one) |
| 33 | Governmint and Flagwright have marks of their own that reuse the yurt; every tool should have a similar nod and wink | 1.8.0 (a handbook rule, `assets/eurth-yurt.svg`, `sharingImage({ mark })`, the starter's own mark; each tool has its own to draw) |
| 34 | The footer should open with "With thanks", as the original Governmint did, not with a row of links to the tools | 1.9.0 |
| 35 | "You've effectively ruined the Governmint header": the logo on one line and the buttons on the next is wasted space; they belong on the same line | 1.10.0 (`Page`'s `actions` slot, `--eu-gutter`); the rest is in Governmint |
| 36 | "How do we make sure all the other tools automatically apply the same updates?" Answer agreed: checks that fail until a tool has done its part, and an issue in each tool's repository | 1.11.0 (`adoptionSuite`, skipped on launch and nightly); issues opened on 22 November 2026 |
| 37 | "On all websites, this part of the header needs to become sticky, with the progress bar underneath. Remember: we're promoting Eurth here." (the line with the yurt, the tool's name and "by Eurth") | 1.12.0 (the header pins its name line, the scroll line moves under it, `--eu-sticky-top` for a tool's own pinned parts); Governmint's and Flagwright's bars moved under it in their own repositories |
| 38 | "How can we make it so that all tools built with this style guide auto-update to the later version and include any and all tweaks we make there? That's how I'd expect a styleguide to work." | 1.13.0: layouts a tool imports instead of writing (`MakerPage`, `MakerLayout`, `GuidePage`, `GlossaryPage`, `GalleryPage` and their parts), the starter moved onto them, and a nightly update that only deploys new packages which pass in a real browser. Each tool still has to make the move once |
| 4 | style.eurth.org deployed through CI, showing only tools that have launched | 1.0.0 |
| 5 | Node 26 for building and in every CI workflow | 1.0.0 |
| 39 | Seal (seal.eurth.org) in `tools.json`, with the pitch "Signed, sealed, delivered", kept out of every site until its launch date is set (Stijn, 29 November 2026). | 1.14.0: added with a placeholder launch, 31 December 2027. |
| 40 | "Missing from the style guide: an 'About' button in the header to open the modal (see gov.eurth.org and what it explains); the '?' button on the sticky header; when scrolling up, I want the blue header to re-appear as well, allowing users to switch day/night and see the about. Make these elements part of the core style guide for all our tools." (Stijn, 2 December 2026) | 1.15.0: `AboutDialog.svelte` with `Page`, its pill in the blue bar, its "?" button on the name's line and the ? key; `about` and `keys` in `defineSite()`; single-key shortcuts as a fourth choice for the visit; the blue bar back on the way up, with `--eu-sticky-top` following. Governmint keeps its own About. |
| 41 | "Launch perhaps on boxing day, as a late follow-up present to the advent calendar." (Stijn, 2 December 2026) | 1.15.1: Seal's launch in `tools.json` is 26 December 2026, 00:00 Brussels time. |
| 42 | "Push to live": launch Seal now, not on Boxing Day (Stijn, 5 December 2026). | 1.15.3: Seal's launch in `tools.json` is 5 December 2026, 00:00 Brussels time. |
| 43 | "Noticed a thing in mobile where the 'Tools' dropdown menu overflow to the left when opened. This make the menu items difficult to read." and "Include an 'About' modal with info about the tool, like we have on the gov and flag subdomains. Make the same available via the '?' button in the sticky header." (Stijn, 5 December 2026) | 1.15.4: on a phone the Tools menu's list hangs from the blue bar, gutter to gutter, and `eurth-smoke` checks it stays on the screen. About: every site built with `Page` has the window, its pill and its "?" button since 1.15.0 (checked live on 5 December on every page of Seal, Flagwright, the hub and the docs site; Governmint has its own). Only the Community Board, which copies the shell by hand, had neither, and its Tools pill sits furthest left on a phone: it gets its own About, pill and "?" button, laid out as the suite's, in eurth-board#1. |
| 44 | Doors must open at midnight, Brussels time, as tools.eurth.org announces, although GitHub starts scheduled runs 5 to 23 hours late (Stijn, 5 December 2026: "midnight it is"). | 1.16.0: the doorkeeper (`bin/door.mjs`, from Time) in `tool-launch.yml` and in `tool-nightly.yml` with `ahead: true`; the starter's `launch.yml` scheduled every half hour, with a rehearsal. |
| 45 | "Is the automated release working? Door 1 should have opened by now." (Stijn, 10 December 2026, 00:01) It was not: GitHub started none of the hub's scheduled runs of 9 December, and door 1 was opened by hand at 00:03. | 1.17.0: with `last` (the calendar's last door) the run that opens one midnight starts the holder of the next, so only the first night depends on GitHub's scheduler; the hub's door is held from a day before, so a run that comes after midnight holds the next one. |
| 46 | After Names' deploy of 17 December 2026 its scripts answered "not found" for a few minutes, and a browser kept those answers for a year: the script stayed missing and the tool was not kept for offline. Reported to Stijn with the cause in this package's `_headers`; "Fix it" (Stijn, 18 December 2026). | 1.17.1: `/_astro/*` is `max-age=0, must-revalidate`; the service worker asks for each file again when it installs. |
| 47 | "On Mobile, the tool tip is cut off." (Stijn, 5 December 2026, with a screenshot of Seal's Beeswax pill), then "Yes, in the suite". | 1.18.0: every tooltip takes the side with room and keeps within the screen; `eurth-smoke` checks each one at 390 and 320px wide. |
