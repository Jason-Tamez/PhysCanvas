export type ModuleId =
  | 'units_dim'
  | 'vectors'
  | 'kinematics'
  | 'incline_fbd'
  | 'pulley_system'
  | 'work_energy'
  | 'momentum_collision'
  | 'torque_rotation'
  | 'equilibrium_beam'
  | 'gravitation_orbit'
  | 'fluids'
  | 'oscillations'
  | 'waves'
  | 'sound';

export interface ModuleMeta {
  id: ModuleId;
  title: string;
  blurb: string;
  phase: 1 | 2 | 3 | 4 | 5;
}

export const MODULES: ModuleMeta[] = [
  { id: 'units_dim', title: 'Units & Dimensions', blurb: 'Conversion fences, dimensional checks, Fermi estimates.', phase: 3 },
  { id: 'vectors', title: 'Vectors', blurb: '2D/3D components, resultants, dots, and crosses.', phase: 1 },
  { id: 'kinematics', title: 'Kinematics', blurb: '1D tracks, projectiles, circles, relative velocity.', phase: 3 },
  { id: 'incline_fbd', title: 'Forces & Inclines', blurb: 'FBDs, friction, banks, elevators, and drag.', phase: 1 },
  { id: 'pulley_system', title: 'Pulleys', blurb: 'Atwood, tables, ramps, wedges, and IMA lifts.', phase: 1 },
  { id: 'work_energy', title: 'Work & Energy', blurb: 'Tracks, springs, rough patches, and energy bars.', phase: 3 },
  { id: 'momentum_collision', title: 'Momentum', blurb: '1D/2D collisions, impulse, and center of mass.', phase: 2 },
  { id: 'torque_rotation', title: 'Torque & Rotation', blurb: 'Levers, inertia, rolling, and the right-hand rule.', phase: 2 },
  { id: 'equilibrium_beam', title: 'Equilibrium', blurb: 'Beams, ladders, shear/moment, and elasticity.', phase: 2 },
  { id: 'gravitation_orbit', title: 'Gravitation', blurb: 'Two-body forces and orbit simulators.', phase: 4 },
  { id: 'fluids', title: 'Fluids', blurb: 'Buoyancy, manometers, Bernoulli, hydraulics.', phase: 4 },
  { id: 'oscillations', title: 'Oscillations', blurb: 'Springs, pendulums, damping, and phase curves.', phase: 5 },
  { id: 'waves', title: 'Waves', blurb: 'Traveling waves, harmonics, interference, beats.', phase: 5 },
  { id: 'sound', title: 'Sound', blurb: 'Pipes, decibels, Doppler, and Mach cones.', phase: 5 },
];
