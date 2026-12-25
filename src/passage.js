import { cloudArt } from './figures.js';
import { isCalm, isNarrow } from './screen.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { const c = clamp(t); return c * c * (3 - 2 * c); };
/** A follower that starts and stops softly: it is never more than a blink behind the hand on the wheel. */
export function follower(stiff = 12) {
  let v = 0; const f = { at: 0, get speed() { return v; }, jump(x) { f.at = x; v = 0; }, step(goal, dt) { for (let left = dt; left > 0; left -= 0.008) { const d = Math.min(left, 0.008); v += ((goal - f.at) * stiff * stiff - 2 * stiff * v) * d; f.at += v * d; } if (Math.abs(goal - f.at) < 1e-5 && Math.abs(v) < 1e-4) f.jump(goal); return f.at; } };
  return f;
}

// The clouds between page one and page two: [across, up, size, when], seen from the middle of the screen.
const BANK = [[-0.62, 0.3, 0.75, 0], [0.66, -0.12, 0.8, 0.03], [0.2, 0.42, 0.6, 0.07], [-0.4, -0.36, 0.7, 0.1], [0.5, 0.34, 0.75, 0.14], [-0.72, -0.02, 0.7, 0.17], [0.1, -0.44, 0.75, 0.2], [0.75, 0.12, 0.7, 0.24], [-0.28, 0.4, 0.8, 0.27], [0.42, -0.38, 0.75, 0.31], [-0.6, 0.16, 0.75, 0.35], [-0.12, -0.46, 0.7, 0.39], [0.62, 0.26, 0.7, 0.43]];

/**
 * The way from the opening to the flight: the camera flies into a bank of clouds and comes out over the ridge.
 * p runs 0..1 with the scroll; at 0.5 there is only cloud, and that is where one scene takes over from the other.
 */
export function startPassage(hero) {
  const calm = isCalm(), bank = hero.querySelector('.bank'), mist = bank.querySelector('i'), stage = hero.querySelector('.flight'), words = hero.querySelector('.hero-first'), way = follower(13), state = { p: 0 };
  const clouds = BANK.map(([x, y, s, t], i) => { const el = cloudArt('#f1f5ec', '#d0a148'); if (i % 2) el.dataset.flip = 1; bank.append(el); return { el, x, y, s, t }; });
  let goal = 0, frame = 0, before = 0;
  function show() {
    const p = state.p, w = bank.clientWidth, h = bank.clientHeight, wide = Math.max(w, h * 0.9), on = p > 0 && p < 1;
    bank.style.visibility = on ? 'visible' : 'hidden'; mist.style.opacity = ease((0.24 - Math.abs(p - 0.5)) / 0.18);
    // Every cloud comes from far away and passes the camera; the ones off the middle leave past the edges.
    if (on) for (const c of clouds) { const q = (p - 0.02 - c.t) / 0.52, far = 3.4 - 3.1 * q, seen = calm ? 0 : ease(q * 4) * ease((1 - q) * 5); c.el.style.opacity = seen; if (seen) { const k = c.s / far; c.el.style.transform = `translate(${w / 2 + (c.x / far) * wide * 0.8}px, ${h / 2 - (c.y / far) * h * 0.95}px) translate(-50%, -50%) scale(${(k * wide) / 1100 * (c.el.dataset.flip ? -1 : 1)}, ${(k * wide) / 1100})`; } }
    const there = p >= 0.5 && hero.classList.contains('live'); stage.style.opacity = there ? 1 : 0; stage.style.visibility = there ? 'visible' : 'hidden';
  }
  function read() { const y = -hero.getBoundingClientRect().top / Math.max(1, bank.clientHeight); goal = calm ? +(y > 0.9) : clamp((y - 0.25) / 1.2); words.style.opacity = 1 - (isNarrow() ? ease((y - 0.05) / 0.18) : ease((y - 0.12) / 0.33)); words.style.visibility = y > 0.5 ? 'hidden' : ''; }
  // Until the flight is ready the reader waits inside the cloud.
  function loop(t) { frame = 0; const dt = Math.min(0.05, (t - before) / 1000 || 0.016), to = hero.classList.contains('live') ? goal : Math.min(goal, 0.5); before = t; state.p = calm ? to : clamp(way.step(to, dt)); show(); if (way.at !== to && !calm) frame = requestAnimationFrame(loop); }
  const wake = () => { read(); if (!frame) { before = performance.now(); frame = requestAnimationFrame(loop); } };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); hero.addEventListener('live', wake);
  read(); state.p = Math.min(goal, 0.5); way.jump(state.p); show(); hero.passage = state; wake(); return state;
}
