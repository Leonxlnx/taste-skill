// Seeded shuffles used by both the art director and the style selector.
import './help.mjs';
import { createHash } from 'node:crypto';

export const hash = (value) => createHash('sha256').update(value).digest().readUInt32BE();

export function ranked(items, seed, key) {
  return items.map((item) => ({ item, rank: hash(seed + '\n' + key(item)) }))
    .sort((a, b) => a.rank - b.rank).map(({ item }) => item);
}
