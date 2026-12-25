import test from 'node:test';
import assert from 'node:assert/strict';
import { pages, languages, landmarks, sitemap } from './render.mjs';
import { existsSync, readFileSync } from 'node:fs';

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

test('the flight says what the closes say', () => {
  const days = JSON.parse(readFileSync(new URL('../src/vnindex.json', import.meta.url))), on = (d) => days.find((x) => x[0] === d)[1], year = (y) => days.filter((x) => x[0].startsWith(y));
  const top = (l) => l.reduce((a, b) => (b[1] > a[1] ? b : a)), low = (l) => l.reduce((a, b) => (b[1] < a[1] ? b : a)), peak = top(year('2022'))[1], floor = on('2022-11-15');
  assert.deepEqual(languages.vi.flight.stops.map((s) => s[0]), languages.en.flight.stops.map((s) => s[0]));
  assert.equal(low(days)[0], '2020-03-24'); assert.equal(days.find((d) => d[1] > 1500)[0], '2021-11-25');
  assert.equal(low(year('2022'))[0], '2022-11-15'); assert.equal(Math.round(peak - floor), 617); assert.equal(Math.round((1 - floor / peak) * 100), 40);
  assert.equal(top(year('2023'))[0], '2023-09-06'); assert.equal(Math.round(on('2023-09-06') - floor), 334);
  assert.equal(top(year('2024'))[0], '2024-06-13'); assert.equal(year('2024').filter((d) => d[1] > 1300).length, 2);
  assert.equal(days[landmarks().fall][0], '2025-04-03'); assert.equal(Math.round(on('2025-04-09')), 1094); assert.equal(Math.round(year('2025').at(-1)[1]), 1784);
  assert.equal(top(days)[0], '2026-05-18'); assert.equal(days.at(-1)[0], '2026-12-24'); assert.equal(((1 - days.at(-1)[1] / top(days)[1]) * 100).toFixed(1), '18.5');
});

test('every page has one h1,a title, a description, and no empty value', () => {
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
