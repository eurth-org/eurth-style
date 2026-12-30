// A site that needs an account says so where every other site promises "no cookies or accounts".
// Built for real, with Astro, so this reads what a visitor reads.
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import svelte from '@astrojs/svelte';
import { build } from 'astro';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import eurth, { finishBuild } from '../src/astro/integration.js';
import { defineSite } from '../src/build.js';
import { account, plain } from './fixtures/keeps/sites.mjs';

const PROMISE = 'Free forever: no ads, no analytics, trackers, cookies or accounts. What you make is yours, and lives in its link.';
const ABOUT = 'What you make here lives in its link: copy the link to share it, or to come back to it later. Nothing about you or your work is stored anywhere: no account, no cookies, no analytics. After your first visit, Example works offline too: it keeps a copy of itself on this device, and that is all it keeps.';

describe('a site with an account (keeps)', () => {
  const work = mkdtempSync(join(tmpdir(), 'eurth-keeps-'));
  /** @type {Record<string, { footer: string, about: string }>} */
  const seen = {};

  /** What's read on the page between two marks, without the markup. @param {string} html */
  const words = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

  beforeAll(async () => {
    await build({
      root: fileURLToPath(new URL('./fixtures/keeps/', import.meta.url)),
      configFile: false,
      logLevel: 'error',
      outDir: join(work, 'dist'),
      cacheDir: join(work, 'cache'),
      integrations: [svelte(), eurth(plain)],
    });
    for (const [name, file] of [['plain', 'index.html'], ['account', 'account/index.html']]) {
      const html = readFileSync(join(work, 'dist', file), 'utf8');
      seen[name] = {
        footer: words(html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? ''),
        about: words(html.match(/<section aria-labelledby="eu-about-yours"[\s\S]*?<\/section>/)?.[0] ?? ''),
      };
    }
  }, 60_000);
  afterAll(() => rmSync(work, { recursive: true, force: true }));

  it('changes nothing for a site that leaves it out', () => {
    expect(seen.plain.footer).toContain(PROMISE);
    expect(seen.plain.about).toBe(`Your work stays yours ${ABOUT}`);
  });

  it('puts its own words in the footer, in place of the part that is not true', () => {
    expect(seen.account.footer).toContain(`Free forever: no ads, no analytics or trackers. ${account.keeps}`);
    expect(seen.account.footer).not.toMatch(/cookies or accounts|lives in its link/);
  });

  it('says the same in About', () => {
    expect(seen.account.about).toMatch(/^What is kept /);
    expect(seen.account.about).toContain(account.keeps);
    expect(seen.account.about).not.toMatch(/no account|no cookies|stored anywhere|all it keeps|lives in its link/);
  });

  it('says the same in llms.txt', () => {
    const llms = (/** @type {typeof plain} */ site, /** @type {string} */ name) => {
      const dist = join(work, name);
      mkdirSync(dist, { recursive: true });
      finishBuild(dist, site);
      return readFileSync(join(dist, 'llms.txt'), 'utf8');
    };
    expect(llms(plain, 'llms-plain')).toContain('Example is free, runs in the browser and needs no account. It is made by Eurth (https://eurth.org), a worldbuilding and roleplay community since 2004. Nothing a visitor makes is stored: a design lives in its link.\n');
    const kept = llms(account, 'llms-account');
    expect(kept).toContain(`Example is free and runs in the browser. It is made by Eurth (https://eurth.org), a worldbuilding and roleplay community since 2004. ${account.keeps}\n`);
    expect(kept).not.toMatch(/no account|Nothing a visitor makes/);
  });

  it('is checked in defineSite()', () => {
    for (const wrong of ['', '  ', true, false, ['A list.']]) expect(() => defineSite({ ...plain, keeps: /** @type {any} */ (wrong) })).toThrow(/keeps/);
  });
});
