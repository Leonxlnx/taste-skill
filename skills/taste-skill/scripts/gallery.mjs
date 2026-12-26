#!/usr/bin/env node
/*
  Build an interactive photo gallery from 2–12 local stills. Node 22+ and Chrome or Edge.
    node <skill>/scripts/gallery.mjs captions.json first.jpg second.png --layout corners

  Captions are a local UTF-8 JSON file up to 32 KiB. Match the picture order.
    {"title":"Swimming pools","images":[
      {"name":"Outside","alt":"Blue tiles in the sun","credit":"S. Park","focus":[30,45]},
      {"name":"Inside","alt":"A diver at the deep end"}
    ]}
  Use a short title. Optional focus is x,y in percent from the top left.
  --layout slash   A cut through the title. Choose a centered subject.
           corners Two views in opposite corners. Try a detail and a wide shot.
           through Scroll through a short title into the full photo. By request.
           exchange  Swap a detail with the main print. Use 2–6 photos.
           index   Browse by name with a moving preview. Use distinct names.
  Use --serif only when requested or supplied with the identity.
  Default picks by the first aspect ratio. --json prints the output folder and layout.

  Only use trusted JPEG, PNG, WebP or AVIF files up to 12 MiB and 50 MP each.
  Runs offline. A fresh .taste-skill/gallery/ folder includes WebP copies up to
  2000 px and the supplied captions. Keep private unless cleared for publication.
  Open index.html. Adapt gallery.html with its styles, images, script and OFL.txt.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { pictureLab, picture } from './lib/style-picture.mjs';
import { inspectPaint } from './lib/paint-source.mjs';
import { paintTools } from './lib/paint-engine.mjs';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { gallery } from './lib/gallery-page.mjs';

function captions(path,n) {
  const fail=()=>{throw Error('Check captions.json and picture order. See --help.');};
  if(!path || /^(?:[/\\]{2})|:\/\//.test(path) || !/\.json$/i.test(path))fail();
  let copy;
  try {
    const stat=lstatSync(path);
    if(!stat.isFile() || stat.size>32768)fail();
    copy=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(path)));
  } catch {fail();}
  const plain=(t,len)=>typeof t==='string' && t.trim() && t.length<=len && !/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(t);
  const keys=(o,list)=>o && Object.keys(o).every(k=>list.includes(k));
  if(!keys(copy,['title','images']) || !plain(copy.title,54) || !Array.isArray(copy.images) || copy.images.length!==n)fail();
  for(const image of copy.images) {
    if(!keys(image,['name','alt','credit','focus']) || !plain(image.name,64) || !plain(image.alt,500) ||
      (image.credit!==undefined && !plain(image.credit,140)))fail();
    const f=image.focus;
    if(f!==undefined && !(Array.isArray(f) && f.length===2 && f.every(x=>Number.isFinite(x) && x>=0 && x<=100)))fail();
  }
  return copy;
}

async function run(){
  const {values,positionals:[path,...files]}=parseArgs({allowPositionals:true,options:{
    json:{type:'boolean'},serif:{type:'boolean'},layout:{type:'string'}
  }});
  if(files.length<2 || files.length>12)throw Error('Supply captions.json and two to twelve local stills. See --help.');
  if(values.layout!==undefined && !['slash','corners','index','through','exchange'].includes(values.layout))throw Error('Choose slash, corners, index, through or exchange.');
  if(values.layout==='exchange'&&files.length>6)throw Error('Use 2 to 6 pictures for exchange.');
  const copy=captions(path,files.length);
  const paths=files.map(f=>realpathSync(picture(f).file));
  if(new Set(paths).size!==files.length)throw Error('Use different pictures.');
  const media={};
  let layout=values.layout;
  await pictureLab(async(tab,read)=>{
    for(const [i,file] of paths.entries()){
      const {still,samples}=await inspectPaint(tab,read,file);
      if(!i){
        const [w,h]=still.original;
        layout??=h>w?'slash':'corners';
      }
      copy.images[i].colors=paintTools().palette(samples,layout==='slash'?'wash':'reverse').colors;
      if(!still.src.startsWith('data:image/webp;base64,'))throw Error('Use a browser with WebP support.');
      media['work-'+(i+1)+'.webp']=Buffer.from(still.src.split(',')[1],'base64');
    }
  });
  const output=gallery(copy,layout,values.serif);
  const folder=reserve('.taste-skill/gallery');
  for(const [name,data] of Object.entries({...media,...output}))writeNew(folder+'/'+name,data);
  console.log(values.json?JSON.stringify({folder,layout,count:files.length}):'Open '+folder+'/index.html ('+layout+'). Keep the photo copies private.');
}

run().catch(err=>{
  console.error('gallery: '+(err.code?'Check the flags, local files and output folder. See --help.':err.message));
  process.exitCode=1;
});
