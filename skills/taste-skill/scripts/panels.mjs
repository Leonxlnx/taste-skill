#!/usr/bin/env node
/*
  Open one picture into a working set of panels. Give the number or the
  shapes in reading order. Three to eight. No packages or browser service.
    node <skill>/scripts/panels.mjs
    node <skill>/scripts/panels.mjs wide,tall,square,short --seed 41
    node <skill>/scripts/panels.mjs 6 --even
  Open the printed index.html. Use your image, choose a layout, press a
  detail, frame it, then save an HTML and React starter. Keep icons.txt.
*/
import './lib/help.mjs';
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { editorHead } from './lib/editor-head.mjs';
import { arrangeTiles } from './lib/bento-grid.mjs';
import { bundle } from './lib/style-export.mjs';
import { heroicons } from './glyph.mjs';
import { locate } from '../assets/panels/locate.mjs';
import { casting } from '../assets/panels/casting.mjs';
import { page, edit, starter } from '../assets/panels/studio.mjs';

export function proof(word='4',seed=randomInt(2**32),even=false){
  if(typeof word!=='string'||word.length>64||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Use 3 to 8 parts and a 32-bit seed.');
  const kinds=/^[3-8]$/.test(word)?Array(+word).fill('auto'):word.split(',');
  const {rows}=arrangeTiles(kinds,seed,even);
  const read=file=>readFileSync(new URL('../assets/panels/'+file,import.meta.url),'utf8').replace(/\r\n?/g,'\n');
  const css=read('panels.css'),component=read('PanelGrid.tsx');
  const runtime=read('panel-run.mjs'),types=read('panel-run.d.mts');
  const names=['photo','arrow-path','play','pause','plus','minus','arrow-down-tray'];
  const {headers,notice,icon}=heroicons(names);
  const icons=Object.fromEntries(names.map(name=>[name,icon(name)]));
  const assets={css,component,runtime,types,icons,notice,headers};
  const source=[runtime.replace(/^export /gm,''),arrangeTiles,bundle,starter,casting,locate].map(x=>String(x).replace(/\r\n?/g,'\n')).join('\n');
  const args=JSON.stringify([{rows,seed,kinds},assets]).replaceAll('<','\\u003c');
  const script=source+'\n;('+edit.toString().replace(/\r\n?/g,'\n')+')(...'+args+');';
  if(/<\/script/i.test(script))throw Error('Check the local script source.');
  const head=editorHead(script,{image:'blob',worker:true});
  return {'index.html':page(head,script,assets),'panel-run.mjs':runtime,'panel-run.d.mts':types,'panels.css':css,'PanelGrid.tsx':component};
}
if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)){
  try{
    const {values,positionals}=parseArgs({allowPositionals:true,options:{seed:{type:'string'},even:{type:'boolean'}}});
    if(positionals.length>1||values.seed!=null&&!/^\d+$/.test(values.seed))throw Error('Give one shape list or count. Use digits for --seed.');
    const seed=values.seed==null?randomInt(2**32):Number(values.seed);
    const files=proof(positionals[0],seed,values.even);
    const folder=reserve('.taste-skill/panels');
    for(const [file,source] of Object.entries(files))writeNew(folder+'/'+file,source);
    console.log(folder+'/index.html · seed '+seed+' · Choose a picture and save the starter.');
  }catch(error){
    console.error('panels: '+error.message);
    process.exitCode=2;
  }
}
