#!/usr/bin/env node
/*
  Test the brand's actual colors across two solid surfaces. Node 22+, offline.
    node <skill>/scripts/pigment.mjs PAPER INK [ACCENT] [--alt PAPER]
  Use six hex digits per color, no #. Omit accent for monochrome.
  Keeps the supplied fills, fits foregrounds. Review changes and text over images.
  --json prints both sets of roles without writing. Otherwise use the new
  .taste-skill/pigment/proof/pigment.css. Apply ts-pigment to the wrapper,
  ts-inverse to a section if needed, ts-link and ts-action to controls.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { reserve } from './lib/style-folders.mjs';
import { writeFile } from './lib/files.mjs';
import { pigment } from './lib/pigment.mjs';

try {
  const {values,positionals} = parseArgs({allowPositionals:true,options:{
    json:{type:'boolean'},alt:{type:'string'}
  }});
  const inputs = [...positionals,...(values.alt === undefined ? [] : [values.alt])];
  if (positionals.length<2 || positionals.length>3 || !inputs.every(s=>/^[\da-f]{6}$/i.test(s)))
    throw Error('Use PAPER INK [ACCENT] [--alt PAPER] in six hex digits.');
  const [paper,ink,accent] = positionals.map(v=>'#'+v.toLowerCase());
  const {base,alternate,css}=pigment({paper,ink,accent,alt:values.alt&&'#'+values.alt});
  if (values.json) console.log(JSON.stringify({base,alternate}));
  else {
    const file=reserve('.taste-skill/pigment/proof')+'/pigment.css';
    writeFile(file,css);
    console.log(file+' · '+base.ink+' on '+base.paper+(ink===base.ink?'':' (adjusted from '+ink+')')+
      ' · '+base.label+' on '+base.action+' for actions');
  }
} catch (err) {
  console.error('pigment: '+(err.code?.startsWith('ERR_PARSE_ARGS')?'Check --help.':err.message));
  process.exitCode=1;
}
