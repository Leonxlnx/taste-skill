#!/usr/bin/env node
/*
  Try a printable surface with your own lettering or picture.
    node <skill>/scripts/paper.mjs
    node <skill>/scripts/paper.mjs wave

  Optional starting form: arc, sleeve, pleat, wave, turn, spiral or loop.
  Open the new index.html. Drag to turn it. Save a transparent PNG or use
  the two print textures and paper.mjs in a project. No server, network
  or additional packages. The editor runs in the browser.
*/
import './lib/help.mjs';
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { createHash, randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { forms } from '../assets/prints/paper.mjs';
import { studio, page } from '../assets/prints/studio.mjs';

export function proof(form) {
  if(!forms.includes(form))throw Error('Choose a form from '+forms.join(', ')+'.');
  const read=file=>readFileSync(new URL('../assets/prints/'+file,import.meta.url),'utf8').replace(/\r\n?/g,'\n');
  const module=read('paper.mjs');
  const script=module.replace(/^export /gm,'')+'\n('+studio.toString().replace(/\r\n?/g,'\n')+')('+JSON.stringify(form)+');';
  const hash=createHash('sha256').update(script).digest('base64');
  return {'index.html':page(hash,script),'paper.mjs':module,'paper.d.mts':read('paper.d.mts')};
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)) {
  try {
    const args=process.argv.slice(2);
    if(args.length>1)throw Error('Choose one form or omit its name.');
    const form=args[0]??forms[randomInt(forms.length)];
    const files=proof(form);
    const folder=reserve('.taste-skill/paper');
    for(const [file,source] of Object.entries(files))writeNew(folder+'/'+file,source);
    console.log(folder+'/index.html · '+form+' · Use paper.mjs with the matching declaration.');
  } catch(error) {
    console.error('paper: '+error.message);
    process.exitCode=2;
  }
}
