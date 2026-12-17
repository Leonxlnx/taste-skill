#!/usr/bin/env node
/*
  Set a short, plain title around a real picture. Node 22+ and Chrome or Edge.
    node <skill>/scripts/poster.mjs "Post aus Wien" --figure hoopoe
    node <skill>/scripts/poster.mjs "Studio visit" --image clay.webp --alt "Blue jug"
    node <skill>/scripts/poster.mjs "Open the guide" --drawing book.json

  Choose one source. Use one to nine words in the Latin subset of Anybody.
    --image      local trusted WebP, PNG, JPEG or AVIF up to 12 MiB. Keep
                 transparency on cutouts. A flat photo uses the whole frame.
    --alt        image description. Omit only for decorative stills.
    --figure     hoopoe, shell, bellows, moth, atlas or mole
    --drawing    trusted local drawing.json from the mascot editor
    --weight     280 to 840
    --ink        text color in six hex digits
    --paper      background in six hex digits. Use at least 4.5 to 1 contrast.
    --seed       0–4294967295. Include the same title, material and flags.
    --form       bend, arc, step, back, breath, ledge, hook, fall or rise.
                 Some need two phrases of different lengths.
    --name       short folder name
    --json       print a machine-readable report

  Edit .taste-skill/poster/<name>/index.html. Try example.html. See use.txt
  for web files. Preview at the actual width. Use only material you can share.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { hash } from './lib/style-random.mjs';
import { picture, pictureLab } from './lib/style-picture.mjs';
import { paintTools } from './lib/paint-engine.mjs';
import { inspectPaint } from './lib/paint-source.mjs';
import { drawings } from './lib/mascot-routes.mjs';
import { readDrawing } from './lib/mascot-source.mjs';
import { contour } from './lib/mascot-rive.mjs';
import { checkArt } from './lib/mascot-rig.mjs';
import { collect, face } from './lib/poster-source.mjs';
import { printContrast, wording } from './lib/poster-words.mjs';
import { arrange, forms, pathOrder } from './lib/poster-engine.mjs';
import { press, posterCSS, webPrint } from './lib/poster-page.mjs';
import { studio } from './lib/poster-studio.mjs';

async function run(){
  const flags=['image','figure','drawing','alt','seed','weight','ink','paper','form','name'];
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    json:{type:'boolean'},...Object.fromEntries(flags.map(k=>[k,{type:'string'}]))
  }});
  const {image,figure,drawing,form,alt='',name}=values;
  if(positionals.length!==1||[image,figure,drawing].filter(x=>x!==undefined).length!==1)
    throw Error('Give a quoted title and one source. See --help.');
  if(form!==undefined&&!Object.hasOwn(forms,form))throw Error('Choose a listed form.');
  if(alt.length>500||/[\x00-\x1f\x7f]/.test(alt)||(values.alt!==undefined&&image===undefined))
    throw Error('Use a short --alt with an image.');
  if(name!==undefined&&(!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name)||/^(con|nul|aux|prn|com\d|lpt\d)$/i.test(name)))
    throw Error('Give --name a short plain folder name.');
  if(values.seed!==undefined&&(!/^\d+$/.test(values.seed)||+values.seed>0xffffffff))
    throw Error('Use a whole --seed from 0 to 4294967295.');
  const seed=values.seed===undefined?randomInt(2**32):+values.seed;
  const title=wording(positionals[0],values.weight??(480+hash('weight'+seed)%311));
  const {palette,contrast,decode}=paintTools();
  for(const key of ['ink','paper'])if(values[key]!==undefined){
    values[key]='#'+values[key].replace(/^#/,'').toLowerCase();
    decode(values[key]);
  }
  if(values.ink&&values.paper)printContrast(values.ink,values.paper,contrast);
  let art;
  if(image!==undefined)picture(image);
  else{
    art=drawing!==undefined?readDrawing(drawing):drawings().find(e=>e.art.id===figure)?.art;
    if(!art)throw Error('Choose a figure from --help.');
    checkArt(art,contour);
  }
  const settings={...face(),alt};
  const data=await pictureLab(async(tab,read)=>{
    let src,ink,paper;
    if(image!==undefined){
      const {still,samples}=await inspectPaint(tab,read,image);
      src=still.src;
      const scheme=palette(samples,['wash','reverse','paper'][seed%3]).colors;
      ink=scheme.ink;paper=scheme.paper;
    }else{
      const paperStock=new Map([
        ['hoopoe','ffe38d'],['shell','ffc9bd'],['bellows','ffd239'],
        ['moth','ffbd49'],['atlas','c8f2ed'],['mole','a4e0ce']
      ]);
      ink=art.colors[0];
      paper=drawing!==undefined?'#ffffff':'#'+paperStock.get(art.id);
    }
    settings.paper=values.paper??paper;
    if(contrast(ink,settings.paper)<4.5)
      ink=contrast('#ffffff',settings.paper)>4.5?'#ffffff':'#000000';
    settings.ink=values.ink??ink;
    printContrast(settings.ink,settings.paper,contrast);
    return collect(tab,{...title,font:settings.font,art,src});
  });
  const order=pathOrder(seed);
  const rows=arrange(data,order);
  const chosen=form===undefined?rows[0]:rows.find(c=>c.key===form);
  if(!chosen)throw Error('This title fits these forms instead. '+rows.map(c=>c.key).join(', ')+'.');
  const css=posterCSS(chosen.views,title.weight);
  const {ink,paper}=settings;
  const files=webPrint(press(data,settings),css,ink,paper);
  files['index.html']=studio(data,settings,rows,chosen.key,order);
  const folder=reserve('.taste-skill/poster/'+(name??art?.id??'picture'));
  for(const [key,data] of Object.entries(files))writeNew(folder+'/'+key,data);
  const info={format:'taste-poster/1',folder,seed,form:chosen.key,variants:rows.map(c=>c.key),
    frames:data.picture.frames,weight:title.weight,ink,paper,contrast:printContrast(ink,paper,contrast),
    views:chosen.views,files:Object.keys(files)};
  if(values.json)return console.log(JSON.stringify(info));
  console.log(forms[chosen.key]+' Compare '+rows.length+' settings in '+folder+'/index.html.');
  console.log('Try example.html. Use poster.html, poster.css and fit.js. Keep OFL.txt. See use.txt.');
  console.log('Checked '+info.frames+' picture frames. Replay with --seed '+seed+'.');
}

run().catch(err=>{
  console.error('poster: '+(err.code?.startsWith('ERR_PARSE_ARGS')?'Check the flags in --help.':err.message));
  process.exitCode=1;
});
