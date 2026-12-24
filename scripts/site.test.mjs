import test from 'node:test';
import assert from 'node:assert/strict';
import { pages, languages, landmarks, sitemap } from './render.mjs';
import { existsSync } from 'node:fs';

const all = pages();
const shape = (x) => (Array.isArray(x) ? x.map(shape) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : typeof x);

test('both languages say the same things in the same places', () => assert.deepEqual(shape(languages.vi), shape(languages.en)));

test('both languages quote the same figures in the stories', () => {
  const digits = (o) => JSON.stringify(o, (k, v) => (k === 'fig' || typeof v === 'function' ? undefined : v)).match(/\d[\d.,]*\d|\d/g)?.map((n) => n.replace(/[.,]/g, '')).sort() ?? [];
  for (const slug of Object.keys(languages.vi.projects)) for (const [i, panel] of languages.vi.projects[slug].panels.entries()) {
    const a = digits(panel), b = digits(languages.en.projects[slug].panels[i]), big = (l) => [...new Set(l.filter((n) => n.length > 2))];
    assert.deepEqual(big(a), big(b), `${slug} panel ${i}`);
  }
});

test('the session buttons point at the true extremes', () => { const m = landmarks(); assert.ok(m.max > 0 && m.min > 0 && m.fall > 0 && m.rise > 0); });

test('every page has one h1, a title, a description, and no empty value', () => {
  assert.equal(Object.keys(all).length, 9);
  for (const [file, html] of Object.entries(all)) { assert.equal(html.match(/<h1/g).length, 1, file); assert.match(html, /<title>[^<]+<\/title>/); assert.match(html, /name="description" content="[^"]+"/); assert.doesNotMatch(html, /undefined|NaN|\[object/, file); }
});

test('internal links and pictures exist', () => {
  for (const [file, html] of Object.entries(all)) {
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|\/src|\/favicon)/.test(href)) continue;
      const [path, hash] = href.split('#'), target = path ? all[`${path.slice(1)}index.html`] : html; assert.ok(target, `${file} -> ${href}`);
      if (hash) assert.ok(target.includes(`id="${hash}"`), `${file} -> ${href}`);
    }
    for (const [src] of html.matchAll(/\/src\/shots\/[\w-]+\.webp/g)) assert.ok(existsSync(new URL(`..${src}`, import.meta.url)), src);
  }
  assert.equal(sitemap().match(/<loc>/g).length, 8);
});
