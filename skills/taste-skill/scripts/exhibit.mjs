#!/usr/bin/env node
/*
  Arrange three to 24 real works as a table, curved wall or ring.
    node <skill>/scripts/exhibit.mjs
    node <skill>/scripts/exhibit.mjs --layout wall --ratio 4:3 --seed 38
    node <skill>/scripts/exhibit.mjs --set collection.json --layout ring --fit contain

  Without --set open index.html to try the sample or choose photos.
  The studio ZIP includes chosen photos as-is. Check metadata and rights.
  Supply --set for a finished local gallery and React starter without a browser.
  Put this JSON next to your trusted images. Each of 3 to 24 works may
  have a second view. Use meaningful alt text. Paths stay under that folder.
    {"title":"Posters","works":[
      {"name":"North","src":"n.jpg","alt":"Concert dates in black and orange",
       "second":{"name":"Reverse","src":"b.png","alt":"A timetable"}},
      {"name":"East","src":"e.png","alt":"A folded map"},
      {"name":"South","src":"s.webp","alt":"Letters made from ribbons"}
    ]}
  Accepts PNG, JPEG or WebP up to 8 MB and 24 MP each, 40 MB in total.
  --fit contain or cover. --ratio from 1:2 to 9:4. --seed 0 to 4294967295.
  No packages or network. A fresh folder under .taste-skill/.
*/
import './lib/help.mjs';
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { dirname, join, relative, resolve, isAbsolute, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { editorHead } from './lib/editor-head.mjs';
import { bundle } from './lib/style-export.mjs';
import { imageSize } from './image-size.mjs';
import { heroicons } from './glyph.mjs';
import { studio, edit } from '../assets/exhibit/studio.mjs';
import { starter, samples } from '../assets/exhibit/starter.mjs';

export function pictureKind(bytes) {
  function has(offset,...values){return values.every((v,i)=>bytes[offset+i]===v);}
  if (has(0,255,216,255)) return 'jpg';
  if (has(0,137,80,78,71,13,10,26,10)&&has(12,73,72,68,82)) return 'png';
  if (has(0,82,73,70,70)&&has(8,87,69,66,80)) return 'webp';
  throw Error('Choose a local PNG, JPEG or WebP image.');
}
export function frameRatio(text) {
  if (typeof text!=='string'||!/^[1-9]\d{0,3}:[1-9]\d{0,3}$/.test(text)) throw Error('Use whole numbers like 4:3.');
  const [a,b]=text.split(':').map(Number);
  if (a/b<.5||a/b>2.25) throw Error('Keep the ratio between 1:2 and 9:4.');
  return a/b;
}
function settings({layout='table',ratio='1:1',fit='contain',seed=randomInt(2**32)}) {
  if (!Number.isInteger(seed)||seed<0||seed>4294967295) throw Error('Use a 32-bit seed.');
  if (!['table','ring','wall'].includes(layout)) throw Error('Choose table, wall or ring.');
  if (!['contain','cover'].includes(fit)) throw Error('Choose contain or cover.');
  return {layout,ratio:frameRatio(ratio),frame:ratio,seed,fit};
}
function sources() {
  const names=['ExhibitView.tsx','exhibit.mjs','exhibit.d.mts','exhibit.css'];
  return Object.fromEntries(names.map(name=>[name,readFileSync(new URL('../assets/exhibit/'+name,import.meta.url),'utf8').replace(/\r\n?/g,'\n')]));
}

export function preview(options={}) {
  const config=settings(options), assets=sources();
  const map={photo:'photo',download:'arrow-down-tray',left:'arrow-left',right:'arrow-right',
    flip:'arrows-right-left',grid:'squares-2x2',variant:'arrow-path'};
  const {headers,icon}=heroicons(Object.values(map));
  const icons=Object.fromEntries(Object.entries(map).map(([name,value])=>[name,icon(value)]));
  const args=JSON.stringify([assets,config]).replaceAll('<','\\u003c');
  const program=[assets['exhibit.mjs'].replace(/^export /gm,''),bundle,pictureKind,frameRatio,starter,samples,
    ';('+edit.toString()+')(...'+args+');'].join('\n').replace(/\r\n?/g,'\n').replaceAll('</script>','<\\/script>');
  if (/<\/script/i.test(program)) throw Error('Check the local script source.');
  const head=editorHead(program,{image:'blob'})+'\n'+headers;
  return {'index.html':studio(head,program,assets,icons)};
}

function local(file,limit) {
  const stat=lstatSync(file);
  if (!stat.isFile()||stat.size<1||stat.size>limit) throw Error('Choose a regular file under '+limit+' bytes.');
  return readFileSync(file);
}
function label(value,n=120) {
  if (typeof value!=='string'||!value.trim()||value.length>n||/[\0-\x1f\x7f]/.test(value))
    throw Error('Provide a short title, name and image description.');
  return value.trim();
}

// Both the exhibition and the flat album accept the same confined inputs.
export function readWorks(file,{album=false}={}) {
  const root=realpathSync(dirname(resolve(file)));
  const input=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(local(file,65536)));
  if (!Array.isArray(input?.works)||input.works.length<3||input.works.length>24)
    throw Error('Provide three to 24 works.');
  if(album&&(input.works.length>8||input.works.some(w=>w?.second!=null)))
    throw Error('Use three to eight photographs with one view each.');
  const title=label(input.title,80), pictures={};
  let used=0;
  function one(entry,id) {
    const name=label(entry?.name),alt=label(entry.alt,320);
    if (typeof entry.src!=='string'||entry.src.length>512||/[:\0-\x1f\x7f]/.test(entry.src)||
        !/\.(?:png|jpe?g|webp)$/i.test(entry.src))
      throw Error('Choose local JPEG, PNG or WebP files.');
    let image=root;
    for (const part of entry.src.split(/[\\/]/)) {
      if (!part||part.startsWith('.')||/[. ]$/.test(part)) throw Error('Keep images inside the collection folder.');
      image=join(image,part);
      if (lstatSync(image).isSymbolicLink()) throw Error('Use regular files and folders.');
    }
    const path=relative(root,realpathSync(image));
    if (isAbsolute(path)||path==='..'||path.startsWith('..'+sep)) throw Error('Choose an image in the collection folder.');
    const data=local(image,8000000);
    if ((used+=data.length)>40000000) throw Error('Keep the originals below 40 MB together.');
    const ext=pictureKind(data), [w,h]=imageSize(data)??[];
    if (!(w>0&&h>0&&w*h<=24000000)) throw Error('Use trusted images up to 24 megapixels.');
    const src='piece-'+id+'.'+ext;
    pictures[src]=data;
    return {name,alt,src};
  }
  const works=input.works.map((w,i)=>({
    ...one(w,i+1),...(album&&w.keep!=null&&{keep:w.keep}),
    ...(w.second!=null&&{second:one(w.second,(i+1)+'-back')})
  }));
  return {title,works,pictures};
}

export function collection(file,options={}) {
  const config=settings(options);
  const {title,works,pictures}=readWorks(file);
  return {...starter(sources(),{title,works},config),...pictures};
}
if (import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)) {
  try {
    const {values}=parseArgs({options:{set:{type:'string'},layout:{type:'string'},ratio:{type:'string'},fit:{type:'string'},seed:{type:'string'}}});
    if (values.seed!=null&&!/^\d+$/.test(values.seed)) throw Error('Use digits for --seed.');
    const config={...values,seed:values.seed===undefined?undefined:Number(values.seed)};
    const files=values.set===undefined?preview(config):collection(values.set,config);
    const folder=reserve('.taste-skill/exhibit');
    for (const [file,source] of Object.entries(files)) writeNew(join(folder,file),source);
    console.log(folder+'/index.html'+(values.set?' · Keep the image credits with the work.':' · Save the starter for HTML and React.'));
  } catch (e) {
    console.error('exhibit: '+e.message);
    process.exitCode=2;
  }
}
