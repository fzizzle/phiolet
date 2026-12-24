// Shared by every generator: the seven themes, the project details and a function that writes files.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VARIANTS, DAY_VARIANTS, palette, dayPalette } from './palette.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const PROJECT = {
  name: 'Phiolet',
  version: '1.0.0',
  author: 'fzizzle',
  url: 'https://github.com/fzizzle/phiolet',
  description: 'A high-contrast theme in blues and purples: five dark background levels and two light themes.',
};

/** Every theme: the five dark levels, then the light ones. */
export const THEMES = [
  ...VARIANTS.map((v) => ({ ...v, appearance: 'dark', p: palette(v) })),
  ...DAY_VARIANTS.map((v) => ({ ...v, appearance: 'light', p: dayPalette(v) })),
];

/** One theme by id, for example `theme('phiolet-day')`. */
export const theme = (id) => THEMES.find((t) => t.id === id);

/** The themes used where an app takes only one dark and one light theme. */
export const DARK = theme('phiolet');
export const LIGHT = theme('phiolet-day');

/** Writes a file inside the repository. Objects are written as JSON, strings as they are. */
export function write(path, data) {
  const file = join(ROOT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n');
  console.log('wrote', path);
}
