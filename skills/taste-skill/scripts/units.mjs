#!/usr/bin/env node
/*
  Show the same items in different groups.
    node <skill>/scripts/units.mjs --layout block --mark loop --seed 41
    node <skill>/scripts/units.mjs --set items.json --layout seats --mark ticket --axis 0

  Without --set open a private editor with a sample film weekend.
  --set writes an offline starter with an HTML view and a React component.
  JSON: {"title":"Concerts","all":"Shows","axes":["Day"],"items":[{"id":"a","name":"Choir","by":["Sunday"]}]}
  Supply 1–240 items, up to three axes and at most eight groups per axis.
  Layouts: block, rows, seats, rings, spiral. Use rows for comparisons.
  Marks: ticket, page, loop, arc, stem, shuttle, splice, reel.
  Paper: night, ivory, pool, fig, print, leaf. Optional --selected id.
  The example and ZIP include every record. Use public labels only.
*/
import './lib/help.mjs';
import {randomInt} from 'node:crypto';
import {existsSync,lstatSync,readFileSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {reserve} from './lib/style-folders.mjs';
import {writeNew} from './lib/files.mjs';
import {editorHead} from './lib/editor-head.mjs';
import {bundle} from './lib/style-export.mjs';
import {papers,settings,dataOnly,sampleSet,escapeText,theme,picture,article,attach,standalone} from '../assets/units/starter.mjs';
import {edit,studio} from '../assets/units/studio.mjs';

function surface(){
  const names=['units.mjs','units.d.mts','units.css','UnitView.tsx','sheet.css'];
  const source=Object.fromEntries(names.map(k=>[k,readFileSync(new URL('../assets/units/'+k,import.meta.url),'utf8').replace(/\r\n?/g,'\n')]));
  const core=source['units.mjs'].replace(/^export /gm,'');
  const paper='const papers='+JSON.stringify(papers)+';';
  const main=[core,paper,escapeText,theme,picture,attach].join('\n').replace(/\r\n?/g,'\n');
  const run=main+'\nattach(document.querySelector("main"),...JSON.parse(document.getElementById("units-data").textContent));';
  if(/<\/script/i.test(run))throw Error('Check the local script source.');
  return {source,main,run,head:editorHead(run)};
}

function config(input){
  return settings({seed:randomInt(2**32),...input});
}

export function preview(input={}){
  const state=config(input),data=sampleSet(),{source,main,run,head}=surface();
  const args=JSON.stringify([source,state,data,run,head]).replaceAll('<','\\u003c');
  const program=[main,dataOnly,article,standalone,bundle,';('+edit.toString()+')(...'+args+');'].join('\n')
    .replace(/\r\n?/g,'\n').replaceAll('</script>','<\\/script>');
  if(/<\/script/i.test(program))throw Error('Check the local editor source.');
  return {'index.html':studio(source,state,data,editorHead(program),program,true)};
}

export function render(file,input={}){
  const stat=lstatSync(file);
  if(!stat.isFile()||stat.size>524288||!stat.size)throw Error('Use a local JSON file up to 512 KiB.');
  const raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file)));
  const data=dataOnly(raw),state=config(input);
  const {source,run,head}=surface();
  return standalone(source,run,head,data,state,false);
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)){
  try{
    const options=Object.fromEntries(['set','layout','mark','paper','axis','selected','seed'].map(k=>[k,{type:'string'}]));
    const {values}=parseArgs({options});
    const {set,...input}=values;
    for(const k of ['seed','axis'])if(input[k]!==undefined){
      if(!/^\d+$/.test(input[k]))throw Error('Use digits for --'+k+'.');
      input[k]=Number(input[k]);
    }
    const files=set===undefined?preview(input):render(set,input);
    const folder=reserve('.taste-skill/units');
    for(const [name,value] of Object.entries(files))writeNew(join(folder,name),value);
    console.log(folder+'/index.html'+(set?' · Keep units.css with UnitView.tsx.':' · Sample data. Save the starter for HTML and React.'));
  }catch(e){console.error('units: '+(e instanceof SyntaxError?'Check the JSON.':e.message));process.exitCode=2}
}
