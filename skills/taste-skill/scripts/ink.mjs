#!/usr/bin/env node
/*
  Two inks on paper. Use when the brief calls for a printed look.
  Node 22+ and Chrome or Edge, offline. Web previews only.
    node <skill>/scripts/ink.mjs --image crane.jpg --inks 172d94,f74528 --alt "Red crane"
    node <skill>/scripts/ink.mjs --plate dark.png --plate bright.png --motion
    node <skill>/scripts/ink.mjs --editor

  --image  Separate shadows and midtones in one picture. Dark ink first.
  --plate  Two greyscale pictures at the same size, black for ink, white
           or transparent for paper. Trusted local JPEG, PNG, WebP or AVIF
           up to 12 MiB and 50 MP each. Output long edge up to 2000px.
  --size   Long edge limit in pixels, 160–2000. Default 1280. Never enlarges.
  --inks   Two hex colors separated by a comma. --paper fffbef
  --screen dots|lines|grain|flat    --pitch 4–28 pixels    --grain 0–100
  --seed   0–4294967295    --motion pull the layers apart on hover
  --alt    One plain description for the result. Omit only for decoration.
  --editor Write an empty editor without launching a browser.
  --json   Print a short report.

  Open .taste-skill/ink/…/index.html privately. It can contain the picture.
  For publication use ink.html and ink.css with both layers or ink-print.webp.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { picture,pictureLab } from './lib/style-picture.mjs';
import { inkScreen } from './lib/ink-screen.mjs';
import { inkSource } from './lib/ink-source.mjs';
import { inkBoard } from './lib/ink-board.mjs';

async function run(){
  const flags=['editor','motion','json'];
  const {values}=parseArgs({options:{
    ...Object.fromEntries([...flags,'image','inks','size','paper','screen','pitch','grain','seed','alt'].map(k=>
      [k,{type:flags.includes(k)?'boolean':'string'}])),
    plate:{type:'string',multiple:true}
  }});
  const {editor,image,plate=[]}=values;
  const single=image!==undefined;
  if(editor?single||plate.length:single?plate.length:plate.length!==2)
    throw Error('Use --image once, --plate twice, or --editor alone. See --help.');
  const tools=inkSource();
  const spec=tools.options({...values,seed:values.seed??randomInt(2**32)});
  const input=single?[image]:plate;
  input.forEach(picture);
  const stills=[];
  const files={};
  if(!editor){
    const data=await pictureLab(async(tab,read)=>{
      let size;
      for(const path of input){
        const {src,original}=await read(path);
        if(size&&size!==original.join('x'))throw Error('Use two plates with the same pixel dimensions.');
        size=original.join('x');
        stills.push(src);
      }
      return tab.evaluate('async ({stills,spec})=>{const tool=('+inkScreen+')();return tool.output(await tool.open(stills,spec.size),spec)}',{stills,spec});
    });
    Object.assign(files,tools.files(data,spec));
  }
  files['index.html']=inkBoard(stills,spec);
  const folder=reserve('.taste-skill/ink/'+(editor?'studio':spec.screen));
  for(const [name,data]of Object.entries(files))writeNew(folder+'/'+name,data);
  console.log(values.json?JSON.stringify({folder,files:Object.keys(files),seed:spec.seed}):
    folder+'/index.html is private.'+(editor?' Choose a picture.':' Try example.html. See use.txt. Seed '+spec.seed+'.'));
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
