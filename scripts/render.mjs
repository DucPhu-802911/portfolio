// Turns the content modules into complete HTML pages: every word is on the page before any script runs.
import { readFileSync } from 'node:fs';
import vi from '../src/content/vi.js';
import en from '../src/content/en.js';
import { SITE, MAIL, LINKEDIN, GITHUB, PROJECTS, homePath, storyPath } from '../src/site.js';

export const languages = { vi, en };
const read = (f) => JSON.parse(readFileSync(new URL(`../src/${f}`, import.meta.url)));
const days = read('vnindex.json'), stocks = read('stocks.json');
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const date = (iso, lang) => (lang === 'vi' ? iso.split('-').reverse().join('/') : new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }));
const number = (v, lang, digits) => v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', digits === undefined ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** The four sessions worth a button, computed from the closes themselves. */
export function landmarks() {
  const change = (i) => days[i][1] / days[i - 1][1] - 1, all = days.map((_, i) => i), moves = all.slice(1);
  const best = (list, f) => list.reduce((a, b) => (f(b) > f(a) ? b : a));
  return { max: best(all, (i) => days[i][1]), min: best(all, (i) => -days[i][1]), fall: best(moves, (i) => -change(i)), rise: best(moves, change) };
}
export const emptyTiers = () => [...'ABCDE'].filter((t) => !stocks.some((s) => s[1] === t));
const STOCK_DAY = '2026-12-24';

const star = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 5 : 11.5; return `${(12 + Math.sin(a) * r).toFixed(1)},${(12 - Math.cos(a) * r).toFixed(1)}`; }).join(' ');
const out = (href, cls, text) => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${esc(text)}</a>`;

function shell(t, { path, twin, title, description, image, page, body, index = true, flight = '' }) {
  const here = SITE + path, there = SITE + twin, [viUrl, enUrl] = t.lang === 'vi' ? [here, there] : [there, here];
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8"><script>document.documentElement.classList.add("js")</script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#bfd9cd">
${index ? `<link rel="canonical" href="${here}"><link rel="alternate" hreflang="vi" href="${viUrl}"><link rel="alternate" hreflang="en" href="${enUrl}"><link rel="alternate" hreflang="x-default" href="${viUrl}">
<meta property="og:type" content="website"><meta property="og:url" content="${here}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${SITE}/og/${image}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${t.lang === 'vi' ? 'vi_VN' : 'en_GB'}">
<meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/src/fonts.css"><link rel="stylesheet" href="/src/style.css">
</head>
<body data-page="${page}">
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="nav">
<a class="nav-name" href="${homePath(t.lang)}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><polygon points="${star}"/></svg>${esc(t.short)}</a>
<nav aria-label="${esc(t.nav.main)}"><a href="${homePath(t.lang)}#projects">${esc(t.nav.projects)}</a><a href="${homePath(t.lang)}#about">${esc(t.nav.about)}</a><a href="#contact">${esc(t.nav.contact)}</a><a class="lang" href="${twin}" hreflang="${t.other}" lang="${t.other}" aria-label="${esc(t.otherName)}">${t.otherLabel}</a></nav>
</header>
${body}
<div class="journey">
<div class="field dusk"><canvas id="dusk" aria-hidden="true"></canvas>${flight && `<div class="years" aria-hidden="true">${[...new Set(days.map(([d]) => d.slice(0, 4)))].map((y) => `<span>${y}</span>`).join('')}</div><p class="tip" aria-hidden="true"><b></b><span></span></p>`}</div>
${flight}
<footer class="end" id="contact" data-nav="dusk">
<div class="end-text"><h2>${esc(t.end.title)}</h2>
<p><a class="mail" href="mailto:${MAIL}">${MAIL}</a></p>
<p class="links">${out(LINKEDIN, 'link', 'LinkedIn')}${out(GITHUB, 'link', 'GitHub')}</p></div>
</footer>
</div>
<script type="module" src="/src/main.js"></script>
</body>
</html>
`;
}

/** The seven stops of the flight over the index, one a year. */
function flight(t) {
  const f = t.flight, stop = ([day, h, p]) => { const v = days.find((d) => d[0] === day)[1]; return `<li class="leg" data-day="${day}"><div><h3>${esc(h)}</h3><p class="leg-day"><time datetime="${day}">${date(day, t.lang)}</time> <b>${number(v, t.lang, 2)} ${esc(t.hero.points)}</b></p><p>${esc(p)}</p></div></li>`; };
  return `<section class="flight" data-nav="flight" aria-labelledby="flight">
<div class="leg leg-lead"><div><h2 id="flight">${esc(f.title)}</h2><p>${esc(f.text)}</p></div></div>
<ol>${f.stops.map(stop).join('\n')}</ol>
</section>`;
}

export function home(lang) {
  const t = languages[lang], m = landmarks(), first = date(days[0][0], lang), last = date(days.at(-1)[0], lang);
  const mark = (k) => { const i = m[k], move = (days[i][1] / days[Math.max(0, i - 1)][1] - 1) * 100, value = k === 'fall' || k === 'rise' ? `${move < 0 ? '−' : '+'}${number(Math.abs(move), lang, 2)}%` : number(days[i][1], lang, 2); return `<button type="button" data-day="${days[i][0]}"><span>${esc(t.hero.marks[k])}</span><b>${value}</b><span>${date(days[i][0], lang)}</span></button>`; };
  const project = (x) => {
    const c = t.projects[x.slug], key = typeof c.key === 'function' ? c.key(date(STOCK_DAY, lang), emptyTiers()) : c.key;
    return `<section class="show show-${x.key}${x.flip ? ' flip' : ''}" data-nav="${x.tone}" data-devices="${x.key}" aria-labelledby="${x.key}">
<div class="stage"><canvas aria-label="${esc(c.alt)}" role="img"></canvas><img class="still" src="/src/shots/${x.shot}.webp" alt="${esc(c.alt)}" width="1680" height="1050" loading="lazy"><p class="tip" aria-hidden="true"><b></b><span></span></p></div>
<div class="beats">
<div class="beat beat-lead"><h2 id="${x.key}">${esc(c.name)}</h2><p class="lede">${esc(c.lede)}</p><p>${esc(c.intro)}</p><p class="key">${esc(key)}</p></div>
${c.beats.map(([h, p], i) => `<div class="beat"><h3>${esc(h)}</h3><p>${esc(p)}</p>${i === c.beats.length - 1 ? `<p class="links"><a class="btn" href="${storyPath(lang, x.slug)}">${esc(t.read)}</a>${out(x.live, 'link', t.live)}</p>` : ''}</div>`).join('\n')}
</div></section>`;
  };
  const a = t.about;
  return shell(t, { path: homePath(lang), twin: homePath(t.other), title: t.title, description: t.description, image: `home-${lang}`, page: 'home', flight: flight(t), body: `<main id="main">
<section class="hero" id="top" data-nav="clear">
<div class="field"><img class="still" src="/src/shots/field.webp" alt="" width="1600" height="900" loading="lazy"><canvas id="terrain" aria-hidden="true"></canvas>
<div class="years" aria-hidden="true">${'<span></span>'.repeat(7)}</div><p class="tip" aria-hidden="true"><b></b><span></span></p>
<div class="field-bar"><div><h2>${esc(t.hero.fieldTitle)}</h2><p>${esc(t.hero.fieldHelp)}</p></div><div class="marks">${['max', 'min', 'fall', 'rise'].map(mark).join('')}</div></div></div>
<div class="hero-first"><h1>${esc(t.name.replace(/ Đức Phú$/, ''))} <span>Đức Phú</span></h1>
<div class="hero-foot"><div class="hero-card"><p>${esc(t.hero.line)}</p><a class="btn" href="#projects">${esc(t.hero.cta)}</a></div>
<p class="hero-note">${esc(t.hero.note(first, last))} <span>${esc(t.hero.more)}</span></p></div></div>
</section>
<div id="projects">${PROJECTS.map(project).join('\n')}</div>
<section class="about" id="about" data-nav="light">
<div class="about-intro"><h2>${esc(a.title)}</h2><p>${esc(a.text)}</p></div>
<div class="banyan"><canvas id="tree" role="img" aria-label="${esc(a.tree)}"></canvas>
<dl class="work">${a.roots.map(([h, p]) => `<div><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl></div>
<div class="ways"><h2>${esc(a.waysTitle)}</h2><dl>${a.ways.map(([h, p]) => `<div><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl></div>
<article class="hack"><h2>${esc(a.hack.title)}</h2><p>${esc(a.hack.text)}</p><ul>${a.hack.stats.map(([n, w]) => `<li><b>${esc(n)}</b> ${esc(w)}</li>`).join('')}</ul></article>
</section>
</main>` });
}

/** One block of a story panel. */
function block(b, t) {
  const W = t.words;
  if (b.p) return `<p>${esc(b.p)}</p>`;
  if (b.h) return `<h3>${esc(b.h)}</h3>`;
  if (b.list) return `<ul class="plain">${b.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (b.people) return `<dl class="people">${b.people.map(([h, p]) => `<div><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl>`;
  if (b.cmp) return `<table class="grid cmp"><thead><tr><th scope="col">${W.before}</th><th scope="col">${W.after}</th></tr></thead><tbody>${b.cmp.map(([x, y]) => `<tr><td>${esc(x)}</td><td>${esc(y)}</td></tr>`).join('')}</tbody></table>`;
  if (b.table) return `<table class="grid"><thead><tr>${b.table.head.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map(([x, ...r]) => `<tr><th scope="row">${esc(x)}</th>${r.map((y) => `<td>${esc(y)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  if (b.stories) return `<ol class="stories">${b.stories.map(([s, done]) => `<li><p>${esc(s)}</p><div><b>${W.done}</b><ul>${done.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></li>`).join('')}</ol>`;
  if (b.why) return `<div class="why">${b.why.map(([h, y, z]) => `<div><h4>${esc(h)}</h4><dl><div><dt>${W.why}</dt><dd>${esc(y)}</dd></div><div><dt>${W.trade}</dt><dd>${esc(z)}</dd></div></dl></div>`).join('')}</div>`;
  if (b.flow) return `<ol class="flow">${b.flow.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
  if (b.bars) { const top = Math.max(...b.rows.map((r) => r[1])); return `<table class="bars"><caption>${esc(b.bars)}</caption><tbody>${b.rows.map(([n, v, mine]) => `<tr${mine ? ' class="mine"' : ''} style="--v:${(v / top).toFixed(4)}"><th scope="row">${esc(n)}</th><td><i></i><b>${number(v, t.lang)}${b.unit}</b></td></tr>`).join('')}</tbody></table>`; }
  if (b.fig) return `<figure><img src="/src/shots/${b.fig}.webp" srcset="/src/shots/${b.fig}-s.webp 840w, /src/shots/${b.fig}.webp 1680w" sizes="(max-width: 1023px) 92vw, 62vw" alt="${esc(b.alt)}" width="1680" height="1050" loading="lazy" decoding="async"><figcaption>${esc(b.cap)}</figcaption></figure>`;
  throw new Error(`Unknown block ${JSON.stringify(b).slice(0, 80)}`);
}

export function story(lang, slug) {
  const t = languages[lang], at = PROJECTS.findIndex((p) => p.slug === slug), x = PROJECTS[at], c = t.projects[slug], after = PROJECTS[(at + 1) % PROJECTS.length];
  const key = typeof c.key === 'function' ? c.key(date(STOCK_DAY, lang), emptyTiers()) : c.key;
  return shell(t, { path: storyPath(lang, slug), twin: storyPath(t.other, slug), title: `${c.name}, ${t.name}`, description: `${c.lede} ${c.intro}`, image: `${slug}-${lang}`, page: 'story', body: `<main id="main">
<section class="s-head show-${x.key}${x.flip ? ' flip' : ''}" data-nav="${x.tone}" data-motif="${x.key}">
<div class="s-scene"><canvas aria-hidden="true"></canvas><p class="tip" aria-hidden="true"><b></b><span></span></p></div>
<div class="s-title"><a class="link back" href="${homePath(lang)}#${x.key}">${esc(t.back)}</a><h1>${esc(c.name)}</h1><p class="lede">${esc(c.lede)}</p><p>${esc(c.intro)}</p>
<p class="links">${out(x.live, 'btn', t.live)}${out(x.code, 'link', t.code)}</p><p class="key">${esc(key)}</p></div>
</section>
<section class="s-body" data-nav="light">
<dl class="facts">${['role', 'tech', 'state'].map((k, i) => `<div><dt>${esc(t.facts[k])}</dt><dd>${esc(c.facts[i])}</dd></div>`).join('')}</dl>
<div class="tabs" data-label="${esc(t.tabsLabel)}">${t.tabs.map(([id, name]) => `<a href="#${id}" id="tab-${id}">${esc(name)}</a>`).join('')}</div>
${t.tabs.map(([id, name], i) => `<section class="panel" id="${id}" aria-labelledby="tab-${id}"><h2>${esc(name)}</h2><div>${c.panels[i].map((b) => block(b, t)).join('\n')}
${i < t.tabs.length - 1 ? `<p class="onward"><a class="btn" href="#${t.tabs[i + 1][0]}" data-tab>${esc(`${t.words.onward} ${t.tabs[i + 1][1]}`)}</a></p>` : ''}</div></section>`).join('\n')}
</section>
<a class="next show-${after.key}" data-nav="${after.tone}" href="${storyPath(lang, after.slug)}"><span>${esc(t.next)}</span><b>${esc(t.projects[after.slug].name)}</b><span>${esc(t.projects[after.slug].lede)}</span></a>
</main>` });
}

export function missing() {
  const t = vi, e = en;
  return shell(t, { path: '/404.html', twin: '/en/', title: t.missing.title, description: t.missing.text, page: 'missing', index: false, body: `<main id="main" class="missing" data-nav="light"><h1>${t.missing.title}</h1><p>${t.missing.text}</p><p lang="en">${e.missing.title}. ${e.missing.text}</p><p class="links"><a class="btn" href="/">${t.missing.cta}</a><a class="link" lang="en" href="/en/">${e.missing.cta}</a></p></main>` });
}

export function pages() {
  const all = { '404.html': missing() };
  for (const lang of ['vi', 'en']) { all[`${homePath(lang).slice(1)}index.html`] = home(lang); for (const { slug } of PROJECTS) all[`${storyPath(lang, slug).slice(1)}index.html`] = story(lang, slug); }
  return all;
}
export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['vi', 'en'].flatMap((l) => [homePath(l), ...PROJECTS.map((p) => storyPath(l, p.slug))]).map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
