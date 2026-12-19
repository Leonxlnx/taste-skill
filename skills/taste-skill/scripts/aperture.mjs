#!/usr/bin/env node
/*
  Reveal a room from its windows or cut out a product.
    node <skill>/scripts/aperture.mjs room.webp --box 25,32,79,69 --mode light --fill hull
    node <skill>/scripts/aperture.mjs pack.jpg --mode studio --largest --alt "Bottle"
  For a round bottle, check turn.html if generated.
  Node 22+ and Chrome, Edge or Chromium. Trusted JPEG, PNG, WebP or AVIF up to 12 MiB.
  --box left,top,right,bottom limits the mask. All coordinates in %.
  --mode light or dark (auto from edges). --mode studio for plain backgrounds.
  --sample x,y matches a colour instead. --level 1–255 adjusts the threshold.
  --min 0.01–40 ignores parts below this % of the box (default .07).
  --fill holes (default), hull for flat panes, none to keep gaps.
  --omit x,y drops a piece. Repeat up to 64 times. --largest keeps one.
  --alt short description   --paper six hex digits   --name short run name
  --json prints measurements without the preview. Keep private data off the command line.
  Edit .taste-skill/aperture/<name>/index.html. Scroll example.html.
  Check edges. Use cutout.html with mask.css for a still. See use.txt for rights and setup.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { picture, pictureLab } from './lib/style-picture.mjs';
import { aperture } from './lib/aperture-mask.mjs';
import { expose, plateCSS, plateFiles } from './lib/aperture-plate.mjs';
import { bottle, turnFiles } from './lib/lathe.mjs';
import { editor } from './lib/aperture-studio.mjs';

function settings(args) {
  const keys=['box','mode','sample','level','min','fill','alt','name','paper'];
  const {values:v,positionals}=parseArgs({args,allowPositionals:true,options:{
    ...Object.fromEntries(keys.map(k=>[k,{type:'string'}])),
    omit:{type:'string',multiple:true},json:{type:'boolean'},largest:{type:'boolean'}
  }});
  const {name='light',alt='',fill='holes',mode}=v;
  if(positionals.length!==1)throw Error('Use one local photograph. See --help.');
  if(!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name)||/^(con|nul|aux|prn|com\d|lpt\d)$/i.test(name))
    throw Error('Use a short folder name.');
  if(alt.length>500||/[\0-\x1f\x7f]/.test(alt))throw Error('Use a short --alt on one line.');
  if(v.paper!==undefined&&!/^#?[\da-f]{6}$/i.test(v.paper))throw Error('Use six hex digits for --paper.');
  if(!['holes','none','hull'].includes(fill))throw Error('Use holes, none or hull for --fill.');
  if(mode!==undefined&&(!['light','dark','studio'].includes(mode)||v.sample!==undefined))throw Error('Use light, dark, studio or a sample.');
  if(v.level!==undefined&&(!/^\d+$/.test(v.level)||+v.level<1||+v.level>255))throw Error('Use a whole --level from 1 to 255.');
  const decimal=str=>/^(?:\d+|\d*\.\d+)$/.test(str)?Number(str):NaN;
  const min=decimal(v.min??'.07');
  if(!(min>=.01&&min<=40))throw Error('Use a --min from .01 to 40.');
  const numbers=(input,size)=>{
    const a=input.split(',').map(decimal);
    if(a.length!==size||!a.every(x=>x>=0&&x<=100))throw Error('Use coordinates in percent, separated by commas.');
    return a;
  };
  const box=numbers(v.box??'0,0,100,100',4);
  if(box[2]<=box[0]||box[3]<=box[1])throw Error('Give the left, top, right and bottom edges in that order.');
  const sample=v.sample===undefined?undefined:numbers(v.sample,2);
  if(v.omit?.length>64)throw Error('Use up to 64 points.');
  const omit=(v.omit||[]).map(x=>numbers(x,2));
  const options={mode,box,fill,sample,omit,level:v.level===undefined?undefined:+v.level,min,largest:!!v.largest};
  const source=picture(positionals[0]).file;
  return {options,source,alt,paper:v.paper?'#'+v.paper.replace('#','').toLowerCase():undefined,json:v.json,name};
}

async function run(){
  const {options,source,alt,paper,json,name}=settings(process.argv.slice(2));
  const data=await pictureLab(async(tab,read)=>{
    const {src}=await read(source);
    if(!src.startsWith('data:image/webp;base64,'))throw Error('Use a browser with WebP output.');
    const out=await tab.evaluate(aperture,{src,options});
    return {...out,src,alt,paper:paper??out.report.paper,shape:await bottle(tab,out)};
  });
  const js='('+expose.toString()+')();\n';
  const {files}=plateFiles(data,plateCSS,js);
  files['index.html']=editor(data,plateCSS,js);
  turnFiles(data,files);
  files['photo.webp']=Buffer.from(data.src.split(',')[1],'base64');
  const folder=reserve('.taste-skill/aperture/'+name);
  for(const [file,body] of Object.entries(files))writeNew(folder+'/'+file,body);
  const info={format:'taste-aperture/1',folder,settings:data.report,paper:data.paper,width:data.w,height:data.h,files:Object.keys(files)};
  if(json)return console.log(JSON.stringify(info));
  console.log(`${data.report.parts} pieces, ${data.report.percent}% visible. Edit ${folder}/index.html.`);
  console.log('Scroll example.html. See use.txt for the files and phone settings.');
  if(files['cutout.html'])console.log('For a static cutout, paste cutout.html and link mask.css.');
  if(files['turn.html'])console.log('Round bottle? Inspect the 3D turn in turn.html.');
  for(const note of data.report.review)console.log(note);
}

run().catch(error=>{
  console.error('aperture: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check the flags in --help.':error.message));
  process.exitCode=1;
});
