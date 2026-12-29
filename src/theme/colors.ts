export type ThemeName = 'chalkboard' | 'paper';

export interface ThemeColors {
  name: ThemeName;
  bg: string;
  panel: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  danger: string;
  ok: string;
  grid: string;
  vector: string;
  force: string;
  axis: string;
  card: string;
  border: string;
}

export const CHALK: ThemeColors = {
  name: 'chalkboard',
  bg: '#12241c',
  panel: '#1b3328',
  ink: '#f3efe2',
  muted: '#b7c7bb',
  accent: '#7ed6ba',
  accent2: '#e8c468',
  danger: '#f0a0a0',
  ok: '#9ee0b0',
  grid: '#2d4a3c',
  vector: '#7ed6ba',
  force: '#e8c468',
  axis: '#d7e4db',
  card: '#173026',
  border: '#2f5344',
};

export const PAPER: ThemeColors = {
  name: 'paper',
  bg: '#f6f1e6',
  panel: '#fffaf0',
  ink: '#1d241f',
  muted: '#5c675f',
  accent: '#1f6f5b',
  accent2: '#a36b12',
  danger: '#a33b3b',
  ok: '#1f6f3a',
  grid: '#e0d6c4',
  vector: '#1f6f5b',
  force: '#a36b12',
  axis: '#2a332c',
  card: '#fffdf8',
  border: '#d9cdb8',
};
