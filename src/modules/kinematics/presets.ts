import type { KinParams } from './schema';
import { KIN_DEFAULTS } from './schema';

export const KIN_PRESETS: { id: string; title: string; prompt: string; params: KinParams }[] = [
  {
    id: 'tram-stop',
    title: 'Tram stop timing',
    prompt: 'A tram brakes at −1.4 m/s² from 11 m/s. Where is it after 3.0 s, and how fast is it moving?',
    params: { ...KIN_DEFAULTS, mode: 'track1d', x0: 0, v0: 11, a: -1.4, t: 3, targetUnknown: 'x' },
  },
  {
    id: 'orchard-launcher',
    title: 'Orchard fruit launcher',
    prompt: 'A launcher 1.6 m above the grass fires a practice fruit at 18 m/s and 38°. Find range, apex, and flight time with g = 9.8.',
    params: { ...KIN_DEFAULTS, mode: 'projectile' },
  },
  {
    id: 'pottery-wheel',
    title: 'Pottery wheel rim',
    prompt: 'A mark on a 12 cm radius wheel moves at 0.80 m/s. Find centripetal acceleration and period.',
    params: { ...KIN_DEFAULTS, mode: 'circular', radius: 0.12, speed: 0.8, targetUnknown: 'a' },
  },
  {
    id: 'ferry-crossing',
    title: 'Ferry across a canal',
    prompt: 'A ferry makes 3.2 m/s in still water. The canal current is 1.1 m/s. What upstream heading keeps the ferry on a straight cross-canal track?',
    params: { ...KIN_DEFAULTS, mode: 'relative', targetUnknown: 'heading' },
  },
];
