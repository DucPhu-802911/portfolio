import { startDevices } from './device.js';
import { bamboo, bronze, roundTrip } from './motifs.js';
import { laptop, phone } from './models.js';
import { isNarrow } from './screen.js';
const shots = import.meta.glob('./shots/*.webp', { eager: true, import: 'default', query: '?url' }), shot = (n) => shots[`./shots/${n}${isNarrow() ? '-s' : ''}.webp`], ease = (a, b, t) => a + (b - a) * t;

const sets = {
  nv: () => [
    { make: laptop, pictures: ['nvd1', 'nvd4', 'nvd2'].map(shot), pose: (p, m) => m ? { x: -0.25, y: 0.1, rx: 0.16, ry: ease(-0.3, 0.25, p), size: 3.3 } : { x: 1.75, y: 0.15, rx: 0.14, ry: ease(-0.36, -0.12, p), size: 4.45 } },
    { make: phone, pictures: ['nvm1', 'nvm4', 'nvm2'].map(shot), pose: (p, m) => m ? { x: 1.0, y: -0.3, z: 2.3, rx: 0.05, ry: ease(-0.5, -0.15, p), size: 1.85 } : { x: ease(3.0, 2.85, p), y: ease(-0.7, -0.52, p), z: 2.9, rx: 0.05, ry: ease(-0.6, -0.2, p), size: 2.25 } }
  ],
  vn: () => [{ make: laptop, pictures: ['vn1', 'vn2', 'vn4'].map(shot), pose: (p, m) => m ? { x: 0, y: 0.05, rx: 0.14, ry: ease(0.35, -0.15, p), size: 4 } : { x: ease(-2.05, -2.1, p), y: 0.1, rx: ease(0.2, 0.08, p), ry: ease(0.46, 0.14, p), size: ease(4.5, 4.4, p) } }],
  aml: () => [{ make: laptop, pictures: ['aml1', 'aml2', 'aml3'].map(shot), pose: (p, m) => m ? { x: 0, y: 0.05, rx: 0.14, ry: ease(-0.35, 0.15, p), size: 4 } : { x: 2.05, y: ease(0.05, 0.12, p), rx: ease(0.32, 0.08, p), ry: ease(-0.46, -0.12, p), rz: ease(0.05, 0, p), size: ease(4.5, 4.4, p) } }]
};
const motifs = { nv: bamboo, vn: bronze, aml: roundTrip };
/** A project on the home page: the motif first, then the devices, turning their pages with the text. */
export const show = (section) => startDevices(section.querySelector('canvas'), section, [...section.querySelectorAll('.beat')], sets[section.dataset.devices](), motifs[section.dataset.devices]);
/** The head of a story: the motif alone. */
export const motif = (section) => startDevices(section.querySelector('canvas'), section, [], [], motifs[section.dataset.motif], { still: true });
