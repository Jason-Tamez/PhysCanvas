export const EPS = 1e-12;
export const G0 = 9.80665;
export const PI = Math.PI;

export function degToRad(deg: number): number {
  return (deg * PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / PI;
}

export function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

export function hypot3(x: number, y: number, z = 0): number {
  return Math.hypot(x, y, z);
}

export function nearlyEqual(a: number, b: number, tol = 1e-9): boolean {
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

export function sign(x: number): number {
  if (x > EPS) return 1;
  if (x < -EPS) return -1;
  return 0;
}

export function wrapAngleRad(theta: number): number {
  let t = theta % (2 * PI);
  if (t < 0) t += 2 * PI;
  return t;
}

export function wrapAngleDeg(theta: number): number {
  let t = theta % 360;
  if (t < 0) t += 360;
  return t;
}

export function quadratic(a: number, b: number, c: number): number[] {
  if (Math.abs(a) < EPS) {
    if (Math.abs(b) < EPS) return [];
    return [-c / b];
  }
  const disc = b * b - 4 * a * c;
  if (disc < -1e-10) return [];
  if (Math.abs(disc) <= 1e-10) return [-b / (2 * a)];
  const s = Math.sqrt(disc);
  return [(-b - s) / (2 * a), (-b + s) / (2 * a)];
}

export function bisect(
  f: (x: number) => number,
  lo: number,
  hi: number,
  iterations = 80,
): number | null {
  let a = lo;
  let b = hi;
  let fa = f(a);
  let fb = f(b);
  if (!Number.isFinite(fa) || !Number.isFinite(fb)) return null;
  if (fa === 0) return a;
  if (fb === 0) return b;
  if (fa * fb > 0) return null;
  for (let i = 0; i < iterations; i++) {
    const m = 0.5 * (a + b);
    const fm = f(m);
    if (!Number.isFinite(fm)) return null;
    if (Math.abs(fm) < 1e-12 || Math.abs(b - a) < 1e-12) return m;
    if (fa * fm <= 0) {
      b = m;
      fb = fm;
    } else {
      a = m;
      fa = fm;
    }
  }
  return 0.5 * (a + b);
}

export function linspace(a: number, b: number, n: number): number[] {
  if (n <= 1) return [a];
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(a + ((b - a) * i) / (n - 1));
  return out;
}

export function dot(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
  return ax * bx + ay * by + az * bz;
}

export function cross(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
): [number, number, number] {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

export function mag(x: number, y: number, z = 0): number {
  return Math.hypot(x, y, z);
}

export function finiteOrThrow(values: number[], message: string): void {
  for (const v of values) {
    if (!Number.isFinite(v)) throw new Error(message);
  }
}
