#!/usr/bin/env node
// eurth-smoke: a smoke test of the built site in real Chrome, under its real headers.
//
//   npx eurth-smoke                              serves ./dist with "wrangler dev" and tests that
//   npx eurth-smoke --config site/wrangler.jsonc the same, for a wrangler file somewhere else
//   npx eurth-smoke http://localhost:8787        tests a site that is already being served
//
// It checks what unit tests can't: nothing is blocked by the Content-Security-Policy, the theme
// follows the device and then the visitor's choice from page to page, nothing is stored, the
// service worker installs, the tool's name stays in view as the page scrolls (with the scroll line
// under it and nothing of the tool's own behind it) and every page opens again without signal.
// Any failure fails the run.
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const given = args.find((arg) => /^https?:\/\//.test(arg));
const config = args.includes('--config') ? args[args.indexOf('--config') + 1] : undefined;

/** @type {import('node:child_process').ChildProcess | undefined} */
let served;
let base = given ?? '';
if (!given) {
  const port = await new Promise((resolve) => {
    const probe = createServer().listen(0, '127.0.0.1', () => {
      const { port } = /** @type {import('node:net').AddressInfo} */ (probe.address());
      probe.close(() => resolve(port));
    });
  });
  base = `http://127.0.0.1:${port}`;
  served = spawn('npx', ['wrangler', 'dev', '--port', String(port), '--ip', '127.0.0.1', ...(config ? ['--config', config] : [])], { stdio: 'ignore', detached: true });
  let up = false;
  // A cold start on a busy machine can take a couple of minutes.
  for (let i = 0; i < 360 && !up; i++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    up = await fetch(base).then((response) => response.ok, () => false);
  }
  if (!up) {
    try { process.kill(-served.pid, 'SIGTERM'); } catch {}
    console.error('eurth-smoke: "wrangler dev" did not start within three minutes. Is the site built (npm run build)?');
    process.exit(2);
  }
}
const stop = () => {
  if (!served?.pid) return;
  try { process.kill(-served.pid, 'SIGTERM'); } catch {}
};

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const problems = [];
const check = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) problems.push(what);
};

try {
  const context = await browser.newContext({ colorScheme: 'light', viewport: { width: 1280, height: 900 } });
  // A busy machine is slow, not broken.
  context.setDefaultTimeout(120_000);
  context.setDefaultNavigationTimeout(120_000);
  const page = await context.newPage();
  const noise = [];
  page.on('console', (message) => message.type() === 'error' && noise.push(message.text()));
  page.on('pageerror', (error) => noise.push(String(error)));

  // The pinned name's line (HANDBOOK, Shell). What the header does once the page is scrolled to
  // its foot, measured in the page; null for a page too short to scroll that far.
  const scrolled = () =>
    page.evaluate(async () => {
      const frames = (/** @type {number} */ n) => new Promise((done) => (function step() { n-- > 0 ? requestAnimationFrame(step) : done(undefined); })());
      const root = document.documentElement;
      const header = document.querySelector('.eu-header');
      await frames(2);
      if (!header || root.scrollHeight - innerHeight < 2 * header.getBoundingClientRect().height) return null;
      scrollTo({ top: root.scrollHeight, behavior: 'instant' });
      await frames(3);
      const name = document.querySelector('.eu-brand')?.getBoundingClientRect();
      const bar = document.querySelector('.eu-topbar')?.getBoundingClientRect();
      const lines = [...document.querySelectorAll('.eu-progress')];
      const line = lines[0] && getComputedStyle(lines[0]).display !== 'none' ? lines[0].getBoundingClientRect() : undefined;
      const result = {
        pinned: !!name && !!bar && name.top >= 0 && name.bottom <= innerHeight / 2 && bar.bottom <= 1,
        covers: header.getBoundingClientRect().bottom,
        stickyTop: parseFloat(getComputedStyle(root).getPropertyValue('--eu-sticky-top')),
        padding: parseFloat(getComputedStyle(root).scrollPaddingTop) || 0,
        lines: lines.length,
        line: line ? { top: line.top, bottom: line.bottom, width: line.width, across: root.clientWidth } : null,
      };
      scrollTo({ top: 0, behavior: 'instant' });
      await frames(2);
      return result;
    });
  // The tool's own pinned parts that would stop behind the name's line: anything that sticks to
  // the top of the screen (not inside a scrolling box of its own) higher than the line reaches.
  const behind = () =>
    page.evaluate(() => {
      const header = document.querySelector('.eu-header');
      if (!header || getComputedStyle(header).position !== 'sticky') return [];
      const covers = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--eu-sticky-top')) || 0;
      const ofThePage = (/** @type {Element} */ el) => {
        for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
          const style = getComputedStyle(up);
          if (/auto|scroll|hidden|overlay/.test(`${style.overflowX} ${style.overflowY}`)) return false;
        }
        return true;
      };
      return [...document.querySelectorAll('body *')]
        .filter((el) => !header.contains(el) && getComputedStyle(el).position === 'sticky' && el.getClientRects().length > 0 && ofThePage(el))
        .filter((el) => parseFloat(getComputedStyle(el).top) < covers - 0.5)
        .map((el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : ''} (top: ${getComputedStyle(el).top})`);
    });
  /** @type {Set<string>} */
  const hidden = new Set();

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  check((await theme()) === 'light', 'a first visit follows the device (light)');
  check((await page.evaluate(() => window.name)) === '', 'a first visit leaves window.name empty');

  // A one-page tool has no navigation of its own: the start page is always in.
  const pages = [...new Set(['/', ...(await page.evaluate(() => [...document.querySelectorAll('.eu-nav a')].map((a) => a.getAttribute('href'))))])];
  const sw = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 60000))]));
  check(sw, 'the service worker installs');

  // The Deluminator: auto -> dark (the device is light), and the choice travels to the next page.
  const lamp = page.locator('.eu-deluminator-slot button');
  await lamp.waitFor();
  check(/^Theme: Auto/.test((await lamp.getAttribute('aria-label')) ?? ''), 'the Deluminator starts on Auto');
  await lamp.click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  check((await page.evaluate(() => window.name)) === 'eurth:1:d:0:a', "the choice rides in window.name (eurth:1:d:0:a)");
  check((await page.evaluate(() => [...document.querySelectorAll('meta[name="theme-color"]')].every((m) => m.content === '#002b36'))), "the browser's theme colour follows");
  for (const href of pages.filter((h) => h !== '/')) {
    await page.goto(new URL(href, base).href, { waitUntil: 'networkidle' });
    check((await theme()) === 'dark', `${href} opens dark, set before the first paint`);
    for (const part of await behind()) hidden.add(`${href} ${part}`);
  }
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await lamp.click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  await lamp.click();
  check((await page.evaluate(() => window.name)) === '', 'back on Auto, window.name is empty again');

  // Nothing stored.
  const stored = await page.evaluate(async () => ({ local: localStorage.length, session: sessionStorage.length, cookie: document.cookie, db: (await indexedDB.databases?.())?.length ?? 0 }));
  check(stored.local === 0 && stored.session === 0 && stored.cookie === '' && stored.db === 0, 'no cookies, localStorage, sessionStorage or IndexedDB');
  const caches = await page.evaluate(() => caches.keys());
  check(caches.length === 1 && /^eurth-[\w-]+-[0-9a-f]{12}$/.test(caches[0]), `the only thing kept is the app's own cache (${caches.join(', ')})`);

  // The Tools menu opens without script too (it is a <details>); here: it opens and Escape closes it.
  await page.locator('.eu-menu summary').click();
  check(await page.locator('.eu-menu-list').isVisible(), 'the Tools menu opens');
  await page.keyboard.press('Escape');
  check(!(await page.locator('.eu-menu-list').isVisible()), 'Escape closes it');
  // Its list opens inside the screen, wherever the pill sits: on a phone the blue bar wraps and
  // the pill is often at the left, where a list hung from its right edge ran off the screen.
  for (const [where, width, height] of /** @type {const} */ ([['', 1280, 900], [' on a phone', 390, 844], [' on a small phone', 320, 568]])) {
    await page.setViewportSize({ width, height });
    await page.locator('.eu-menu summary').click();
    const list = await page.locator('.eu-menu-list').boundingBox();
    check(!!list && list.x >= 0 && list.x + list.width <= width, `the Tools menu opens inside the screen${where} (${list ? `${Math.round(list.x)} to ${Math.round(list.x + list.width)}px of ${width}` : 'no list'})`);
    await page.keyboard.press('Escape');
  }
  // Tooltips stay on the screen too (fittingTips() in src/fun.js): each one on the page that can
  // be pointed at (nothing covers its button), pointed at from the top of the page, shows from
  // its left edge to its right within the screen.
  for (const [where, width, height] of /** @type {const} */ ([[' on a phone', 390, 844], [' on a small phone', 320, 568]])) {
    await page.setViewportSize({ width, height });
    const tips = page.locator('[data-tip]:visible');
    const off = [];
    let seen = 0;
    for (let i = 0, n = await tips.count(); i < n; i++) {
      const tip = tips.nth(i);
      await page.evaluate(() => scrollTo(0, 0));
      await page.mouse.move(0, height - 1);
      await tip.scrollIntoViewIfNeeded();
      const open = await tip.evaluate((button) => {
        const box = button.getBoundingClientRect();
        const at = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return !!at && (at === button || button.contains(at));
      });
      if (!open) continue;
      await tip.hover();
      const reach = await tip.evaluate((button) => {
        const after = getComputedStyle(button, '::after');
        const box = button.getBoundingClientRect();
        const left = box.left + button.clientLeft + parseFloat(after.left);
        return { text: button.dataset.tip ?? '', left, right: left + parseFloat(after.width) };
      });
      seen++;
      if (!(reach.left >= -1 && reach.right <= width + 1)) off.push(`"${reach.text.slice(0, 24)}" ${Math.round(reach.left)} to ${Math.round(reach.right)}px`);
    }
    await page.mouse.move(0, 0);
    check(seen > 0 && off.length === 0, `every tooltip shows inside the screen${where} (${seen} pointed at${off.length ? `; off: ${off.join('; ')} of ${width}` : ''})`);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.setViewportSize({ width: 1280, height: 900 });

  // The name's line stays in view, on a wide screen and on a phone (where the blue bar wraps):
  // scroll to the foot of the page, and the blue bar has left while the tool's name is still at
  // the top, with the scroll line under it. (A page too short to scroll that far isn't asked.)
  for (const [where, width, height] of /** @type {const} */ ([['', 1280, 900], [' on a phone', 390, 844]])) {
    await page.setViewportSize({ width, height });
    const foot = await scrolled();
    for (const part of await behind()) hidden.add(`/${where} ${part}`);
    if (!foot) continue;
    check(foot.pinned, `the name's line stays in view when the page scrolls${where}`);
    check(Math.abs(foot.covers - foot.stickyTop) <= 1, `--eu-sticky-top is the height it covers${where} (${foot.stickyTop}px for ${foot.covers}px)`);
    check(foot.padding >= foot.covers - 0.5, `a jump or a field reached with Tab stops clear of it${where} (scroll-padding-top ${foot.padding}px for ${foot.covers}px)`);
    // A tool that draws its own (scrollLine: false in defineSite(): Governmint) has none of the suite's.
    if (foot.lines > 0) {
      const line = foot.line;
      check(foot.lines === 1 && !!line && line.top >= 0 && Math.abs(line.bottom - foot.covers) <= 1 && line.width >= line.across - 1, `the scroll line shows once, full at the foot of the page, along the lower edge of the name's line${where}`);
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });

  // The blue bar comes back on the way up, and leaves on the way down (HANDBOOK, Shell): the
  // reader's own scrolling brings it, a jump the page makes itself does not. A real wheel here.
  const header = () =>
    page.evaluate(async () => {
      const frames = (/** @type {number} */ n) => new Promise((done) => (function step() { n-- > 0 ? requestAnimationFrame(step) : done(undefined); })());
      await frames(3);
      await new Promise((done) => setTimeout(done, 400));
      const root = document.documentElement;
      const head = document.querySelector('.eu-header');
      const bar = document.querySelector('.eu-topbar')?.getBoundingClientRect();
      return { y: scrollY, room: root.scrollHeight - innerHeight, bar: bar ? { top: bar.top, bottom: bar.bottom } : null, covers: head?.getBoundingClientRect().bottom ?? 0, stickyTop: parseFloat(getComputedStyle(root).getPropertyValue('--eu-sticky-top')) };
    });
  if ((await header()).room > 1600) {
    await page.mouse.move(640, 450);
    // Keyboard focus in the bar would keep it (the Tools menu was just closed with Escape).
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
    await page.evaluate(() => scrollTo({ top: 1200, behavior: 'instant' }));
    await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }));
    const jumped = await header();
    check(!!jumped.bar && jumped.bar.bottom <= 1, 'a jump the page makes itself leaves the blue bar away');
    await page.mouse.wheel(0, -120);
    const up = await header();
    check(!!up.bar && Math.abs(up.bar.top) <= 1, 'scrolling up brings the blue bar back');
    check(Math.abs(up.covers - up.stickyTop) <= 1, `--eu-sticky-top grows with it, so pinned parts move down, not under (${up.stickyTop}px for ${up.covers}px)`);
    await page.mouse.wheel(0, 240);
    const down = await header();
    check(!!down.bar && down.bar.bottom <= 1 && Math.abs(down.covers - down.stickyTop) <= 1, 'scrolling down sends it away again');
    // While the keyboard's focus is on one of its pills, the bar stays: focus is never out of sight.
    await page.mouse.wheel(0, -120);
    await page.locator('.eu-menu summary').focus();
    await page.keyboard.press('Shift+Tab');
    await page.mouse.wheel(0, 240);
    const held = await header();
    check(!!held.bar && Math.abs(held.bar.top) <= 1, 'the blue bar stays while keyboard focus is in it');
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  }

  // About (HANDBOOK, Shell): the "?" button on the name's line and the ? key open the suite's
  // window; Escape closes it. A tool with an About of its own (Governmint) has none of this.
  if ((await page.locator('#eu-about').count()) > 0) {
    const open = () => page.evaluate(() => /** @type {HTMLDialogElement} */ (document.getElementById('eu-about')).open);
    check((await page.locator('.eu-topbar [data-eu-about]').count()) === 1 && (await page.locator('.eu-masthead [data-eu-about]').count()) === 1, 'About has its pill in the blue bar and its "?" button on the name\'s line');
    await page.locator('.eu-masthead [data-eu-about]').click();
    check(await open(), 'the "?" button opens About');
    check((await page.locator('#eu-about h2').innerText()).startsWith('About '), 'About says whose it is');
    await page.keyboard.press('Escape');
    check(!(await open()), 'Escape closes it');
    await page.locator('body').press('?');
    check(await open(), 'the ? key opens it too');
    const keys = page.locator('#eu-about button[aria-pressed]', { hasText: 'Single-key shortcuts' });
    await keys.click();
    check((await keys.getAttribute('aria-pressed')) === 'false' && (await page.evaluate(() => window.name)) === 'eurth:1:a:0:a:0', 'single-key shortcuts switch off, for the visit (eurth:1:a:0:a:0)');
    await page.keyboard.press('Escape');
    await page.locator('body').press('?');
    check(!(await open()), 'and then the ? key does nothing');
    await page.locator('.eu-topbar [data-eu-about]').click();
    check(await open(), 'the About pill opens it');
    await keys.click();
    await page.keyboard.press('Escape');
    check((await page.evaluate(() => window.name)) === '', 'switched back on, window.name is empty again');
  }

  check(hidden.size === 0, `nothing of the tool's own sticks behind the name's line${hidden.size ? `: ${[...hidden].join(', ')}. Write top: var(--eu-sticky-top, 0px), plus your own space (HANDBOOK.md, Shell)` : ''}`);

  // Offline: every page opens from the copy on the device, and the note says so.
  await context.setOffline(true);
  for (const href of pages) {
    const response = await page.goto(new URL(href, base).href, { waitUntil: 'load' }).catch(() => null);
    check(!!response && (await page.locator('h1').count()) === 1, `${href} opens without signal`);
  }
  // The note arrives once the page has idled: wait for it rather than look once.
  check(await page.locator('.eu-offline').waitFor({ state: 'visible', timeout: 20_000 }).then(() => true, () => false), 'the offline note shows');
  await context.setOffline(false);

  check(noise.filter((n) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(n)).length === 0, `no errors in the console, nothing blocked by the Content-Security-Policy${noise.length ? `: ${noise.join(' | ')}` : ''}`);
  await context.close();

  // A dark device, and a visitor without script: the stylesheet alone follows the device.
  const plain = await browser.newContext({ colorScheme: 'dark', javaScriptEnabled: false });
  const still = await plain.newPage();
  await still.goto(`${base}/`);
  check((await still.locator('body').evaluate((b) => getComputedStyle(b).backgroundColor)) === 'rgb(0, 43, 54)', 'without script, a dark device gets Night');
  check((await still.locator('h1').count()) === 1 && ((await still.locator('main').innerText()).length > 100), 'without script, the page is still real HTML');
  // Nothing can measure the header without script, so nothing is pinned: on a phone the blue bar
  // wraps, and a guessed height would leave part of it on the screen with jumps landing under it.
  await still.setViewportSize({ width: 390, height: 844 });
  const loose = await still.evaluate(() => {
    const root = document.documentElement;
    const header = document.querySelector('.eu-header');
    if (!header || root.scrollHeight - innerHeight < 2 * header.getBoundingClientRect().height) return null;
    scrollTo({ top: root.scrollHeight, behavior: 'instant' });
    return { covers: header.getBoundingClientRect().bottom, padding: parseFloat(getComputedStyle(root).scrollPaddingTop) || 0 };
  });
  if (loose) check(loose.covers <= loose.padding + 0.5, `without script, the header covers no more of a scrolled page than a jump allows for (${Math.max(0, loose.covers)}px, scroll-padding-top ${loose.padding}px)`);
  await plain.close();
} finally {
  await browser.close();
  stop();
}

if (problems.length) {
  console.error(`\neurth-smoke: ${problems.length} problem${problems.length === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log('\neurth-smoke: all good.');
