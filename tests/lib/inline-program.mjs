import assert from 'node:assert/strict';
import { scriptBlocks } from '../../skills/taste-skill/scripts/lib/source-markup.mjs';

// The exported editors use a single bare program. JSON data lives in a separate
// script element with a type attribute and must never be treated as JavaScript.
export function inlineProgram(html) {
  const programs = [...scriptBlocks(html)].filter(([, attributes]) => !attributes.trim());
  assert.equal(programs.length, 1, 'expected exactly one inline program');
  const source = programs[0][2];
  assert(source.trim(), 'the program cannot be empty');
  // The HTML parser normalizes line endings before the browser checks the hash.
  return source.replace(/\r\n?/g,'\n');
}
