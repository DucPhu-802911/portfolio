const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Scenes load when they are about to be seen. Where one cannot run, the page keeps its picture and its text.
const near = (el, margin, go) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); go().catch((err) => { console.warn('Scene not available:', err.message); el.closest('section, .journey')?.classList.add('flat'); }); } }, { rootMargin: margin }); o.observe(el); };
document.fonts.load('700 40px Phudu', 'ABCDE').finally(() => {
  const field = $('#terrain'), ridge = $('#ridge'), tree = $('#tree'), dusk = $('#dusk');
  if (field) near(field, '0px', async () => (await import('./terrain.js')).startTerrain(field, $('.tip.low'), $$('.years.low span')));
  // The flight is heavy, so the opening settles first; the first scroll brings it at once.
  if (ridge) { let go = () => { go = () => {}; near(ridge.closest('.hero'), '0px', async () => (await import('./flight.js')).startFlight(ridge)); }; addEventListener('scroll', () => go(), { passive: true, once: true }); setTimeout(() => go(), 1600); }
  for (const s of $$('[data-devices]')) near(s, '120%', async () => (await import('./scenes.js')).show(s));
  for (const s of $$('[data-motif]')) near(s, '0px', async () => (await import('./scenes.js')).motif(s));
  if (tree) near(tree, '80%', async () => (await import('./tree.js')).startTree(tree));
  if (dusk) near(dusk, '80%', async () => (await import('./home.js')).startHome(dusk));
});

// The bar takes the colour of the section under it.
const nav = $('.nav'), zones = $$('[data-nav]');
const tone = () => { const z = zones.find((el) => { const b = el.getBoundingClientRect(); return b.height && b.top <= 36 && b.bottom > 36; }); if (z) nav.dataset.tone = z.dataset.nav === 'clear' && scrollY > 40 && (!z.matches('.hero') || z.matches('.flat')) ? 'sky' : z.dataset.nav; };
addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); addEventListener('tone', tone); tone();

// Story tabs. Without this script the panels simply follow one another and the tabs are links to them.
const bar = $('.tabs');
if (bar) {
  const tabs = $$('a', bar), panels = tabs.map((t) => $(t.hash)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', bar.dataset.label);
  tabs.forEach((t, i) => { t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', panels[i].id); panels[i].setAttribute('role', 'tabpanel'); });
  const start = () => $('.facts').getBoundingClientRect().bottom + scrollY - nav.offsetHeight + 24;
  const lang = $('.lang'), home = lang.getAttribute('href');
  function pick(i, { focus = false, scroll = true } = {}) {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
    lang.href = `${home}#${i}`; bar.scrollTo({ left: tabs[i].offsetLeft - (bar.clientWidth - tabs[i].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    if (focus) tabs[i].focus({ preventScroll: true });
    if (scroll) { const top = start(); if (scrollY > top) scrollTo({ top, behavior: 'instant' }); history.replaceState(null, '', tabs[i].hash); }
    tone();
  }
  /** The hash names a panel, or its number when the reader comes from the other language. */
  const wanted = () => { const h = decodeURIComponent(location.hash.slice(1)); return /^\d$/.test(h) && tabs[+h] ? +h : tabs.findIndex((t) => t.hash === `#${h}`); };
  bar.addEventListener('click', (e) => { const i = tabs.indexOf(e.target.closest('a')); if (i >= 0) { e.preventDefault(); pick(i); } });
  bar.addEventListener('keydown', (e) => { const i = tabs.indexOf(document.activeElement), to = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key]; if (i >= 0 && to !== undefined) { e.preventDefault(); pick(to, { focus: true }); } });
  for (const a of $$('[data-tab]')) a.addEventListener('click', (e) => { e.preventDefault(); const i = tabs.findIndex((t) => t.hash === a.hash); pick(i, { focus: true }); });
  addEventListener('hashchange', () => { const i = wanted(); if (i >= 0) pick(i); });
  const first = wanted(); pick(Math.max(0, first), { scroll: false });
  if (first >= 0) { history.replaceState(null, '', tabs[first].hash); requestAnimationFrame(() => scrollTo({ top: start(), behavior: 'instant' })); }
}
