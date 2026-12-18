import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { finishBuild, securityHeaders } from '../src/astro/integration.js';
import { ref as browserRef, wikipedia } from '../src/index.js';
import { describe, expect, it } from 'vitest';
import { GITHUB_FROM, pageId, defineSite, everyTool, githubLinksAllowed, launchedTools, pageTitle, ref, unlaunchedTools, webApplication, breadcrumbs, definedTermSet } from '../src/build.js';
import { fileSlug, pictureFilename } from '../src/download.js';
import { decodeState, encodeState, stateLink } from '../src/link.js';
import { DEFAULTS, decodePrefs, encodePrefs, setPrefs, shortcutsOn } from '../src/prefs.js';
import { APPROVED, seasonOf } from '../src/seasonal.js';
import { ART } from '../src/seasonal-art.js';
import { lineConfirm, lineHeartFilled, lineStill, lineSunnyLoop, lineSvg } from '../src/line.js';
import { markdownTable, markdownText, shareTargets } from '../src/share.js';
import { HEAD_SCRIPT } from '../src/generated.js';

const site = defineSite({
  id: 'flag',
  name: 'Flagwright',
  url: 'https://flag.eurth.org',
  title: 'Flagwright: free online flag maker for worldbuilders',
  description: 'A free online flag maker.',
  tagline: 'Flags made to fly',
  pages: [{ href: '/', label: 'Maker' }],
  repo: 'https://github.com/eurth-org/eurth-flag',
  ogAlt: 'A row of flags.',
});

describe('tools.json and the advent calendar', () => {
  const doors = everyTool().filter((tool) => tool.door);

  it('has fifteen doors, one a day from 10 to 24 December, at midnight in Brussels', () => {
    expect(doors.map((tool) => tool.door)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    doors.forEach((tool, i) => expect(tool.launch).toBe(`2026-12-${10 + i}T00:00:00+01:00`));
    expect(doors.map((tool) => tool.id)).toEqual(['arms', 'seats', 'names', 'cities', 'stats', 'dynasty', 'cal', 'time', 'bank', 'passport', 'rank', 'anthem', 'prompt', 'wiki', 'card']);
  });

  it('gives every tool an id that is its subdomain, a name, a pitch and a time with its offset', () => {
    for (const tool of everyTool()) {
      expect(tool.url).toBe(`https://${tool.id}.eurth.org`);
      expect(tool.name).toMatch(/^[A-Z]/);
      expect(tool.pitch).not.toMatch(/\.$/);
      expect(tool.launch).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
    }
    expect(new Set(everyTool().map((tool) => tool.id)).size).toBe(everyTool().length);
  });

  it('shows only what has launched at build time', () => {
    const names = (at) => launchedTools(new Date(at)).map((tool) => tool.id);
    expect(names('2026-11-14T12:00:00+01:00')).toEqual(['map', 'news', 'gov', 'flag']);
    expect(names('2026-11-14T23:59:59+01:00')).not.toContain('tools');
    expect(names('2026-11-15T00:00:00+01:00')).toContain('tools');
    expect(names('2026-12-09T23:59:59+01:00')).not.toContain('arms');
    expect(names('2026-12-10T00:00:00+01:00')).toContain('arms');
    expect(names('2026-12-10T00:00:00+01:00')).not.toContain('seats');
    // Seal has no door: it opened on 5 December, before the calendar. Every door is open on 24 December.
    expect(names('2026-12-04T23:59:59+01:00')).not.toContain('seal');
    expect(names('2026-12-05T00:00:00+01:00')).toContain('seal');
    expect(unlaunchedTools(new Date('2026-12-23T23:59:59+01:00')).map((tool) => tool.id)).toEqual(['card']);
    expect(unlaunchedTools(new Date('2026-12-24T00:00:00+01:00'))).toEqual([]);
  });

  it('follows EURTH_BUILD_TIME, so a launch can be built ahead of its door', () => {
    process.env.EURTH_BUILD_TIME = '2026-12-13T00:00:00+01:00';
    try {
      expect(launchedTools().at(-1)?.id).toBe('cities');
      process.env.EURTH_BUILD_TIME = 'soon';
      expect(() => launchedTools()).toThrow(/isn't a time/);
    } finally {
      delete process.env.EURTH_BUILD_TIME;
    }
  });

  it('keeps GitHub links back until 25 December', () => {
    expect(GITHUB_FROM).toBe('2026-12-25T00:00:00+01:00');
    expect(githubLinksAllowed(new Date('2026-12-24T23:59:59+01:00'))).toBe(false);
    expect(githubLinksAllowed(new Date('2026-12-25T00:00:00+01:00'))).toBe(true);
  });
});

describe('a site and its pages', () => {
  it('is checked when defined', () => {
    expect(site.host).toBe('flag.eurth.org');
    expect(() => defineSite({ ...site, url: 'https://flag.eurth.org/' })).toThrow(/url/);
    expect(() => defineSite({ ...site, pages: [] })).toThrow(/pages/);
    expect(() => defineSite({ ...site, ogAlt: '' })).toThrow(/ogAlt/);
  });

  it('titles the start page with the pattern and other pages with their name', () => {
    expect(pageTitle(site, '/')).toBe('Flagwright: free online flag maker for worldbuilders');
    expect(pageTitle(site, '/guide/', 'Guide')).toBe('Guide · Flagwright');
  });

  it('marks outbound links, and only those', () => {
    expect(ref('https://eurth.org/', site.host)).toBe('https://eurth.org/?ref=flag.eurth.org');
    expect(ref('https://flag.eurth.org/guide/', site.host)).toBe('https://flag.eurth.org/guide/');
    expect(ref('/guide/', site.host)).toBe('/guide/');
    expect(ref('mailto:x@example.org', site.host)).toBe('mailto:x@example.org');
  });

  it('offers the same helpers to browser code', () => {
    expect(browserRef).toBe(ref);
    expect(wikipedia('Nordic cross flag', site.host)).toBe('https://en.wikipedia.org/wiki/Nordic_cross_flag?ref=flag.eurth.org');
  });

  it('describes itself to search engines', () => {
    expect(webApplication(site)).toMatchObject({ '@type': 'WebApplication', isAccessibleForFree: true, offers: { price: '0' } });
    expect(breadcrumbs(site, [{ name: 'Guide', path: '/guide/' }]).itemListElement.map((step) => step.item)).toEqual(['https://flag.eurth.org/', 'https://flag.eurth.org/guide/']);
    const set = definedTermSet(site, { name: 'Glossary', path: '/glossary/', terms: [{ id: 'canton', term: 'Canton', definition: 'The upper hoist quarter.' }] });
    expect(set.hasDefinedTerm[0]).toMatchObject({ '@type': 'DefinedTerm', url: 'https://flag.eurth.org/glossary/#canton' });
  });
});

describe("this visit's choices", () => {
  it('start on Auto, sound off, motion as the device asks, single-key shortcuts on', () => {
    expect(decodePrefs('')).toEqual(DEFAULTS);
    expect(encodePrefs(DEFAULTS)).toBe('');
  });

  it('survive the trip through window.name', () => {
    for (const theme of ['auto', 'light', 'dark']) {
      for (const sound of [true, false]) {
        for (const motion of [true, false]) {
          for (const shortcuts of [true, false]) {
            const prefs = { theme, sound, motion, shortcuts };
            if (encodePrefs(prefs)) expect(decodePrefs(encodePrefs(prefs))).toEqual(prefs);
          }
        }
      }
    }
    expect(encodePrefs({ theme: 'dark', sound: false, motion: true })).toBe('eurth:1:d:0:a');
  });

  it('say that single keys are off in a fourth part, and only then, so an older release still reads the rest', () => {
    // Before 1.15.0 the shape had three parts and nothing else was read: a visit with shortcuts on must look the same.
    expect(encodePrefs({ theme: 'dark', sound: true, motion: false, shortcuts: true })).toBe('eurth:1:d:1:0');
    expect(encodePrefs({ theme: 'auto', sound: false, motion: true, shortcuts: false })).toBe('eurth:1:a:0:a:0');
    expect(decodePrefs('eurth:1:d:1:0')).toMatchObject({ shortcuts: true });
    expect(decodePrefs('eurth:1:d:1:0:0')).toEqual({ theme: 'dark', sound: true, motion: false, shortcuts: false });
    expect(decodePrefs('eurth:1:d:1:0:1')).toEqual(DEFAULTS);
    expect(shortcutsOn()).toBe(true);
    setPrefs({ shortcuts: false });
    expect(shortcutsOn()).toBe(false);
    setPrefs({ shortcuts: true });
  });

  it("ignore a window.name that isn't theirs", () => {
    for (const name of ['popup', 'eurth:1:x:0:a', 'eurth:2:d:0:a', 'eurth:1:d:0:a<script>', '{"theme":"dark"}']) expect(decodePrefs(name)).toEqual(DEFAULTS);
  });

  it('are read by the head script in the same shape', () => {
    expect(HEAD_SCRIPT).toContain('/^eurth:1:([ald]):([01]):([a0])(?::0)?$/');
    expect(HEAD_SCRIPT).toContain("'#002b36':'#ffffff'");
    expect(HEAD_SCRIPT).not.toMatch(/localStorage|sessionStorage|cookie/);
  });
});

describe('a design in its link', () => {
  it('comes back as it went in', () => {
    const design = { n: 'Ørioni “the Great”', c: ['#fff', 1, null], deep: { ok: true } };
    expect(decodeState(encodeState(design, 3))).toEqual({ version: 3, value: design });
    expect(encodeState(design)).toMatch(/^1\.[A-Za-z0-9_-]+$/);
  });

  it('is the only thing in the query string, and absent when there is nothing to say', () => {
    expect(stateLink({ n: 'Orioni' }, { base: 'https://flag.eurth.org/?ref=x&d=old#top' })).toBe(`https://flag.eurth.org/?d=${encodeState({ n: 'Orioni' })}`);
    expect(stateLink({}, { base: 'https://flag.eurth.org/?d=old' })).toBe('https://flag.eurth.org/');
    expect(stateLink(null, { base: 'https://flag.eurth.org/guide/' })).toBe('https://flag.eurth.org/guide/');
  });

  it("never throws on a link that isn't one", () => {
    for (const text of [null, undefined, '', 'x', '1.', '1.!!!', '1.e30=', `1.${'A'.repeat(9000)}`, '99999.e30', '1.eyJh']) {
      expect(() => decodeState(text)).not.toThrow();
    }
    expect(decodeState('1.!!!')).toBeNull();
    expect(decodeState(`1.${'A'.repeat(9000)}`)).toBeNull();
    expect(decodeState('1.eyJh')).toBeNull();
  });
});

describe('sharing', () => {
  const targets = shareTargets({ url: 'https://flag.eurth.org/?d=1.e30', title: 'Orioni & co', text: 'A flag. Made with Flagwright.' });

  it('offers the suite’s ten places, the Eurth forum first, as plain https or mailto links', () => {
    expect(targets.map((t) => t.label)).toEqual(['Eurth forum', 'Reddit', 'Bluesky', 'X', 'Facebook', 'LinkedIn', 'Tumblr', 'WhatsApp', 'Telegram', 'Email']);
    for (const target of targets) expect(target.href).toMatch(/^(https:\/\/|mailto:)/);
    expect(targets[0].href).toBe('https://eurth.org/new-topic?title=Orioni%20%26%20co&body=A%20flag.%20Made%20with%20Flagwright.%0A%0Ahttps%3A%2F%2Fflag.eurth.org%2F%3Fd%3D1.e30');
  });

  it('keeps a typed name from turning into Markdown', () => {
    expect(markdownText('*Orioni* [x](y)')).toBe('\\*Orioni\\* \\[x\\]\\(y\\)');
  });
});

describe('Markdown', () => {
  it('writes a table, with cells kept literal', () => {
    expect(markdownTable(['Name', 'Seats'], [['A|B', 12], ['*Reds*', 7]])).toBe('| Name | Seats |\n| --- | --- |\n| A\\|B | 12 |\n| \\*Reds\\* | 7 |');
  });

  it('keeps a cell on one line', () => {
    expect(markdownTable(['Note'], [['one\ntwo']])).toContain('| one two |');
  });
});

describe('line-md icons', () => {
  it('have a finished drawing with nothing that moves', () => {
    for (const icon of [lineConfirm, lineHeartFilled, lineSunnyLoop]) {
      const still = lineStill(icon);
      expect(still).not.toMatch(/<(animate|set)\b/);
      expect(still).toContain('<path');
    }
  });

  it('end where their animations leave them', () => {
    expect(lineStill(lineConfirm)).toContain('stroke-dashoffset="0"');
    expect(lineStill(lineHeartFilled)).toContain('fill-opacity="1"');
  });

  it('carry both drawings, with ids of their own', () => {
    const svg = lineSvg(lineConfirm, 'a1');
    expect(svg).toContain('class="eu-line-moving"');
    expect(svg).toContain('class="eu-line-still"');
    const ids = (text) => [...text.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    const twice = [...ids(lineSvg(lineSunnyLoop, 'a1')), ...ids(lineSvg(lineSunnyLoop, 'a2'))];
    expect(new Set(twice).size).toBe(twice.length);
  });
});

describe('the service worker', () => {
  const worker = readFileSync(new URL('../src/offline/sw.js', import.meta.url), 'utf8');

  it('keeps one cache and clears every other, whatever an older worker called it', () => {
    expect(worker).toContain('keys.filter((k) => k !== CACHE)');
    expect(worker).not.toContain('startsWith(`${NAME}-`) &&');
  });

  // While a deploy spreads, a page can ask a server that doesn't have its scripts yet, and
  // Cloudflare sends a path's headers with that "not found" too. Told to keep it for a year, a
  // browser never asked again: the script stayed missing and the install below failed.
  it('is served with nothing a browser may keep without asking', () => {
    const headers = securityHeaders([]);
    expect(headers).toContain('/_astro/*\n  Cache-Control: public, max-age=0, must-revalidate\n');
    expect(headers).toContain('/sw.js\n  Cache-Control: no-cache\n');
    expect(headers).not.toMatch(/immutable|max-age=[1-9]/);
  });

  it('asks for each file again when it installs, past what the browser kept', () => {
    expect(worker).toContain("cache.addAll(APP.map((url) => new Request(url, { cache: 'no-cache' })))");
    expect(worker).not.toContain('cache.addAll(APP)');
  });

  it('leaves the tool\'s own API alone', () => {
    expect(worker).toContain("url.pathname.startsWith('/api/')");
  });

  it('is written with what to keep now, and what to keep once fetched', () => {
    const dist = mkdtempSync(join(tmpdir(), 'eurth-dist-'));
    try {
      mkdirSync(join(dist, 'flags'));
      mkdirSync(join(dist, '_astro'));
      writeFileSync(join(dist, 'index.html'), '<html><head><script>let a = 1;</script><script type="application/ld+json">{}</script></head></html>');
      writeFileSync(join(dist, '_astro/app.abc123.js'), 'export {};');
      writeFileSync(join(dist, 'flags/be.svg'), '<svg/>');
      writeFileSync(join(dist, 'og.png'), '');
      const result = finishBuild(dist, site, { offlineSkip: [/^flags\//] });
      const built = readFileSync(join(dist, 'sw.js'), 'utf8');
      expect(built).toContain('const NAME = "eurth-flag";');
      expect(built).toContain('const APP = ["/_astro/app.abc123.js","/"');
      expect(built).not.toContain('"/flags/be.svg"');
      expect(built).not.toContain('"/og.png"');
      expect(built).toContain('const LATER = ["^flags\\\\/"].map(');
      expect(result).toMatchObject({ hashes: 1, kept: 3 });
      expect(readFileSync(join(dist, '_headers'), 'utf8')).toMatch(/script-src 'self' 'sha256-[A-Za-z0-9+/=]+';/);
      expect(JSON.parse(readFileSync(join(dist, 'manifest.webmanifest'), 'utf8'))).toMatchObject({ name: 'Flagwright', description: site.description, display: 'standalone' });
      expect(readFileSync(join(dist, 'robots.txt'), 'utf8')).toContain('Sitemap: https://flag.eurth.org/sitemap-index.xml');
    } finally {
      rmSync(dist, { recursive: true, force: true });
    }
  });
});

describe('a picture to keep', () => {
  it('names a picture for what it is, with nothing to say when that is what was asked for', () => {
    expect(pictureFilename('orioni-flag', new Blob([], { type: 'image/png' }), 'image/png')).toEqual({ filename: 'orioni-flag.png', type: 'image/png', note: null });
    expect(pictureFilename('orioni-flag', new Blob([], { type: 'image/webp' }), 'image/webp')).toEqual({ filename: 'orioni-flag.webp', type: 'image/webp', note: null });
  });

  it('calls a PNG a PNG when the browser was asked for WebP, and says so plainly', () => {
    // Safari 27: canvas.toBlob(…, 'image/webp') answers with a blob whose type is image/png.
    const file = pictureFilename('orioni-flag', new Blob([], { type: 'image/png' }), 'image/webp');
    expect(file).toEqual({ filename: 'orioni-flag.png', type: 'image/png', note: 'This browser can’t make WebP pictures, so this one is a PNG.' });
  });

  it('asks for a PNG unless told otherwise, as svgToPicture() does', () => {
    expect(pictureFilename('plate', new Blob([], { type: 'image/png' }))).toMatchObject({ filename: 'plate.png', note: null });
    expect(pictureFilename('plate', new Blob([], { type: 'image/webp' }))).toMatchObject({ filename: 'plate.webp', type: 'image/webp', note: 'This browser can’t make PNG pictures, so this one is a WebP.' });
  });

  it('reads a media type however it is written', () => {
    expect(pictureFilename('a', { type: 'IMAGE/PNG' }, 'image/webp').filename).toBe('a.png');
    expect(pictureFilename('a', { type: ' image/webp; charset=binary' }, 'image/webp')).toMatchObject({ filename: 'a.webp', note: null });
  });

  it('falls back on what was asked for when the picture does not say what it is', () => {
    for (const type of ['', 'image/jpeg', 'application/octet-stream', 'toString', '__proto__']) {
      expect(pictureFilename('a', { type }, 'image/webp')).toEqual({ filename: 'a.webp', type: 'image/webp', note: null });
      expect(pictureFilename('a', { type })).toEqual({ filename: 'a.png', type: 'image/png', note: null });
    }
  });

  it('leaves the name alone: fileSlug() makes it safe first', () => {
    expect(pictureFilename(`${fileSlug('Côte d’Or')}-flag`, { type: 'image/png' }).filename).toBe('cote-d-or-flag.png');
    expect(pictureFilename('v1.2-flag', { type: 'image/webp' }, 'image/webp').filename).toBe('v1.2-flag.webp');
  });
});

describe('the seasonal yurt', () => {
  const on = (date) => seasonOf(new Date(date), { approvedOnly: false });

  it("keeps the design kit's dates", () => {
    expect([on('2027-02-01'), on('2027-02-14'), on('2027-02-15')]).toEqual(['valentines', 'valentines', null]);
    expect([on('2027-04-15'), on('2027-04-16'), on('2027-04-22'), on('2027-04-23')]).toEqual([null, 'earth-day', 'earth-day', null]);
    expect([on('2027-06-01'), on('2027-06-30'), on('2027-07-01')]).toEqual(['pride', 'pride', null]);
    expect([on('2026-10-31'), on('2026-11-14'), on('2026-12-01'), on('2026-12-31'), on('2027-01-01')]).toEqual(['halloween', null, 'december', 'december', null]);
  });

  it('shows only approved yurts on the tools, and all five are', () => {
    expect([...APPROVED].sort()).toEqual(['december', 'earth-day', 'halloween', 'pride', 'valentines']);
    expect(seasonOf(new Date('2027-06-10'))).toBe('pride');
    expect(seasonOf(new Date('2026-12-10'))).toBe('december');
    expect(seasonOf(new Date('2026-11-14'))).toBeNull();
  });

  it("never changes the yurt's own shape", () => {
    const yurt = /<g transform="translate\(0\.6,-193\.986\)" fill="#[0-9a-f]{6}"><path d="M68\.9,319L46,384\.1[^"]*"><\/path><path d="M110\.4,261\.1[^"]*"><\/path><\/g>/;
    for (const art of Object.values(ART)) expect(art).toMatch(yurt);
  });
});

describe("the pinned name's line", () => {
  const css = readFileSync(new URL('../dist/eurth.css', import.meta.url), 'utf8');
  const rule = (/** @type {string} */ selector) => css.match(new RegExp(`(?:^|\\n)${selector.replace('.', '\\.')} \\{[^}]*\\}`))?.[0] ?? '';

  it('pins the header one blue bar above the screen, so the name stays in view', () => {
    // The header's top follows --eu-sticky-top: the name's line alone, or with the blue bar while it shows.
    expect(rule('.eu-header')).toMatch(/position: sticky;\s*top: calc\(var\(--eu-sticky-top\) - var\(--eu-topbar-height\) - var\(--eu-name-height\)\)/);
    expect(css).toMatch(/--eu-name-height: calc\(var\(--size-target\) \+ 2 \* var\(--space-2\) \+ 1px\);\s*--eu-sticky-top: calc\(var\(--size-target\) \+ 2 \* var\(--space-2\) \+ 1px\)/);
  });

  it('glides the blue bar back in on the way up, with everything pinned under it', () => {
    // A length the browser can move from one value to the next: whatever says top: var(--eu-sticky-top) moves in step.
    expect(css).toMatch(/@property --eu-sticky-top \{\s*syntax: '<length>';\s*inherits: true;\s*initial-value: 0px;/);
    // Only while the bar comes or goes: a height that changes because a line wrapped takes effect at once.
    expect(css).toMatch(/html\.eu-gliding \{\s*transition: --eu-sticky-top 0\.2s/);
    expect(css.indexOf("html[data-motion='still'] {")).toBeGreaterThan(css.indexOf('html.eu-gliding {'));
    expect(css).toMatch(/html\[data-motion='still'\] \{\s*transition: none;/);
    const fun = readFileSync(new URL('../src/fun.js', import.meta.url), 'utf8');
    const pinned = fun.slice(fun.indexOf('export function pinnedHeader'), fun.indexOf('export function openAbout'));
    // Only the reader's own scrolling brings it back, never a jump the page makes itself.
    for (const signal of ["'wheel'", "'touchmove'", "'keydown'", "'mousedown'"]) expect(pinned).toContain(signal);
    expect(pinned).toMatch(/up = byReader \? up - moved : 0/);
    expect(pinned).toContain("root.classList.add('eu-gliding')");
    // Keyboard focus in the bar is never out of sight, and the bar stays while it is in use.
    expect(pinned).toMatch(/addEventListener\('focusin'/);
    expect(pinned).toContain("details[open], :focus-visible");
  });

  it('lets go on a very short screen, on paper and without script, and says so in --eu-sticky-top', () => {
    // Without script nothing measures the blue bar, which wraps on a phone: a guess would pin part of it.
    const at = css.indexOf('@media print, (max-height: 420px), (scripting: none)');
    expect(at).toBeGreaterThan(-1);
    expect(css.slice(at)).toMatch(/--eu-sticky-top: 0px;[\s\S]*?\.eu-header \{\s*position: relative;/);
  });

  it('keeps the scroll line on a very short screen, along the top, where the header has scrolled away', () => {
    const short = css.slice(css.indexOf('@media (max-height: 420px) {\n  .eu-progress'));
    expect(short).toMatch(/^@media \(max-height: 420px\) \{\s*\.eu-progress \{\s*position: fixed;\s*top: 0;\s*bottom: auto;/);
    // After the line's own rule, or it would not win.
    expect(css.indexOf('@media (max-height: 420px) {\n  .eu-progress')).toBeGreaterThan(css.search(/\n\.eu-progress \{/));
  });

  it('keeps jumps and the contents list clear of it', () => {
    expect(css).toMatch(/scroll-padding-top: calc\(var\(--eu-sticky-top, 0px\) \+ var\(--space-4\)\)/);
    expect(rule('.eu-toc')).toContain('var(--eu-sticky-top, 0px)');
  });

  it('draws the scroll line inside the header, under the name, and nowhere else', () => {
    const header = readFileSync(new URL('../src/components/Header.astro', import.meta.url), 'utf8');
    const page = readFileSync(new URL('../src/components/Page.astro', import.meta.url), 'utf8');
    expect(header.indexOf('class="eu-progress"')).toBeGreaterThan(header.indexOf('class="eu-masthead"'));
    expect(page).not.toContain('eu-progress');
    expect(rule('.eu-progress')).toMatch(/position: absolute;[\s\S]*bottom: -1px;/);
  });

  it('opens the Tools menu inside the screen on a phone, where its pill wraps to the left', () => {
    // Hung from the pill's right edge it ran off the left of the screen: on a phone it hangs from the bar.
    const phone = css.slice(css.lastIndexOf('@media (max-width: 720px) {\n  .eu-column'));
    expect(phone).toMatch(/\.eu-topbar \.eu-bar \{\s*position: relative;/);
    expect(phone).toMatch(/\.eu-topbar \.eu-menu \{\s*position: static;/);
    expect(phone).toMatch(/\.eu-topbar \.eu-menu-list \{\s*top: 100%;\s*right: var\(--eu-gutter, var\(--space-4\)\);\s*left: var\(--eu-gutter, var\(--space-4\)\);\s*width: auto;\s*max-width: none;/);
  });
});

describe('About, on every page', () => {
  const component = (/** @type {string} */ name) => readFileSync(new URL(`../src/components/${name}`, import.meta.url), 'utf8');
  const header = component('Header.astro');
  const page = component('Page.astro');
  const about = component('AboutDialog.svelte');
  const fun = readFileSync(new URL('../src/fun.js', import.meta.url), 'utf8');

  it('has a pill in the blue bar and a "?" button on the pinned line, both real buttons', () => {
    const pill = header.match(/<button[^>]*eu-about-pill[^>]*>/)?.[0] ?? '';
    const help = header.match(/<button[^>]*eu-about-help[^>]*>/)?.[0] ?? '';
    for (const button of [pill, help]) expect(button).toMatch(/type="button"[\s\S]*data-eu-about[\s\S]*aria-haspopup="dialog"/);
    expect(header.indexOf('eu-about-pill')).toBeLessThan(header.indexOf('class="eu-masthead"'));
    expect(header.indexOf('eu-about-help')).toBeGreaterThan(header.indexOf('class="eu-masthead"'));
    // The "?" stands alone, so it says what it opens, to screen readers and in a tooltip.
    expect(help).toMatch(/aria-label=\{`About \$\{site\.name\} and keyboard shortcuts`\}/);
    expect(help).toContain('data-tip="About and shortcuts (?)"');
  });

  it('comes with Page, unless the tool has an About of its own or wants none', () => {
    expect(page).toMatch(/const about = site\.about !== false && !ownAbout;/);
    expect(page).toMatch(/ownAbout = Astro\.slots\.has\('bar'\) && \/href=\(\["'\]\)#about\\1\/\.test\(await Astro\.slots\.render\('bar'\)\)/);
    expect(page).toMatch(/\{\s*about && \(\s*<AboutDialog\s+client:idle/);
    expect(page).toContain("about={about}");
  });

  it('says what the tool does, where work is kept, the keys and this visit\'s switches', () => {
    for (const heading of ['What it does', 'Your work stays yours', 'Ideas', 'Keyboard', 'Sound and motion']) expect(about).toContain(heading);
    expect(about).toContain('id="eu-about"');
    expect(about).toContain('aria-labelledby="eu-about-title"');
    for (const pref of ['shortcuts', 'sound', 'motion']) expect(about).toContain(`setPrefs({ ${pref}: !prefs.${pref} })`);
    // Two shortcuts may do the same thing (Flagwright: two ways to redo), so rows aren't told apart by their words.
    expect(about).toContain('{#each every as shortcut, row (row)}');
    // The suite's own keys are always listed, after the tool's.
    expect(about).toMatch(/\[\.\.\.keys, \{ keys: \['\?'\], does: 'This window' \}, \{ keys: \['Esc'\]/);
  });

  it('opens with the ? key only where a single key may act', () => {
    const win = fun.slice(fun.indexOf('export function aboutWindow'));
    expect(win).toMatch(/event\.key !== '\?' \|\| event\.ctrlKey \|\| event\.metaKey \|\| event\.altKey \|\| !shortcutsOn\(\)/);
    expect(win).toContain("closest('input, textarea, select, [contenteditable]')");
    expect(win).toContain("document.querySelector('dialog[open]')");
  });

  it('is described by the tool in defineSite(), and checked there', () => {
    const base = { id: 'flag', name: 'Flagwright', url: 'https://flag.eurth.org', title: 't', description: 'd', tagline: 'g', pages: [{ href: '/', label: 'Maker' }], repo: 'r', ogAlt: 'o' };
    expect(() => defineSite({ ...base, about: 'One paragraph.', keys: [{ keys: 'R', does: 'A random flag' }, { keys: ['Mod', 'Z'], does: 'Undo' }] })).not.toThrow();
    expect(() => defineSite({ ...base, about: false })).not.toThrow();
    expect(() => defineSite({ ...base, about: ['Fine.', ''] })).toThrow(/about/);
    expect(() => defineSite({ ...base, about: /** @type {any} */ (true) })).toThrow(/about/);
    expect(() => defineSite({ ...base, keys: /** @type {any} */ ([{ keys: 'R' }]) })).toThrow(/keys/);
  });

  it('leaves no button behind where there is no script to open it', () => {
    const css = readFileSync(new URL('../dist/eurth.css', import.meta.url), 'utf8');
    expect(css).toMatch(/@media \(scripting: none\) \{\s*\[data-eu-about\] \{\s*display: none;/);
  });
});

describe('layouts a tool imports instead of writing', () => {
  const css = readFileSync(new URL('../dist/eurth.css', import.meta.url), 'utf8');
  const component = (/** @type {string} */ name) => readFileSync(new URL(`../src/components/${name}`, import.meta.url), 'utf8');

  it('lays the maker out in the stylesheet, so a tool needs no grid of its own', () => {
    expect(css).toMatch(/\.eu-maker-columns \{[^}]*grid-template-columns: minmax\(0, 1fr\) minmax\(0, var\(--eu-maker-result, 1\.4fr\)\)/);
    expect(css).toMatch(/\.eu-maker-after \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  });

  it('pins the result under the name\'s line, and lets go on a narrow screen', () => {
    expect(css).toMatch(/\.eu-maker--pin \.eu-maker-result \{\s*position: sticky;\s*top: calc\(var\(--eu-sticky-top, 0px\) \+ var\(--space-4\)\)/);
    const narrow = css.slice(css.indexOf('@media (max-width: 900px) {\n  .eu-maker-columns'));
    expect(narrow).toMatch(/\.eu-maker-result \{\s*order: -1;/);
    expect(narrow).toMatch(/\.eu-maker--pin \.eu-maker-result \{\s*position: static;/);
  });

  it('has a component for every page a tool has, and the parts inside the maker', () => {
    for (const name of ['MakerPage.astro', 'GuidePage.astro', 'GlossaryPage.astro', 'GalleryPage.astro', 'NextStep.astro', 'MakerLayout.svelte', 'Section.svelte', 'Downloads.svelte', 'SaveShareCard.svelte', 'ExportCard.svelte']) {
      expect(component(name).length, name).toBeGreaterThan(200);
    }
  });

  it('hands Page\'s slots on from every page layout, and says which were really given', () => {
    for (const name of ['MakerPage.astro', 'GuidePage.astro', 'GlossaryPage.astro', 'GalleryPage.astro']) {
      const source = component(name);
      for (const slot of ['mark', 'bar', 'actions', 'thanks', 'inspirations', 'head']) expect(source, `${name}: ${slot}`).toContain(`<slot name="${slot}" slot="${slot}" />`);
      expect(source, name).toContain('filled={filled}');
    }
  });

  it('keeps the starter free of layout styles of its own', () => {
    const maker = readFileSync(new URL('../starter/src/tool/Maker.svelte', import.meta.url), 'utf8');
    expect(maker).not.toMatch(/^<style/m);
    for (const page of ['index', 'guide', 'glossary', 'templates']) {
      expect(readFileSync(new URL(`../starter/src/pages/${page}.astro`, import.meta.url), 'utf8'), page).not.toMatch(/^<style/m);
    }
  });

  it('makes an id from a term', () => {
    expect(pageId('Grand style')).toBe('grand-style');
    expect(pageId('Liberté, égalité')).toBe('liberte-egalite');
    expect(pageId('  ')).toBe('item');
  });
});
