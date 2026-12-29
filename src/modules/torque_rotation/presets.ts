import type { TorqueParams } from './schema';
import { TORQUE_DEFAULTS } from './schema';

export const TORQUE_PRESETS: { id: string; title: string; prompt: string; params: TorqueParams }[] = [
  {
    id: 'seesaw-crate',
    title: 'Seesaw crate balance',
    prompt: 'A 1.2 m plank pivots at its left end. A 12 N downward load sits 0.40 m from the pivot and an 8 N load sits 0.90 m out at 70°. Find the net torque.',
    params: {
      ...TORQUE_DEFAULTS,
      forces: [
        { label: 'F1', F: 12, r: 0.4, thetaDeg: 90 },
        { label: 'F2', F: 8, r: 0.9, thetaDeg: 70 },
        { label: 'F3', F: 0, r: 0.1, thetaDeg: 90 },
        { label: 'F4', F: 0, r: 0.1, thetaDeg: 90 },
      ],
    },
  },
  {
    id: 'flywheel-disk',
    title: 'Shop flywheel disk',
    prompt: 'A 4.0 kg disk of radius 0.22 m spins up under a 3.5 N·m net torque. Find I and α. Use the disk shape with no offset.',
    params: { ...TORQUE_DEFAULTS, mode: 'inertia', mass: 4, radius: 0.22, shape: 'disk', targetUnknown: 'alpha', forces: [{ label: 'F1', F: 15.909, r: 0.22, thetaDeg: 90 }, ...TORQUE_DEFAULTS.forces.slice(1)] },
  },
  {
    id: 'rolling-race',
    title: 'Hoop versus sphere race',
    prompt: 'A hoop and a solid sphere are released on the same 18° ramp. Compare rolling accelerations using a = g sinθ / (1+k).',
    params: { ...TORQUE_DEFAULTS, mode: 'rolling', shape: 'hoop', thetaIncline: 18, targetUnknown: 'a_roll' },
  },
  {
    id: 'wrench-rhr',
    title: 'Wrench right-hand rule',
    prompt: 'A 40 N pull acts at 0.25 m on a wrench, 90° to the handle. Find τ and the sense from the right-hand rule.',
    params: {
      ...TORQUE_DEFAULTS,
      forces: [
        { label: 'F1', F: 40, r: 0.25, thetaDeg: 90 },
        { label: 'F2', F: 0, r: 0.1, thetaDeg: 90 },
        { label: 'F3', F: 0, r: 0.1, thetaDeg: 90 },
        { label: 'F4', F: 0, r: 0.1, thetaDeg: 90 },
      ],
    },
  },
];
