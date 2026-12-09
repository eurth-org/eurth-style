#!/usr/bin/env node
// @ts-check
/*
 * The doorkeeper: it makes a door open at its time, whatever GitHub's scheduler does. The
 * suite's reusable workflows run it first (tool-launch.yml for a tool's own door, and
 * tool-nightly.yml with ahead: true for the hub, whose door is every midnight in Brussels).
 * First written for Time (eurth-org/eurth-time, tools/launch-gate.mjs), and proven there.
 *
 * Why it exists. GitHub starts this organisation's scheduled runs hours late: five to
 * twenty-three hours, on every night measured in November and December 2026. A launch left to
 * one line of cron opens its door in the small hours, or the next afternoon. So the workflow is
 * scheduled every half hour for a day and a half, and whichever run GitHub starts first inside
 * the last stretch before the door picks it up and holds it:
 *
 *   - Too early (before the horizon): nothing to do. Not an error.
 *   - Inside the horizon: hold. A job may not run longer than six hours, so a run holds for
 *     five at most and then hands the door to a fresh run of the same workflow, which GitHub
 *     starts at once (a run started by a workflow is not a scheduled one, and doesn't queue).
 *   - At the release time before the door: go. The workflow builds, waits and deploys on the minute.
 *   - After a tool's door: go at once, unless the site is already live.
 *   - While one run holds the door, every other run steps aside. Not an error either.
 *
 * The hub's door is every midnight, so one night's run can see to the next: told the calendar's
 * last door (LAST), the run that lets a midnight's build go starts the holder of the midnight
 * after it, and so on to the last. From the first door on, no night waits for GitHub's scheduler;
 * the half-hourly schedule stays as the net under it. On 9 December 2026 GitHub started none of
 * the hub's twenty-four runs, and door 1 was opened by hand.
 *
 * Handing on needs the caller to grant actions: write and to pass its two inputs along (see the
 * starter's launch.yml). Without them a run still opens the door when it starts close enough to
 * it, as the single evening cron always did.
 *
 * A rehearsal walks the same path in a few minutes with a door that isn't real, and never lets
 * anything be deployed:  gh workflow run launch.yml -f rehearsal=+4
 *
 * No dependencies and no install: it runs on the Node a GitHub runner already has.
 */
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** The times the doorkeeper keeps for a tool's own door, in seconds. */
export const TIMES = Object.freeze({
  /** How long before the door the launch is let go. It refuses above three hours; this leaves ten minutes for a runner to start. */
  release: 170 * 60,
  /** The longest one run holds before handing on. A job is stopped at six hours; this stays well inside. */
  hold: 300 * 60,
  /** How long before the door a run starts holding. Earlier than this, it has nothing to do. */
  horizon: 24 * 60 * 60,
});

/**
 * The same for the hub, whose door is every midnight in Brussels: its build refuses above two
 * hours, and a run that comes after midnight belongs to the next one. It holds from a day
 * before, as a tool's does: a run GitHub starts in the small hours is the next midnight's holder,
 * not one that came too early (with twelve hours, the runs of 9 December 2026 would all have
 * been turned away had they come after midnight, and none came before it).
 */
export const MIDNIGHT_TIMES = Object.freeze({ release: 40 * 60, hold: 300 * 60, horizon: 24 * 60 * 60 });

/** The same, for a rehearsal: a door a few minutes away, a minute at a time. */
export const REHEARSAL_TIMES = Object.freeze({ release: 60, hold: 60, horizon: 60 * 60 });

/**
 * The file of the workflow that called, from GITHUB_WORKFLOW_REF
 * ("eurth-org/eurth-arms/.github/workflows/launch.yml@refs/heads/main"): the one whose runs
 * count as holders, and the one a run hands the door to. Throws when there is none.
 * @param {string} ref
 */
export function workflowOf(ref) {
  const file = /\/\.github\/workflows\/([\w.-]+\.ya?ml)@/.exec(ref)?.[1];
  if (!file) throw new Error(`No workflow file in "${ref}".`);
  return file;
}

/**
 * The coming midnight in Brussels, in milliseconds: the hub's door. At midnight itself, the next one.
 * @param {number} now
 */
export function nextBrusselsMidnight(now) {
  const parts = (/** @type {number} */ at) => {
    const found = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(at)).map((part) => [part.type, Number(part.value)]));
    return { ...found, wall: Date.UTC(found.year, found.month - 1, found.day, found.hour, found.minute, found.second) };
  };
  const here = parts(now);
  // Tomorrow's date there, at 00:00 on the wall; then the moment the wall shows it (the offset can differ across a clock change).
  const wall = Date.UTC(here.year, here.month - 1, here.day + 1);
  let at = wall - (here.wall - Math.floor(now / 1000) * 1000);
  at = wall - (parts(at).wall - at);
  return at;
}

/**
 * The calendar's last door from the hub's "last" input, in milliseconds: a time with its offset
 * ("2026-12-25T00:00:00+01:00"). Null when none is given; throws when it is no time.
 * @param {string} input
 */
export function lastOf(input) {
  const at = input.replace(/\s+/g, '');
  if (at === '') return null;
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/.test(at) || Number.isNaN(Date.parse(at))) throw new Error(`"last" is the calendar's last door, a time with its offset, not "${at}".`);
  return Date.parse(at);
}

/**
 * The hub's door after this one, in milliseconds: the midnight in Brussels that follows it. Null
 * when the calendar has no later door, or no last door was given (then no run starts another night's).
 * @param {number} door @param {number | null} last
 */
export function doorAfter(door, last) {
  if (last === null) return null;
  const next = nextBrusselsMidnight(door);
  return next <= last ? next : null;
}

/**
 * What a run was handed: the id of the run before it and, for the hub, the door that run was holding.
 * "" is no relay. Throws on anything else. @param {string} input
 * @returns {{ before: number, door: number | null } | null}
 */
export function relayOf(input) {
  const text = input.trim();
  if (text === '') return null;
  const found = /^(\d+)(?:@(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z))?$/.exec(text);
  if (!found || (found[2] && Number.isNaN(Date.parse(found[2])))) throw new Error('"relay" is set by the workflow itself. Leave it empty.');
  return { before: Number(found[1]), door: found[2] ? Date.parse(found[2]) : null };
}

/**
 * @typedef {{ action: 'skip', why: 'open' | 'held' | 'early' | 'over', say: string }
 *   | { action: 'go', why: 'in-time' | 'late', say: string }
 *   | { action: 'hold', seconds: number, then: 'go' | 'relay', say: string }} Decision
 */

/** A length of time in words: "2 hours 50 minutes", "18 days". @param {number} seconds */
export function span(seconds) {
  const minutes = Math.max(0, Math.round(seconds / 60));
  // From two days up, days say it better, and the minutes no longer matter.
  if (minutes >= 48 * 60) return `${Math.round(minutes / (24 * 60))} days`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
  if (rest > 0 || hours === 0) parts.push(`${rest} ${rest === 1 ? 'minute' : 'minutes'}`);
  return parts.join(' ');
}

/**
 * What a run does, from what it knows.
 * @param {object} facts
 * @param {number} facts.now    the time, in milliseconds
 * @param {number} facts.door   the door's time, in milliseconds
 * @param {boolean} facts.live  whether the site already answers at its address
 * @param {boolean} facts.held  whether another run, started before this one, is still going
 * @param {boolean} facts.relay whether this run was started by the run before it, to take the door over
 * @param {number | null} [facts.last] for the hub: the calendar's last door, in milliseconds, when it was told one
 * @param {{ release: number, hold: number, horizon: number }} [facts.times]
 * @returns {Decision}
 */
export function decide({ now, door, live, held, relay, last = null, times = TIMES }) {
  if (live) return { action: 'skip', why: 'open', say: 'The door is open already: the site answers at its address. Nothing to do.' };
  if (last !== null && door > last) return { action: 'skip', why: 'over', say: "The calendar's last door has opened. Nothing to do." };
  // The run that was handed the door keeps it; anyone else steps aside for whoever came first.
  if (held && !relay) return { action: 'skip', why: 'held', say: 'Another run is already holding the door. Nothing to do.' };
  const wait = (door - now) / 1000;
  if (wait <= 0) return { action: 'go', why: 'late', say: `The door's time passed ${span(-wait)} ago and the site is not live: launching at once.` };
  if (wait <= times.release) return { action: 'go', why: 'in-time', say: `The door opens in ${span(wait)}: building now, deploying on the minute.` };
  if (wait > times.horizon && !relay) return { action: 'skip', why: 'early', say: `The door opens in ${span(wait)}. A run picks it up in the last ${span(times.horizon)} before it. Nothing to do yet.` };
  const until = wait - times.release;
  return until <= times.hold
    ? { action: 'hold', seconds: until, then: 'go', say: `The door opens in ${span(wait)}. Holding for ${span(until)}, then building for it.` }
    : { action: 'hold', seconds: times.hold, then: 'relay', say: `The door opens in ${span(wait)}. Holding for ${span(times.hold)}, then handing the door to a fresh run.` };
}

/**
 * Whether another run holds the door: one of this workflow's runs that is still going and was
 * started before this one. The run that handed the door over doesn't count: it is on its way out.
 * @param {{ id: number, status: string }[]} runs
 * @param {number} me the id of this run
 * @param {number | null} [before] the id of the run that handed over to this one
 */
export function heldByAnother(runs, me, before = null) {
  return runs.some((run) => run.status !== 'completed' && run.id !== me && run.id !== before && run.id < me);
}

/** The door's time from the text of LAUNCH_AT, in milliseconds. Throws when it is no time. @param {string} text */
export function doorOf(text) {
  const at = text.replace(/\s+/g, '');
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/.test(at) || Number.isNaN(Date.parse(at))) throw new Error(`LAUNCH_AT doesn't hold a time with its offset: "${at}".`);
  return Date.parse(at);
}

/** The site's address from the text of wrangler.jsonc: its custom domain. Throws when there is none. @param {string} text */
export function siteOf(text) {
  const host = /"pattern"\s*:\s*"([a-z0-9.-]+)"/.exec(text)?.[1];
  if (!host) throw new Error('wrangler.jsonc names no custom domain.');
  return `https://${host}`;
}

/**
 * A rehearsal's pretend door, in milliseconds: "+4" is four minutes from now, and a run handed
 * the door is told the same moment as a time. Null when this is no rehearsal. Throws on anything else.
 * @param {string} input @param {number} now
 */
export function rehearsalDoor(input, now) {
  const text = input.trim();
  if (text === '') return null;
  const minutes = /^\+(\d{1,2})$/.exec(text);
  if (minutes) return now + Number(minutes[1]) * 60_000;
  if (/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(text) && !Number.isNaN(Date.parse(text))) return Date.parse(text);
  throw new Error(`A rehearsal is "+4" for a door four minutes away, not "${text}".`);
}

/**
 * Whether the launch is let go. A rehearsal never lets it go, whatever was decided.
 * @param {Decision} decision @param {boolean} rehearsal
 */
export const lets = (decision, rehearsal) => !rehearsal && decision.action === 'go';

/* What follows talks to GitHub and to the clock, and runs only on a runner. */

const sleep = (/** @type {number} */ ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Says something in the run's log, on its summary page and as a notice on the run. @param {string} words */
function say(words) {
  console.log(`::notice title=The door::${words}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${words}\n\n`);
}

/**
 * @param {string} path @param {RequestInit} [init]
 * @returns {Promise<Response>}
 */
async function github(path, init = {}) {
  const url = `${process.env.GITHUB_API_URL ?? 'https://api.github.com'}/repos/${process.env.GITHUB_REPOSITORY}${path}`;
  let last = /** @type {unknown} */ (null);
  // The API has its moments: three tries, a little further apart each time.
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'X-GitHub-Api-Version': '2022-11-28', ...init.headers },
        signal: AbortSignal.timeout(30_000),
      });
      if (response.ok) return response;
      last = new Error(`${init.method ?? 'GET'} ${path}: ${response.status} ${await response.text()}`);
    } catch (error) {
      last = error;
    }
    await sleep(attempt * 5000);
  }
  throw last;
}

/** The calling workflow's newest runs. @param {string} workflow @returns {Promise<{ id: number, status: string, event: string }[]>} */
async function runs(workflow) {
  const response = await github(`/actions/workflows/${workflow}/runs?per_page=100`);
  const body = /** @type {{ workflow_runs: { id: number, status: string, event: string }[] }} */ (await response.json());
  return body.workflow_runs.map((run) => ({ id: run.id, status: run.status, event: run.event }));
}

/** Whether the site answers as itself at its address. @param {string} site */
async function isLive(site) {
  try {
    const response = await fetch(`${site}/robots.txt`, { redirect: 'manual', signal: AbortSignal.timeout(20_000) });
    return response.ok && (await response.text()).includes(`Sitemap: ${site}/`);
  } catch {
    // No such address yet: that is what a closed door looks like.
    return false;
  }
}

/** Waits until a moment, saying so now and then, whatever the timers do. @param {number} until milliseconds */
async function holdUntil(until) {
  let told = Date.now();
  while (Date.now() < until) {
    await sleep(Math.min(30_000, until - Date.now()));
    if (Date.now() - told >= 15 * 60_000 && Date.now() < until) {
      told = Date.now();
      console.log(`Still holding the door: ${span((until - Date.now()) / 1000)} to go.`);
    }
  }
}

async function main() {
  const me = Number(process.env.GITHUB_RUN_ID);
  const workflow = workflowOf(process.env.GITHUB_WORKFLOW_REF ?? '');
  const midnight = (process.env.DOOR ?? 'launch') === 'midnight';
  const relay = relayOf(process.env.RELAY ?? '');
  const before = relay?.before ?? null;
  const last = midnight ? lastOf(process.env.LAST ?? '') : null;
  const pretend = rehearsalDoor(process.env.REHEARSAL ?? '', Date.now());
  const rehearsal = pretend !== null;
  // A tool's door is in LAUNCH_AT. The hub's is the coming midnight in Brussels, fixed by the first run that holds it.
  const door = pretend ?? (midnight ? (relay?.door ?? nextBrusselsMidnight(Date.now())) : doorOf(readFileSync('LAUNCH_AT', 'utf8')));
  const times = rehearsal ? REHEARSAL_TIMES : midnight ? MIDNIGHT_TIMES : TIMES;
  const site = siteOf(readFileSync('wrangler.jsonc', 'utf8'));
  if (rehearsal) say(`A rehearsal, with a pretend door at ${new Date(door).toISOString()}. Nothing is launched.`);

  /** @param {boolean} go */
  const finish = (go) => {
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `go=${go}\nat=${new Date(door).toISOString()}\n`);
  };

  // The hub is always live: its door is a date on its calendar, not an address.
  const live = async () => (midnight || rehearsal ? false : isLive(site));
  /** Whether another run holds the door. A caller that doesn't let this run look is taken to be alone, as it always was. */
  const held = async () => {
    try {
      return heldByAnother(await runs(workflow), me, before);
    } catch (error) {
      console.log(`::warning title=The door::Couldn't see this workflow's other runs (${error instanceof Error ? error.message.slice(0, 120) : error}). Going on as the only one.`);
      return false;
    }
  };
  let decision = decide({ now: Date.now(), door, live: await live(), held: await held(), relay: before !== null, last: rehearsal ? null : last, times });
  say(decision.say);

  if (decision.action === 'hold') {
    const then = decision.then;
    await holdUntil(Date.now() + decision.seconds * 1000);
    if (then === 'relay') {
      // Hand the door to a fresh run, and stay until it has it: no moment without a holder.
      const handed = `${me}${midnight ? `@${new Date(door).toISOString()}` : ''}`;
      try {
        await github(`/actions/workflows/${workflow}/dispatches`, {
          method: 'POST',
          body: JSON.stringify({ ref: process.env.GITHUB_REF_NAME ?? 'main', inputs: { relay: handed, rehearsal: rehearsal ? new Date(door).toISOString() : '' } }),
        });
      } catch (error) {
        throw new Error(`Couldn't hand the door to a fresh run. ${workflow} must grant "actions: write" and declare the inputs "relay" and "rehearsal", as the starter's launch.yml does (${error instanceof Error ? error.message.slice(0, 200) : error}).`);
      }
      for (let tries = 0; tries < 24; tries += 1) {
        await sleep(10_000);
        if ((await runs(workflow)).some((run) => run.id > me && run.event === 'workflow_dispatch')) {
          say('The door is handed to a fresh run. This one is done.');
          return finish(false);
        }
      }
      throw new Error("The fresh run that should take the door over hasn't appeared after four minutes.");
    }
    // Held to the moment: decide again, with the clock as it is now.
    decision = decide({ now: Date.now(), door, live: await live(), held: false, relay: true, times });
    say(decision.say);
  }

  if (rehearsal && decision.action === 'go') say('End of the rehearsal: here the real thing builds, waits for the door and deploys.');
  // The hub's next door: this run starts its holder before it goes off to build, so the night
  // after this one doesn't wait for GitHub's scheduler. Tonight's door comes first: if the
  // holder can't be started, say so and go on; the schedule is still the net under it.
  const next = midnight && lets(decision, rehearsal) ? doorAfter(door, last) : null;
  if (next !== null) {
    try {
      await github(`/actions/workflows/${workflow}/dispatches`, {
        method: 'POST',
        body: JSON.stringify({ ref: process.env.GITHUB_REF_NAME ?? 'main', inputs: { relay: `${me}@${new Date(next).toISOString()}`, rehearsal: '' } }),
      });
      say(`Started the holder of the next door, ${new Date(next).toISOString()}.`);
    } catch (error) {
      console.log(`::error title=The door::Couldn't start the holder of the next door (${error instanceof Error ? error.message.slice(0, 160) : error}). Tonight's door is not affected. Start tomorrow's by hand: gh workflow run ${workflow}`);
    }
  }
  finish(lets(decision, rehearsal));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.log(`::error title=The door::${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
