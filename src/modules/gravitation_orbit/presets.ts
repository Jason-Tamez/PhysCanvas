import type { OrbitParams } from './schema';
import { BODY_MASS, ORBIT_DEFAULTS } from './schema';

export const ORBIT_PRESETS: { id: string; title: string; prompt: string; params: OrbitParams }[] = [
  {
    id: 'leo-crate',
    title: 'Low-Earth supply crate',
    prompt: 'A 420 kg supply crate circles Earth 400 km above the surface. Find circular speed, period, and local g.',
    params: { ...ORBIT_DEFAULTS, mode: 'circular', body: 'Earth', M: BODY_MASS.Earth, r: 6.771e6 },
  },
  {
    id: 'moon-pair',
    title: 'Earth–Moon force pair',
    prompt: 'Treat Earth and a 7.35e22 kg Moon as point masses 3.84e8 m apart. Find the gravitational force on the Moon.',
    params: { ...ORBIT_DEFAULTS, mode: 'twobody', body: 'Earth', m: 7.35e22, r: 3.84e8, targetUnknown: 'F' },
  },
  {
    id: 'mars-escape',
    title: 'Mars escape from low orbit',
    prompt: 'A probe is 200 km above Mars. Compute escape speed from that radius.',
    params: { ...ORBIT_DEFAULTS, mode: 'circular', body: 'Mars', M: BODY_MASS.Mars, r: 3.5895e6, m: 800, targetUnknown: 'vesc' },
  },
  {
    id: 'ellipse-relay',
    title: 'Elliptical relay orbit',
    prompt: 'A relay satellite has a = 1.2e7 m and e = 0.20 about Earth. Find the Kepler period and periapsis speed.',
    params: { ...ORBIT_DEFAULTS, mode: 'elliptical', a: 1.2e7, e: 0.2, r: 1.2e7 },
  },
];
