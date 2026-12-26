#!/usr/bin/env node
/*
  Animate a change between real text passages.
    node <skill>/scripts/typeset.mjs
    node <skill>/scripts/typeset.mjs --mode orbit --face newsreader --stock red --seed 41
    node <skill>/scripts/typeset.mjs --set passages.json --mode proof --ms 900

  Open the offline studio and save its HTML and React starter as a ZIP.
  With --set, write the starter directly. A local UTF-8 JSON file contains
  {"from":"The full text here.","to":"The short version."}
  Up to 320 characters each. Use ordinary words, not markup.
  Modes: proof, orbit, press, swell, reel. The first carries shared words.
  Faces: familjen, newsreader, anton. Stock: ink, red, blue, paper, day.
  --ms 400 to 8000. --seed 0 to 4294967295. No dependencies or network.
*/
import './lib/help.mjs';
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { editorHead } from './lib/editor-head.mjs';
import { bundle } from './lib/style-export.mjs';
import { heroicons } from './glyph.mjs';
import { movements } from '../assets/typeset/typeset.mjs';
import { copy, printStage, readingSize, starter } from '../assets/typeset/starter.mjs';
import { studio, edit } from '../assets/typeset/studio.mjs';

const faces={
  familjen:['fonts/familjen-grotesk','Familjen Grotesk','400 700'],
  newsreader:['lettering/newsreader','Newsreader','200 800'],
  anton:['lettering/anton','Anton','400']
};

export function settings(input={}){
  const seed=input.seed??randomInt(2**32);
  if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Use an unsigned 32-bit seed.');
  const mode=input.mode??movements[seed%movements.length];
  const face=input.face??'familjen',stock=input.stock??'ink';
  const ms=input.ms??(mode==='proof'?1000:2400);
  if(!movements.includes(mode))throw Error('Choose proof, orbit, press, swell or reel.');
  if(!Object.keys(faces).includes(face))throw Error('Choose familjen, newsreader or anton.');
  if(!['ink','red','blue','paper','day'].includes(stock))throw Error('Choose ink, red, blue, paper or day.');
  if(!Number.isInteger(ms)||ms<400||ms>8000)throw Error('Use 400 to 8000 ms.');
  return {mode,seed,ms,face,stock};
}

function surface(){
  const local=(path)=>readFileSync(new URL('../assets/'+path,import.meta.url));
  const text=(path)=>local(path).toString('utf8').replace(/\r\n?/g,'\n');
  const names=['typeset.mjs','typeset.d.mts','typeset.css','TypesetView.tsx','specimen.css'];
  const assets=Object.fromEntries(names.map(name=>[name,text('typeset/'+name)]));
  const fonts=Object.fromEntries(Object.entries(faces).map(([id,[path,name,range]])=>{
    const base=local(path+'/latin.woff2').toString('base64');
    const notice=text(path+'/OFL.txt');
    const css='@font-face{font-family:"'+name+'";src:url(data:font/woff2;base64,'+base+
      ') format("woff2");font-weight:'+range+';font-display:swap}';
    return [id,{css,notice}];
  }));
  const main=assets['typeset.mjs'].replace(/^export /gm,'');
  const script=main+'\n;('+printStage.toString().replace(/\r\n?/g,'\n')+')();';
  if(/<\/script/i.test(script))throw Error('Check the local script source.');
  return {assets,fonts,main,script,head:editorHead(script,{font:true})};
}

export function preview(input={}){
  const config=settings(input),{assets,fonts,main,script,head}=surface();
  const map={play:'play',pause:'pause',start:'backward',end:'forward',
    get:'arrow-down-tray',swap:'arrows-right-left',restore:'arrow-uturn-left',
    screen:'computer-desktop',phone:'device-phone-mobile',variant:'arrow-path'};
  const {headers,icon}=heroicons(Object.values(map));
  const icons=Object.fromEntries(Object.entries(map).map(([name,value])=>[name,icon(value)]));
  const args=JSON.stringify([assets,config,copy,fonts,script,head]).replaceAll('<','\\u003c');
  const program=[main,bundle,readingSize,starter,';('+edit.toString()+')(...'+args+');'].join('\n')
    .replace(/\r\n?/g,'\n').replaceAll('</script>','<\\/script>');
  if(/<\/script/i.test(program))throw Error('Check the local script source.');
  return {'index.html':studio(editorHead(program,{font:true})+'\n'+headers,program,assets,icons,fonts)};
}

function passage(value){
  if(typeof value!=='string'||!value.trim()||value.length>320||/[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value))
    throw Error('Provide from and to as short texts, up to 320 characters each.');
  return value.trim().replace(/\r\n?/g,'\n');
}

export function render(file,options={}){
  const stat=lstatSync(file);
  if(!stat.isFile()||stat.size<1||stat.size>8192)throw Error('Choose a local file up to 8192 bytes.');
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file)));
  const words={from:passage(data?.from),to:passage(data?.to)};
  const config=settings({...data,...options});
  const {assets,fonts,script,head}=surface();
  return starter(assets,config,words,fonts,script,head);
}

if (import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)){
  try{
    const {values}=parseArgs({options:Object.fromEntries(['set','mode','seed','ms','face','stock'].map(name=>[name,{type:'string'}]))});
    const options={...values};
    for(const k of ['seed','ms'])if(values[k]!==undefined){
      if(!/^\d+$/.test(values[k]))throw Error('Use digits for --'+k+'.');
      options[k]=Number(values[k]);
    }
    const files=values.set===undefined?preview(options):render(values.set,options);
    const folder=reserve('.taste-skill/typeset');
    for(const [name,source] of Object.entries(files))writeNew(join(folder,name),source);
    console.log(folder+'/index.html'+(values.set?' · Keep OFL.txt with the font.':' · Save the starter for HTML and React.'));
  }catch(e){console.error('typeset: '+e.message);process.exitCode=2;}
}
