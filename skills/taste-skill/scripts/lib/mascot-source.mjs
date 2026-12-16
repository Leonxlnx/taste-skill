// Load a drawing created locally with the mascot editor. Validate its paths,
// joints and palette with checkArt before drawing it or building a player.
import './help.mjs';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function readDrawing(name) {
  try {
    if (!/\.json$/i.test(name) || name.includes('://') || /^[/\\]{2}/.test(name)) throw Error();
    const file = resolve(name);
    const stat = lstatSync(file);
    if (!stat.isFile() || !stat.size || stat.size > 98304) throw Error();
    const text = new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file));
    return JSON.parse(text);
  } catch {
    throw Error('Open a local drawing JSON file up to 96 KiB.');
  }
}
