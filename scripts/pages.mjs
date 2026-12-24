import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, sitemap } from './render.mjs';
import { SITE } from '../src/site.js';

const root = fileURLToPath(new URL('..', import.meta.url)), all = pages();
const put = (file, text) => { mkdirSync(dirname(root + file), { recursive: true }); writeFileSync(root + file, text); };
for (const [file, html] of Object.entries(all)) put(file, html);
put('public/sitemap.xml', sitemap());
put('public/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${Object.keys(all).length} pages written`);
