// Seeded shuffles used by both the art director and the style selector.
import './help.mjs';
import { hash as digest } from 'node:crypto';

export const hash = (value) => digest('sha256', value, 'buffer').readUInt32BE();

export function ranked(items, seed, key) {
  return items.map((item) => ({ item, rank: hash(seed + '\n' + key(item)) }))
    .sort((a, b) => a.rank - b.rank).map(({ item }) => item);
}

// A sheet can have five slots but only two suitable moves. Use each
// once, then start a new round without repeating the previous move.
// The same set also holds unrelated choices. Leave those alone.
export function rotation(items,used,repeat=true){
  const fresh=items.filter(k=>!used?.has(k));
  if(fresh.length||!repeat)return fresh;
  if(items.length<2)return items;
  const last=[...used].findLast(k=>items.includes(k));
  const next=items.filter(k=>k!==last);
  for(const k of next)used.delete(k);
  return next;
}
