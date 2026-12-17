// Seeded shuffles used by both the art director and the style selector.
import './help.mjs';
import { hash as digest } from 'node:crypto';

export const hash = (value) => digest('sha256', value, 'buffer').readUInt32BE();

export function ranked(items, seed, key) {
  return items.map((item) => ({ item, rank: hash(seed + '\n' + key(item)) }))
    .sort((a, b) => a.rank - b.rank).map(({ item }) => item);
}
