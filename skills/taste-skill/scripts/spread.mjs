#!/usr/bin/env node
/*
  Compose three to eight photographs. Keep the chosen detail in view.
    node <skill>/scripts/spread.mjs
    node <skill>/scripts/spread.mjs --mode strip --active 1 --gap 10 --seed 35
    node <skill>/scripts/spread.mjs --set works.json --mode spread

  Without --set, open the printed file to pick photos and mark areas.
  With --set, get the website and React starter directly. Put works.json
  beside the trusted originals. The ZIP retains the originals and metadata.
    {"title":"Low tide","works":[
      {"name":"Mooring","src":"boat.jpg","alt":"Fishing boats tied to a pier","keep":[0.6,0.3,0.7,0.45]},
      {"name":"Shore","src":"sand.webp","alt":"Tracks in wet sand"},
      {"name":"Beacon","src":"lamp.png","alt":"A red light at sea","keep":[0.38,0.22,0.38,0.22]}
    ]}
  keep is optional. Give [left, top, right, bottom] from 0 to 1.
  Use the same point twice for a focal point. Full original if it won't fit.
  JPEG, PNG or WebP up to 8 MB and 24 MP each, 40 MB in total.
  --mode spread (Mosaic), strip (Focus) or single (Full photo). --active starts at zero.
  --gap 0 to 64. --seed 0 to 4294967295. No dependencies or network.
*/
import './lib/help.mjs';
import { existsSync,readFileSync,realpathSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { editorHead } from './lib/editor-head.mjs';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { bundle } from './lib/style-export.mjs';
import { imageSize } from './image-size.mjs';
import { pictureKind,readWorks } from './exhibit.mjs';
import { printCrop } from '../assets/continuity/spread.mjs';
import { spreadFiles } from '../assets/continuity/spread-files.mjs';
import { spreadPage,spreadEdit } from '../assets/continuity/spread-studio.mjs';

function sources(){
  const files=['reframe.mjs','reframe.d.mts','spread.mjs','spread.d.mts','spread.css','SpreadView.tsx'];
  return Object.fromEntries(files.map(k=>[k,readFileSync(new URL('../assets/continuity/'+k,import.meta.url),'utf8').replace(/\r\n?/g,'\n')]));
}

function settings({mode='spread',active=0,gap=8,seed=randomInt(2**32)}={}){
  if(!['spread','strip','single'].includes(mode))throw Error('Choose spread, strip or single.');
  for(const [key,n,limit] of [['seed',seed,4294967295],['gap',gap,64],['active',active,7]])
    if(!Number.isInteger(n)||n<0||n>limit)throw Error('Use 0 to '+limit+' for --'+key+'.');
  return {mode,active,gap,seed};
}

export function preview(options){
  const config=settings(options),assets=sources();
  const inputs=JSON.stringify([assets,config]).replaceAll('<','\\u003c');
  const program=[assets['reframe.mjs'].replace(/^export /gm,''),
    assets['spread.mjs'].replace(/^import \{ reframe \}.*\n/,'').replace(/^export /gm,''),
    imageSize,pictureKind,bundle,spreadFiles,
    ';('+spreadEdit.toString()+')(...'+inputs+');'
  ].join('\n').replace(/\r\n?/g,'\n').replaceAll('</script>','<\\/script>');
  if(/<\/script/i.test(program))throw Error('Unexpected script text.');
  const head=editorHead(program,{image:'blob'})+'\n<style>'+assets['spread.css']+'</style>';
  return {'index.html':spreadPage(head,program)};
}

export function album(file,options) {
  const config=settings(options);
  const {title,works,pictures}=readWorks(file,{album:true});
  if(config.active>=works.length)throw Error('The active index must be smaller than the number of photographs.');
  for(const work of works)printCrop(1,1,work.keep);
  return {...spreadFiles(sources(),{title,works},config),...pictures};
}
if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)){
  try{
    const flags=['mode','gap','seed','active','set'];
    const {values}=parseArgs({options:Object.fromEntries(flags.map(k=>[k,{type:'string'}]))});
    for(const key of ['gap','seed','active'])if(values[key]!=null){
      if(!/^\d+$/.test(values[key]))throw Error('Use digits for --'+key+'.');
      values[key]=Number(values[key]);
    }
    const files=values.set===undefined?preview(values):album(values.set,values);
    const folder=reserve('.taste-skill/spread');
    for(const [file,data] of Object.entries(files))writeNew(join(folder,file),data);
    console.log(folder+'/index.html'+(values.set?' · Check the credits and metadata.':' · Choose photos and save the starter for HTML and React.'));
  }catch(e){console.error('spread: '+e.message);process.exitCode=2}
}
