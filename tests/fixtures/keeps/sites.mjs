// Two small sites for tests/keeps.test.js: one that keeps nothing, as every tool does, and the
// same one with an account.
import { defineSite } from '../../../src/build.js';

const facts = {
  id: 'example',
  name: 'Example',
  url: 'https://example.eurth.org',
  title: 'Example',
  description: 'A site for the tests.',
  tagline: 'Only a test',
  pages: [{ href: '/', label: 'Start' }],
  repo: 'https://github.com/eurth-org/eurth-style',
  ogAlt: 'Nothing.',
};

export const plain = defineSite(facts);
export const account = defineSite({ ...facts, keeps: "It needs your eurth.org account, keeps one sign-in cookie for 30 days and saves drafts on its own server." });
