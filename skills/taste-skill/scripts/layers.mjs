#!/usr/bin/env node
/*
  Put type, a picture or a moving element behind part of a real photograph.
    node <skill>/scripts/layers.mjs photo.jpg
    node <skill>/scripts/layers.mjs photo.jpg --name bay --edge "15,74 40,22 63,55 57,80" --reach 1.5

  Mark a closed shape in order, as x,y percentages from the original top left.
  Repeat --edge for an island or a hole. Leave it out to draw in index.html.
  --reach 0–5 searches this % of the short side for edges. Zero uses straight cuts.
  --name short lowercase identifier. --focus x,y sets the crop in percentages.
  --word "Name" fits decorative type behind the subject. --arc 1|2|3 picks a fit.
  --ink RRGGBB uses a brand colour for that word. White by default.
  --json prints a report. Node 22+ and Chrome or Edge. Local trusted stills only.
  Check the outline in index.html. Use photo.webp, layers.css and fragment.html.
  Keep private images and editor files local. Credit sources and check rights.
*/
import './lib/help.mjs';
import { existsSync,realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { picture,pictureLab } from './lib/style-picture.mjs';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { editorHead } from './lib/editor-head.mjs';
import { trace,stencil } from '../assets/layers/outline.mjs';
import { fitWord,setWord } from '../assets/layers/curve.mjs';
import { editor,controls } from '../assets/layers/studio.mjs';

export function options(args){
  const {values:v,positionals}=parseArgs({args,allowPositionals:true,options:{
    edge:{type:'string',multiple:true},name:{type:'string'},focus:{type:'string'},
    ink:{type:'string'},word:{type:'string'},arc:{type:'string'},reach:{type:'string'},json:{type:'boolean'}
  }});
  const name=v.name??'subject';
  if(!/^[a-z][a-z0-9-]{0,30}$/.test(name)||/^(?:con|nul|aux|prn|com\d|lpt\d)$/.test(name))
    throw Error('Use a lowercase letter, then letters, numbers or hyphens. Up to 31 characters.');
  if(positionals.length!==1)throw Error('Choose a local picture. See --help.');
  const number=raw=>{
    if(!/^(?:\d{1,3}(?:\.\d{1,4})?|\.\d{1,4})$/.test(raw)||Number(raw)>100)
      throw Error('Use percentages between 0 and 100.');
    return Number(raw);
  };
  const pair=s=>{
    const a=s.split(',');
    if(a.length!==2)throw Error('Use x,y pairs. Separate points with spaces.');
    return a.map(number);
  };
  const reach=number(v.reach??'1.5'),[x,y]=pair(v.focus??'50,50');
  if(reach>5)throw Error('Use a reach from 0 to 5%.');
  const paths=(v.edge??[]).map(s=>s.trim().split(/\s+/).map(pair));
  if(paths.length>8||paths.some(a=>a.length<3)||paths.flat().length>256)
    throw Error('Use 3 or more points per outline. Up to eight outlines and 256 points in total.');
  if(v.word!==undefined&&(!v.word.trim()||v.word.length>24||/[\u0000-\u001F\u007F]/.test(v.word)))
    throw Error('Use one line of up to 24 characters.');
  if(v.arc!==undefined&&(!v.word||!/^[123]$/.test(v.arc)))throw Error('Use --arc 1, 2 or 3 with --word.');
  if(v.ink!==undefined&&(!v.word||!/^[a-f0-9]{6}$/i.test(v.ink)))throw Error('Use --ink RRGGBB with --word.');
  picture(positionals[0]);
  return {file:positionals[0],json:v.json,config:{paths,reach,name,x,y,...(v.word?{word:v.word,index:Number(v.arc??1)-1,ink:'#'+(v.ink??'ffffff').toLowerCase()}:{})}};
}

export async function makeLayers(tab,read,{file,config}){
  const {src}=await read(file);
  if(!/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(src))
    throw Error('Use a browser with WebP output.');
  const script=[trace,stencil,fitWord,setWord,editor].map(fn=>fn.toString().replace(/\r\n?/g,'\n')).join('\n')+
    '\neditor('+JSON.stringify(config).replaceAll('<','\\u003c')+');';
  const page=editorHead(script,{image:true})+controls(src)+'<script>'+script+'</script></body></html>\n';
  const data=await tab.evaluate(trace,{src,...config});
  const report={width:data.width,height:data.height,outlines:data.loops.length,
    points:data.loops.reduce((n,list)=>n+list.length,0)};
  const files={'index.html':page,'photo.webp':Buffer.from(src.split(',')[1],'base64')};
  if(data.loops.length){
    const {front,back,css,html}=stencil({...data,...config});
    let text=html,style=css;
    if(config.word){
      const options=await tab.evaluate(fitWord,{...data,...config});
      const line=await tab.evaluate(setWord,{name:config.name,word:config.word,index:config.index??0,ink:config.ink,options});
      report.maxHiddenLetterPercent=line.choice.map(p=>p.most);
      if(report.maxHiddenLetterPercent.some(n=>n>35))report.review='Check the word in both crops.';
      style+=line.css;
      text=html.replace(/<!-- Move .*?-->/,()=>line.html);
    }
    Object.assign(files,{'layers.css':style,'fragment.html':text,'front.svg':front,'behind.svg':back});
  }
  return {files,report};
}

async function run(){
  const o=options(process.argv.slice(2));
  const {files,report}=await pictureLab((tab,read)=>makeLayers(tab,read,o));
  const folder=reserve('.taste-skill/layers/'+o.config.name);
  for(const [name,body] of Object.entries(files))writeNew(folder+'/'+name,body);
  if(o.json)return console.log(JSON.stringify({folder,...report,files:Object.keys(files)}));
  console.log('Open '+folder+'/index.html to '+(report.outlines?'check the edges.':'mark a shape.'));
  if(report.review)console.log(report.review);
  if(report.outlines)console.log('Use fragment.html and layers.css with the same crop. Keep controls outside the mask.');
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url))
  run().catch(error=>{
    console.error('layers: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check the flags in --help.':error.message));
    process.exitCode=1;
  });
