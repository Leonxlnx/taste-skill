#!/usr/bin/env node
/*
  Build one responsive feature grid. Start with the actual views in reading order.
    node <skill>/scripts/bento.mjs wide,tall,square,short
    node <skill>/scripts/bento.mjs 4 --even
    node <skill>/scripts/bento.mjs --items cards.json --image desk.jpg --field wide.png
  Use 3 to 8 parts. Give a count, or describe each as wide, tall, square, short
  (a result or control) or auto. For 3, 4, 6 or 8 comparable items use --even.
  --items instead accepts a UTF-8 JSON array of 3 to 8 objects such as
  {"title":"See both cuts","text":"Drag the seam to compare.","image":1,"alt":"Two edits"}
  and {"title":"Time saved","value":"3","unit":"min"}. Only title is required.
  Add shape if useful. For an image set focus like [65,40] in percent (x, y).
  Point image at a numbered --image (from 1). Pass trusted local pictures in order.
  --field sets a continuous picture behind the media slots. Pictures use offline Chrome.
  --seed 0 to 4294967295 repeats the choice. --json prints the handoff.
  Output in a new .taste-skill/bento folder. Check index.html in both sizes.
  Use bento.html and bento.css. Keep any WebP files beside them. Fill open slots.
*/
import './lib/help.mjs';
import { lstatSync, readFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { arrangeTiles, renderTiles } from './lib/bento-grid.mjs';

function cards(file,count){
  if(!file||file.includes('://')||/^[/\\]{2}/.test(file))throw Error('Use a local JSON file.');
  const stat=lstatSync(file,{throwIfNoEntry:false});
  if(!stat?.isFile()||stat.size>32768)throw Error('Use a JSON file up to 32 KiB.');
  let items;
  try{items=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))}catch{throw Error('Check the JSON.')}
  const valid=(s,limit)=>typeof s==='string'&&s.length<=limit&&!/[\x00-\x1f]/.test(s);
  const fields=['title','text','value','shape','image','alt','unit','focus'];
  if(!Array.isArray(items)||items.length<3||items.length>8)throw Error('Use an array of 3 to 8 items.');
  const seen=new Set();
  for(const [i,row] of items.entries()){
    if(!row||Object.keys(row).some(k=>!fields.includes(k))||!valid(row.title,140)||!row.title.trim()||
      row.text!==undefined&&!valid(row.text,500)||row.shape!==undefined&&!valid(row.shape,8)||
      row.value!==undefined&&(!valid(row.value,60)||!row.value.trim())||
      row.unit!==undefined&&(!row.value||!valid(row.unit,48)||!row.unit.trim())||
      row.focus!==undefined&&(!row.image||!Array.isArray(row.focus)||row.focus.length!==2||
        !row.focus.every(v=>Number.isFinite(v)&&v>=0&&v<=100))||
      (row.image===undefined?row.alt!==undefined:
        !Number.isInteger(row.image)||row.image<1||row.image>count||!valid(row.alt,420)||row.value!==undefined))
      throw Error('Check item '+(i+1)+'. See --help.');
    if(row.image)seen.add(row.image);
  }
  if(seen.size!==count)throw Error('Use every --image in the grid.');
  return items;
}

async function start(){
  const {values:v,positionals}=parseArgs({allowPositionals:true,options:{
    items:{type:'string'},image:{type:'string',multiple:true},field:{type:'string'},
    seed:{type:'string'},even:{type:'boolean'},json:{type:'boolean'}
  }});
  const files=v.image||[];
  if(v.seed!==undefined&&(!/^\d+$/.test(v.seed)||+v.seed>4294967295))throw Error('Check --seed.');
  const seed=v.seed===undefined?randomInt(2**32):+v.seed;
  if(positionals.length!==Number(v.items===undefined)||files.length>8||files.length&&v.items===undefined)
    throw Error('Give the shapes or --items. See --help.');
  const entries=v.items===undefined?[]:cards(v.items,files.length);
  const raw=positionals[0];
  const kinds=entries.length?entries.map(x=>x.shape??(x.value?'short':'auto')):
    /^[3-8]$/.test(raw)?Array(Number(raw)).fill('auto'):raw.split(',');
  let plan=arrangeTiles(kinds,seed,v.even);
  const assets={};
  if(v.field!==undefined||files.length){
    const {picture,pictureLab}=await import('./lib/style-picture.mjs');
    const all=v.field===undefined?files:[...files,v.field];
    all.forEach(picture);
    await pictureLab(async(tab,read)=>{
      for(const [i,name] of all.entries()){
        const {src,original:[w,h]}=await read(name);
        if(!src.startsWith('data:image/webp;base64,'))throw Error('This browser needs WebP support.');
        assets['bento-'+(i===files.length?'field':i+1)+'.webp']=Buffer.from(src.split(',')[1],'base64');
        entries.forEach((card,j)=>{
          if(card.image!==i+1)return;
          if(!v.even)card.depth=Math.round(Math.max(45,Math.min(125,h*100/w)));
          if(kinds[j]==='auto')kinds[j]=w/h>1.3?'wide':h/w>1.2?'tall':'square';
        });
      }
    });
    plan=arrangeTiles(kinds,seed,v.even);
  }
  const {html,css}=renderTiles(plan,entries,false,!!v.field,seed.toString(36));
  const folder=reserve(join('.taste-skill','bento')).replaceAll('\\','/');
  let i=0;
  const proof=entries.length?html:html.replaceAll('<!-- Name the point -->',()=>String.fromCharCode(65+i++))
    .replace(/<!-- (.*?) -->/g,'<span style="padding:var(--inside)">$1</span>');
  const preview='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bento</title>'+
    '<link rel="stylesheet" href="bento.css"><style>body{margin:4%;color:#191919;background:white;font:1rem/1.5 system-ui}.ts-tile-art span{color:#191919;background:#fff;margin:1rem;justify-self:start}</style>'+proof;
  for(const [file,data] of Object.entries({'bento.html':html,'bento.css':css,'index.html':preview,...assets}))
    writeNew(join(folder,file),data);
  console.log(v.json?JSON.stringify({seed,folder,...plan}):'Seed '+seed+'. Open '+folder+'/index.html.');
}

try{await start()}catch(e){
  console.error('bento: '+(e.code?'Check the inputs and destination. See --help.':e.message));
  process.exitCode=1;
}
