import { formatSigFigs } from './units';

const SUP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  n: 'ⁿ',
};

const SUB: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  a: 'ₐ',
  e: 'ₑ',
  i: 'ᵢ',
  k: 'ₖ',
  n: 'ₙ',
  s: 'ₛ',
  x: 'ₓ',
};

export function toSuperscript(text: string): string {
  return text
    .split('')
    .map((ch) => SUP[ch] ?? ch)
    .join('');
}

export function toSubscript(text: string): string {
  return text
    .split('')
    .map((ch) => SUB[ch] ?? ch)
    .join('');
}

export function sci(value: number, sig = 3): string {
  return formatSigFigs(value, sig);
}

export function withUnit(value: number, unit: string, sig = 3): string {
  return `${formatSigFigs(value, sig)} ${unit}`.trim();
}
