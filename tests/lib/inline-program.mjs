import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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

// Inspect the whole policy as a set. Some editors carry templates for
// other pages inside their program, so only read the current head.
export function checkEditorPolicy(html,resources,label='editor'){
  const end=html.indexOf('</head>');
  assert(end>0,label);
  const policies=[...html.slice(0,end).matchAll(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/g)];
  assert.equal(policies.length,1,label);
  for(const block of scriptBlocks(html)){
    assert(policies[0].index<block.index,label);
    if(!block[1].trim())continue;
    assert.equal(block[1],' type="application/json" id="project"',label);
    JSON.parse(block[2]);
  }
  const hash=createHash('sha256').update(inlineProgram(html)).digest('base64');
  assert.deepEqual(policies[0][1].split(';').map(d=>d.trim()).sort(),[
    "default-src 'none'", "script-src 'sha256-"+hash+"'", "style-src 'unsafe-inline'",
    "form-action 'none'", "base-uri 'none'", ...resources
  ].sort(),label);
}
