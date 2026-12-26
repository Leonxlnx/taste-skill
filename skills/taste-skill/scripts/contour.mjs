#!/usr/bin/env node
/*
  Draw an editable word in a local font with moving outlines.
    node <skill>/scripts/contour.mjs
    node <skill>/scripts/contour.mjs bank

  Optional form: bank, press, wake, hinge, column, trail or twist.
  Open the printed index.html path locally. Try a short word or select a
  WOFF2 file you can use. Export SVG, transparent PNG or prebuilt outlines
  for contour.mjs. No packages, network or server.
*/
import './lib/help.mjs';
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { createHash, randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { styles } from '../assets/contours/contour.mjs';
import { page, edit } from '../assets/contours/studio.mjs';

export function proof(style) {
  if(!styles.includes(style))throw Error('Choose a form from '+styles.join(', ')+'.');
  const read=file=>readFileSync(new URL('../assets/contours/'+file,import.meta.url),'utf8').replace(/\r\n?/g,'\n');
  const module=read('contour.mjs');
  const script=module.replace(/^export /gm,'')+'\n('+edit.toString().replace(/\r\n?/g,'\n')+')('+JSON.stringify(style)+');';
  const hash=createHash('sha256').update(script).digest('base64');
  return {'index.html':page(hash,script),'contour.mjs':module,'contour.d.mts':read('contour.d.mts')};
}
if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)) {
  try {
    const args=process.argv.slice(2);
    if(args.length>1)throw Error('Choose one form or omit its name.');
    const form=args[0]??styles[randomInt(styles.length)];
    const files=proof(form);
    const folder=reserve('.taste-skill/contour');
    for(const [file,source] of Object.entries(files))writeNew(folder+'/'+file,source);
    console.log(folder+'/index.html · '+form+' · Use contour.mjs with the matching declaration.');
  } catch(error) {
    console.error('contour: '+error.message);
    process.exitCode=2;
  }
}
