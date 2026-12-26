#!/usr/bin/env node
/*
  Reveal a room from its windows or cut out a product.
    node <skill>/scripts/aperture.mjs room.webp --box 25,32,79,69 --mode light --fill hull
    node <skill>/scripts/aperture.mjs pack.jpg --mode studio --largest --alt "Product"
  --mode bottle for one upright round bottle. Keeps the largest piece.
  May trim a shadow at the base. Check against studio and inspect turn.html if generated.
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
import { settings } from './lib/aperture-command.mjs';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { pictureLab } from './lib/style-picture.mjs';
import { aperture } from './lib/aperture-mask.mjs';
import { expose, plateCSS, plateFiles } from './lib/aperture-plate.mjs';
import { bottle, turnFiles } from './lib/lathe.mjs';
import { editor } from './lib/aperture-studio.mjs';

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
