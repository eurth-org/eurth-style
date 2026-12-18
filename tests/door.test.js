// The doors: that each opens at its time whatever GitHub's scheduler does. The doorkeeper's rules
// are plain functions (bin/door.mjs), so the whole night can be played out here, under every
// kind of lateness, without a clock and without GitHub. First written for Time, where it was
// rehearsed for real; the starter's launch.yml stands in for every tool's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MIDNIGHT_TIMES, REHEARSAL_TIMES, TIMES, decide, doorAfter, doorOf, heldByAnother, lastOf, lets, nextBrusselsMidnight, rehearsalDoor, relayOf, siteOf, span, workflowOf } from '../bin/door.mjs';

const read = (/** @type {string} */ path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const workflow = read('starter/.github/workflows/launch.yml');
const shared = read('.github/workflows/tool-launch.yml');
const nightly = read('.github/workflows/tool-nightly.yml');
const door = doorOf(read('starter/LAUNCH_AT'));

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const at = (/** @type {number} */ hoursBefore) => door - hoursBefore * HOUR;
const facts = { door, live: false, held: false, relay: false };

/** A dice that rolls the same way every time. @param {number} seed */
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Every moment a workflow is scheduled for, in December 2026, in milliseconds. @param {string} text */
function scheduled(text = workflow) {
  const list = (/** @type {string} */ field, /** @type {number} */ low, /** @type {number} */ high) =>
    field.split(',').flatMap((part) => {
      if (part === '*') return Array.from({ length: high - low + 1 }, (_, index) => low + index);
      const [from, to] = part.split('-').map(Number);
      return Array.from({ length: (to ?? from) - from + 1 }, (_, index) => from + index);
    });
  /** @type {number[]} */
  const times = [];
  for (const found of text.matchAll(/^\s*- cron: '([^']+)'$/gm)) {
    const [minute, hour, day, month, weekday] = found[1].split(' ');
    expect(month).toBe('12');
    expect(weekday).toBe('*');
    for (const d of list(day, 1, 31)) for (const h of list(hour, 0, 23)) for (const m of list(minute, 0, 59)) times.push(Date.UTC(2026, 11, d, h, m));
  }
  return times.sort((a, b) => a - b);
}

describe('the doorkeeper', () => {
  it('has nothing to do more than a day before the door, and says so without an error', () => {
    const decision = decide({ ...facts, now: at(18 * 24) });
    expect(decision).toMatchObject({ action: 'skip', why: 'early' });
    expect(decision.say).toMatch(/^The door opens in 18 days\./);
    expect(decide({ ...facts, now: at(24.01) }).action).toBe('skip');
  });

  it('holds inside the last day, five hours at a time, then hands on', () => {
    expect(decide({ ...facts, now: at(24) })).toMatchObject({ action: 'hold', seconds: TIMES.hold, then: 'relay' });
    expect(decide({ ...facts, now: at(8) })).toMatchObject({ action: 'hold', seconds: TIMES.hold, then: 'relay' });
    // Close enough to hold until the launch is let go.
    const last = decide({ ...facts, now: at(7) });
    expect(last).toMatchObject({ action: 'hold', then: 'go' });
    expect(last.action === 'hold' && last.seconds).toBe(7 * 3600 - TIMES.release);
  });

  it('lets the launch go two hours and fifty minutes before the door, and never above the three hours at which the launch refuses', () => {
    expect(TIMES.release).toBe(170 * 60);
    expect(TIMES.release).toBeLessThan(3 * 3600 - 5 * 60);
    expect(decide({ ...facts, now: door - TIMES.release * 1000 })).toMatchObject({ action: 'go', why: 'in-time' });
    expect(decide({ ...facts, now: door - TIMES.release * 1000 - 1000 }).action).toBe('hold');
    expect(decide({ ...facts, now: at(0.5) })).toMatchObject({ action: 'go', why: 'in-time' });
  });

  it('launches at once after the door, unless the site is live', () => {
    expect(decide({ ...facts, now: door })).toMatchObject({ action: 'go', why: 'late' });
    expect(decide({ ...facts, now: at(-6) })).toMatchObject({ action: 'go', why: 'late' });
    expect(decide({ ...facts, now: at(-6), live: true })).toMatchObject({ action: 'skip', why: 'open' });
    // A year on, should the file still be there.
    expect(decide({ ...facts, now: at(-365 * 24), live: true })).toMatchObject({ action: 'skip', why: 'open' });
  });

  it('steps aside for the run that holds the door, and keeps the door when it was handed it', () => {
    for (const hours of [20, 5, 1, -1]) expect(decide({ ...facts, now: at(hours), held: true }), `${hours}`).toMatchObject({ action: 'skip', why: 'held' });
    expect(decide({ ...facts, now: at(20), held: true, relay: true }).action).toBe('hold');
    expect(decide({ ...facts, now: at(1), held: true, relay: true }).action).toBe('go');
    // An open door comes before everything.
    expect(decide({ ...facts, now: at(1), live: true, relay: true }).action).toBe('skip');
  });

  it('stays inside what a job is allowed', () => {
    const job = Number(/door:[\s\S]*?timeout-minutes: (\d+)/.exec(shared)?.[1]);
    // GitHub stops a job at six hours.
    expect(job).toBeLessThan(360);
    expect(TIMES.hold / 60).toBeLessThanOrEqual(job - 20);
    expect(TIMES.horizon).toBeGreaterThan(TIMES.hold);
  });

  it('knows which other run holds the door', () => {
    const runs = [
      { id: 10, status: 'completed' },
      { id: 20, status: 'in_progress' },
      { id: 30, status: 'queued' },
      { id: 40, status: 'in_progress' },
    ];
    expect(heldByAnother(runs, 40)).toBe(true);
    // The first of several that start together goes on; the others step aside.
    expect(heldByAnother(runs, 20)).toBe(false);
    expect(heldByAnother(runs, 30)).toBe(true);
    // The run that handed over is on its way out.
    expect(heldByAnother([{ id: 20, status: 'in_progress' }], 40, 20)).toBe(false);
    expect(heldByAnother([], 40)).toBe(false);
  });

  it('reads the door and the address from the files the launch itself uses', () => {
    expect(new Date(door).toISOString()).toBe('2026-12-30T23:00:00.000Z');
    expect(siteOf(read('starter/wrangler.jsonc'))).toMatch(/^https:\/\/[a-z0-9-]+\.eurth\.org$/);
    for (const bad of ['', 'tomorrow', '2026-12-17', '2026-12-17T00:00:00']) expect(() => doorOf(bad), bad).toThrow();
    expect(() => siteOf('{}')).toThrow();
  });

  it('knows which workflow called it, and what a run was handed', () => {
    expect(workflowOf('eurth-org/eurth-arms/.github/workflows/launch.yml@refs/heads/main')).toBe('launch.yml');
    expect(workflowOf('eurth-org/eurth-tools/.github/workflows/advent.yml@refs/heads/main')).toBe('advent.yml');
    expect(() => workflowOf('')).toThrow();
    expect(relayOf('')).toBeNull();
    expect(relayOf('47529849351')).toEqual({ before: 47529849351, door: null });
    expect(relayOf('47529849351@2026-12-09T23:00:00.000Z')).toEqual({ before: 47529849351, door: Date.UTC(2026, 11, 9, 23) });
    for (const bad of ['yes', '12; rm', '12@tomorrow', '12@2026-12-10T00:00:00+01:00']) expect(() => relayOf(bad), bad).toThrow();
  });

  it('says how long in words', () => {
    expect(span(170 * 60)).toBe('2 hours 50 minutes');
    expect(span(3600)).toBe('1 hour');
    expect(span(61)).toBe('1 minute');
    expect(span(0)).toBe('0 minutes');
    expect(span(47 * 3600)).toBe('47 hours');
    expect(span(18 * 24 * 3600 + 700)).toBe('18 days');
  });
});

describe('a rehearsal', () => {
  it('walks the same path in minutes, and never lets the launch go', () => {
    const now = Date.UTC(2026, 10, 28, 12);
    const pretend = rehearsalDoor('+4', now);
    expect(pretend).toBe(now + 4 * MINUTE);
    expect(rehearsalDoor(new Date(pretend).toISOString(), now + MINUTE)).toBe(pretend);
    expect(rehearsalDoor('', now)).toBeNull();
    for (const bad of ['4', '+400', 'yes', '2026-12-17T00:00:00+01:00', '+4; rm']) expect(() => rehearsalDoor(bad, now), bad).toThrow();
    const first = decide({ now, door: pretend, live: false, held: false, relay: false, times: REHEARSAL_TIMES });
    expect(first).toMatchObject({ action: 'hold', seconds: 60, then: 'relay' });
    const go = decide({ now: pretend - 30_000, door: pretend, live: false, held: false, relay: true, times: REHEARSAL_TIMES });
    expect(go.action).toBe('go');
    expect(lets(go, true)).toBe(false);
    expect(lets(go, false)).toBe(true);
    expect(lets(first, false)).toBe(false);
  });
});

describe('the workflows', () => {
  it('ask the doorkeeper first, and build only on its word', () => {
    for (const text of [shared, nightly]) {
      expect(text).toContain('run: node .eurth-style/bin/door.mjs');
      expect(text).toMatch(/repository: eurth-org\/eurth-style\n\s+ref: \$\{\{ inputs\.style-ref \}\}\n\s+path: \.eurth-style\n\s+sparse-checkout: bin\/door\.mjs/);
      // What a visitor types never reaches a command line: it arrives as a value, and is checked.
      expect(text).not.toMatch(/run:.*\$\{\{ inputs\.(relay|rehearsal|last)/);
      // They ask for no permissions of their own: a caller that grants none still runs.
      expect(text).not.toMatch(/^\s+permissions:/m);
    }
    expect(shared).toMatch(/launch:\n\s+needs: door\n\s+if: needs\.door\.outputs\.go == 'true'/);
    // The hub's door is midnight; the plain nightly run has none and never waits at one.
    expect(nightly).toMatch(/door:\n\s+name: Hold the door\n\s+if: inputs\.ahead/);
    expect(nightly).toContain('DOOR: midnight');
    // The calendar's last door reaches the doorkeeper as a value too.
    expect(nightly).toContain('LAST: ${{ inputs.last }}');
    expect(nightly).toMatch(/nightly:\n\s+needs: door\n[^\n]*\n\s+if: \$\{\{ always\(\) && \(!inputs\.ahead \|\| needs\.door\.outputs\.go == 'true'\) \}\}/);
    expect(nightly).toContain('AT: ${{ needs.door.outputs.at }}');
  });

  it("a tool's launch.yml hands its inputs on and may start the run that takes the door over, and nothing more", () => {
    expect(workflow).toMatch(/uses: eurth-org\/eurth-style\/\.github\/workflows\/tool-launch\.yml@v1\n\s+with:\n\s+rehearsal: \$\{\{ inputs\.rehearsal \}\}\n\s+relay: \$\{\{ inputs\.relay \}\}\n\s+secrets: inherit/);
    expect(workflow).toContain('workflow_dispatch:');
    expect(workflow).toMatch(/permissions:\n\s+contents: read\n\njobs:/);
    expect(workflow.match(/actions: write/g)).toHaveLength(1);
  });

  it('is scheduled every half hour, from a day and a half before the door to half a day after', () => {
    const times = scheduled();
    expect(times[0]).toBe(door - 35 * HOUR + 7 * MINUTE);
    expect(times.at(-1)).toBe(door + 12 * HOUR + 37 * MINUTE);
    for (let i = 1; i < times.length; i += 1) expect(times[i] - times[i - 1]).toBe(30 * MINUTE);
    // Never on the hour, when GitHub is busiest.
    for (const time of times) expect(new Date(time).getUTCMinutes() % 30).toBe(7);
  });
});

describe("the hub's door, every midnight in Brussels", () => {
  const iso = (/** @type {string} */ now) => new Date(nextBrusselsMidnight(Date.parse(now))).toISOString();

  it('is the coming midnight there, in winter and in summer, and across a change of the clocks', () => {
    expect(iso('2026-12-09T12:00:00Z')).toBe('2026-12-09T23:00:00.000Z');
    expect(iso('2026-12-09T22:59:59Z')).toBe('2026-12-09T23:00:00.000Z');
    // At midnight itself, the next one: tonight's door is open.
    expect(iso('2026-12-09T23:00:00Z')).toBe('2026-12-10T23:00:00.000Z');
    expect(iso('2026-07-01T12:00:00Z')).toBe('2026-07-01T22:00:00.000Z');
    expect(iso('2026-03-28T20:00:00Z')).toBe('2026-03-28T23:00:00.000Z');
    expect(iso('2026-03-29T20:00:00Z')).toBe('2026-03-29T22:00:00.000Z');
    expect(iso('2026-10-24T20:00:00Z')).toBe('2026-10-24T22:00:00.000Z');
    expect(iso('2026-10-25T20:00:00Z')).toBe('2026-10-25T23:00:00.000Z');
  });

  it('is held from a day before, and built forty minutes before: inside the two hours at which that build refuses', () => {
    expect(MIDNIGHT_TIMES.release).toBeLessThan(2 * 3600 - 5 * 60);
    expect(MIDNIGHT_TIMES.horizon).toBeGreaterThan(MIDNIGHT_TIMES.hold);
    const midnight = Date.UTC(2026, 11, 9, 23);
    const ask = (/** @type {number} */ hoursBefore, more = {}) => decide({ now: midnight - hoursBefore * HOUR, door: midnight, live: false, held: false, relay: false, times: MIDNIGHT_TIMES, ...more });
    // Only the 25-hour day in October has a midnight more than a day away.
    expect(ask(24.5)).toMatchObject({ action: 'skip', why: 'early' });
    expect(ask(23)).toMatchObject({ action: 'hold', then: 'relay' });
    expect(ask(11)).toMatchObject({ action: 'hold', then: 'relay' });
    expect(ask(3)).toMatchObject({ action: 'hold', then: 'go', seconds: 3 * 3600 - 40 * 60 });
    expect(ask(0.5)).toMatchObject({ action: 'go', why: 'in-time' });
    expect(ask(3, { held: true })).toMatchObject({ action: 'skip', why: 'held' });
  });

  it('opens on the minute every night of the calendar, however late the runs start, on the schedule the hub is told to keep', () => {
    // The schedule in tool-nightly.yml's own note: every half hour from 11:07 to 22:37 UTC.
    const cron = /cron: '(7,37 11-22 8-24 12 \*)'/.exec(nightly)?.[1];
    expect(cron).toBeTruthy();
    for (let seed = 1; seed <= 60; seed += 1) {
      const roll = random(seed);
      const day = 8 + Math.floor(roll() * 17);
      const midnight = Date.UTC(2026, 11, day, 23);
      const starts = [];
      for (let hour = 11; hour <= 22; hour += 1) for (const minute of [7, 37]) if (roll() > 0.4) starts.push(Date.UTC(2026, 11, day, hour, minute) + Math.floor(roll() * 8 * 60) * MINUTE);
      // Yesterday's runs, a day late, land in tonight's stretch too.
      starts.sort((a, b) => a - b);
      /** @type {{ id: number, end: number, before: number | null }[]} */
      const done = [];
      const queue = starts.map((start, index) => ({ id: start + index / 1000, start, before: /** @type {number | null} */ (null), doorAt: /** @type {number | null} */ (null) }));
      let builds = 0;
      let openedAt = /** @type {number | null} */ (null);
      while (queue.length > 0) {
        queue.sort((a, b) => a.id - b.id);
        const run = /** @type {(typeof queue)[number]} */ (queue.shift());
        const mine = run.doorAt ?? nextBrusselsMidnight(run.start);
        const held = done.some((other) => other.id < run.id && other.id !== run.before && other.end > run.start);
        const decision = decide({ now: run.start, door: mine, live: false, held, relay: run.before !== null, times: MIDNIGHT_TIMES });
        let end = run.start + 20_000;
        const build = (/** @type {number} */ from) => {
          // The build refuses more than two hours before midnight.
          expect(mine - from).toBeLessThanOrEqual(2 * HOUR);
          if (mine === midnight) {
            builds += 1;
            openedAt = mine;
          }
          end = mine + MINUTE;
        };
        if (decision.action === 'go') build(run.start);
        else if (decision.action === 'hold' && decision.then === 'go') build(run.start + decision.seconds * 1000);
        else if (decision.action === 'hold') {
          const handed = run.start + decision.seconds * 1000 + 20_000;
          end = handed + 20_000;
          queue.push({ id: handed, start: handed, before: run.id, doorAt: mine });
        }
        done.push({ id: run.id, end, before: run.before });
      }
      const inTime = starts.some((start) => start < midnight);
      if (inTime) {
        expect(openedAt, `seed ${seed}`).toBe(midnight);
        expect(builds, `seed ${seed}`).toBe(1);
      }
    }
  });
  it('is the next one for a run that starts after midnight: the night of 9 December 2026, when GitHub started nothing before it', () => {
    // 03:00 UTC on the 10th: twenty hours before the door of the 11th. With a horizon of twelve
    // hours this run was turned away as too early, and so was every run that came after midnight.
    const now = Date.parse('2026-12-10T03:00:00Z');
    const mine = nextBrusselsMidnight(now);
    expect(new Date(mine).toISOString()).toBe('2026-12-10T23:00:00.000Z');
    expect(decide({ now, door: mine, live: false, held: false, relay: false, times: MIDNIGHT_TIMES })).toMatchObject({ action: 'hold', then: 'relay' });
  });

  const lastDoor = '2026-12-25T00:00:00+01:00';

  it("reads the calendar's last door, and knows the door after each one up to it", () => {
    expect(lastOf('')).toBeNull();
    expect(lastOf(' \n')).toBeNull();
    expect(lastOf(lastDoor)).toBe(Date.UTC(2026, 11, 24, 23));
    expect(() => lastOf('25 December')).toThrow(/last/);
    expect(() => lastOf('2026-12-25T00:00:00')).toThrow(/offset/);
    const last = lastOf(lastDoor);
    expect(doorAfter(Date.UTC(2026, 11, 9, 23), last)).toBe(Date.UTC(2026, 11, 10, 23));
    expect(doorAfter(Date.UTC(2026, 11, 23, 23), last)).toBe(Date.UTC(2026, 11, 24, 23));
    // After the last door there is none, and without a last door no run starts another night's.
    expect(doorAfter(Date.UTC(2026, 11, 24, 23), last)).toBeNull();
    expect(doorAfter(Date.UTC(2026, 11, 9, 23), null)).toBeNull();
    // Across a change of the clocks the next midnight is 23 or 25 hours on.
    expect(doorAfter(Date.parse('2026-03-28T23:00:00Z'), Date.parse('2026-12-31T23:00:00Z'))).toBe(Date.parse('2026-03-29T22:00:00Z'));
  });

  it("has nothing to do once the calendar's last door has opened", () => {
    const last = lastOf(lastDoor);
    const now = Date.parse('2026-12-25T03:00:00Z');
    expect(decide({ now, door: nextBrusselsMidnight(now), live: false, held: false, relay: false, last, times: MIDNIGHT_TIMES })).toMatchObject({ action: 'skip', why: 'over' });
    // The last door itself is still held and opened.
    const eve = Date.parse('2026-12-24T12:00:00Z');
    expect(decide({ now: eve, door: nextBrusselsMidnight(eve), live: false, held: false, relay: false, last, times: MIDNIGHT_TIMES })).toMatchObject({ action: 'hold' });
    // Told no last door, it goes on as it always did.
    expect(decide({ now, door: nextBrusselsMidnight(now), live: false, held: false, relay: false, times: MIDNIGHT_TIMES })).toMatchObject({ action: 'hold' });
  });

  it('opens every later door on the minute from one run, with no scheduled run at all: each midnight starts the holder of the next', () => {
    const last = lastOf(lastDoor);
    // One run, whenever it comes: by hand on the first evening, or the one slot GitHub does start.
    for (const first of ['2026-12-09T12:07:00Z', '2026-12-09T22:19:00Z', '2026-12-10T03:00:00Z', '2026-12-17T16:40:00Z']) {
      const start = Date.parse(first);
      /** @type {{ start: number, door: number, relay: boolean }[]} */
      const queue = [{ start, door: nextBrusselsMidnight(start), relay: false }];
      /** @type {number[]} */
      const opened = [];
      let runs = 0;
      while (queue.length > 0) {
        const run = /** @type {(typeof queue)[number]} */ (queue.shift());
        runs += 1;
        expect(runs).toBeLessThan(200);
        const decision = decide({ now: run.start, door: run.door, live: false, held: false, relay: run.relay, last, times: MIDNIGHT_TIMES });
        expect(decision.action, new Date(run.start).toISOString()).not.toBe('skip');
        if (decision.action === 'hold' && decision.then === 'relay') {
          // No run holds longer than a job may run.
          expect(decision.seconds).toBeLessThanOrEqual(MIDNIGHT_TIMES.hold);
          queue.push({ start: run.start + decision.seconds * 1000 + 20_000, door: run.door, relay: true });
          continue;
        }
        const from = decision.action === 'hold' ? run.start + decision.seconds * 1000 : run.start;
        // The build starts before the door and inside the two hours at which it refuses, and deploys at the door.
        expect(run.door - from).toBeGreaterThan(0);
        expect(run.door - from).toBeLessThanOrEqual(2 * HOUR);
        opened.push(run.door);
        // The run that goes starts the holder of the next door first.
        const next = doorAfter(run.door, last);
        if (next !== null) queue.push({ start: from + 5000, door: next, relay: true });
      }
      const firstDoor = nextBrusselsMidnight(start);
      const expected = [];
      for (let at = firstDoor; at <= /** @type {number} */ (last); at += 24 * HOUR) expected.push(at);
      expect(opened, first).toEqual(expected);
      expect(opened.at(-1), first).toBe(Date.UTC(2026, 11, 24, 23));
    }
  });
});

/**
 * The night, played out: every run GitHub starts, in the order it starts them, each deciding by
 * the doorkeeper's rules. Gives when the site went live and what every run did.
 */
function night(starts) {
    const queue = starts.map((start, index) => ({ id: start + index / 1000, start, end: Infinity, before: null })).sort((a, b) => a.id - b.id);
  const done = [];
  /** @type {string[]} */
  const did = [];
  /** @type {number | null} */
  let opened = null;
  let refused = false;
  let links = 0;

  /** The suite's launch: a runner starts, it builds and tests, waits for the door and deploys. */
  const launch = (run, from) => {
    const begins = from + MINUTE;
    // The suite's own rule: started more than three hours before the door, it refuses.
    if (door - begins > 3 * HOUR) refused = true;
    const deployed = Math.max(door, begins + 5 * MINUTE);
    if (opened === null || deployed < opened) opened = deployed;
    run.end = deployed + MINUTE;
  };

  while (queue.length > 0) {
    const run = queue.shift();
    const now = run.start;
    const held = done.some((other) => other.id < run.id && other.id !== run.before && other.end > now);
    const decision = decide({ now, door, live: opened !== null && now >= opened, held, relay: run.before !== null });
    did.push(decision.action === 'hold' ? `hold-${decision.then}` : `${decision.action}-${decision.why}`);
    if (decision.action === 'skip') run.end = now + 20_000;
    else if (decision.action === 'go') launch(run, now);
    else if (decision.then === 'go') launch(run, now + decision.seconds * 1000);
    else {
      const handed = now + decision.seconds * 1000 + 20_000;
      run.end = handed + 20_000;
      links += 1;
      queue.push({ id: handed, start: handed, end: Infinity, before: run.id });
      queue.sort((a, b) => a.id - b.id);
    }
    done.push(run);
  }
  return { opened, refused, links, did, launches: did.filter((what) => what.startsWith('go-') || what === 'hold-go').length };
}

describe('the night of the launch, played out', () => {
  const crons = scheduled();

  it('opens the door on the minute when every run starts when it is scheduled', () => {
    const result = night(crons);
    expect(result.opened).toBe(door);
    expect(result.refused).toBe(false);
    expect(result.launches).toBe(1);
    // Before the last day: nothing to do. After the door: it is open.
    expect(result.did[0]).toBe('skip-early');
    expect(result.did.at(-1)).toBe('skip-open');
    expect(result.did).not.toContain('go-late');
  });

  it('opens it on the minute when every run starts late by the same amount, up to a day', () => {
    for (let late = 0; late <= 24 * 60; late += 10) {
      const result = night(crons.map((time) => time + late * MINUTE));
      expect(result.opened, `${late} minutes late`).toBe(door);
      expect(result.refused, `${late} minutes late`).toBe(false);
      expect(result.launches, `${late} minutes late`).toBe(1);
    }
  });

  it('opens it on the minute when GitHub starts nothing until the small hours, as it did every night in November', () => {
    // Runs scheduled during a day all start together, at some moment between 03:00 and 07:00 UTC the next morning.
    for (const hour of [3, 4.7, 5.4, 6.9]) {
      const starts = crons.map((time) => {
        const midnight = Math.floor(time / (24 * HOUR)) * 24 * HOUR;
        const release = midnight + hour * HOUR;
        return time <= release ? release : release + 24 * HOUR;
      });
      const result = night(starts);
      expect(result.opened, `released at ${hour}`).toBe(door);
      expect(result.refused).toBe(false);
      expect(result.launches).toBe(1);
      // Held through the day by a chain of runs, each handing on to the next.
      expect(result.links).toBeGreaterThanOrEqual(2);
      expect(result.links).toBeLessThanOrEqual(5);
    }
  });

  it('opens it on the minute when every run is late by a different amount, and some never start', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const roll = random(seed);
      const starts = crons.filter(() => roll() > 0.4).map((time) => time + Math.floor(roll() * 8 * 60) * MINUTE);
      const result = night(starts);
      expect(result.opened, `seed ${seed}`).toBe(door);
      expect(result.refused, `seed ${seed}`).toBe(false);
      expect(result.launches, `seed ${seed}`).toBe(1);
    }
  });

  it('opens it on the minute from one press of the button, any time in the last day', () => {
    for (let before = 24 * 60; before >= 10; before -= 7) {
      const result = night([door - before * MINUTE]);
      expect(result.opened, `${before} minutes before`).toBe(door);
      expect(result.refused, `${before} minutes before`).toBe(false);
      expect(result.launches).toBe(1);
    }
    // Pressed too early, it does nothing, and nothing is spoiled.
    expect(night([at(30)]).opened).toBeNull();
  });

  it('still opens the door, at once, when everything comes after it', () => {
    const result = night(crons.map((time) => time + 40 * HOUR).filter((time) => time < door + 20 * HOUR));
    expect(result.opened).toBeGreaterThan(door);
    expect(result.opened - door).toBeLessThan(6 * HOUR);
    expect(result.launches).toBe(1);
    expect(result.did.filter((what) => what === 'go-late')).toHaveLength(1);
  });

  it('never lets a second run launch beside the first, however many start at once', () => {
    const result = night([...Array.from({ length: 12 }, () => at(10)), ...Array.from({ length: 12 }, () => at(2)), ...Array.from({ length: 6 }, () => at(0.2))]);
    expect(result.opened).toBe(door);
    expect(result.launches).toBe(1);
    expect(result.did.filter((what) => what === 'skip-held')).toHaveLength(29);
  });
});
