#!/usr/bin/env node
/*
  Draw an original logotype for a public name. Offline, Node 22+.
    node <skill>/scripts/sign.mjs "Haus August"
    node <skill>/scripts/sign.mjs "North Loop" --cut block --motion --align left
  For a new identity only. Keep an existing logo and respect the spelling.
  Use up to five words and 24 characters in capitals, including spaces.
  Latin letters, common accents including German, digits and & + - . : ' / ! ?
  The art uses capitals (ß becomes SS). The HTML keeps the original name.
  --cut arch|block|loop    omit to compare all three in proof.html
  --layout auto|line|stack or word breaks, e.g. 1,3 after words one and three
  --align left|center|right    --space 0 (whole numbers from -3 to 12, e.g. --space=-2)
  --profile 78,114,132,114,78    2-9 heights (72-144) along the top line, 100 is flat
  --upright stands Block straight. Shape the edge only when the name calls for it.
  --separate keeps A and U apart    --motion adds an optional pointer effect
  --ink 312012 for SVGs and preview    --paper fbf5ec for preview    --json for paths
  Edit the name and spacing in index.html. Save ZIP exports one cut.
  Use sign.html inside a heading or home link with room for a full-width block.
  Link sign.css once. Set the text color on the page. Defer sign.js for motion.
  Inspect letter gaps, joins, accents, narrow boxes and the plain text fallback.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { existsSync,realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { reserve } from './lib/style-folders.mjs';
import { ranked } from './lib/style-random.mjs';
import { writeNew } from './lib/files.mjs';
import { paintTools } from './lib/paint-engine.mjs';
import { alphabet } from './lib/sign-glyphs.mjs';
import { signMaker } from './lib/sign-draw.mjs';
import { signTools } from './lib/sign-source.mjs';
import { signMotion } from './lib/sign-motion.mjs';
import { signBoard } from './lib/sign-board.mjs';

function proof(choices) {
  const panel=({cut,files,ink,paper,ratio})=>'<figure style="color:'+ink+';background:'+paper+'">'+
    '<div>'+files['sign.html']+'</div><figcaption>'+cut+(ratio<3?' · Check contrast':'')+'</figcaption></figure>';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lettering proof</title>
<link rel="stylesheet" href="sign.css">
<style>
*{box-sizing:border-box}
body,figure{margin:0}
main{display:grid;grid-template-columns:repeat(${choices.length},minmax(0,1fr));min-height:100svh}
figure{min-width:0;display:grid;grid-template-rows:1fr auto 1fr;align-items:end;justify-items:center;padding:clamp(16px,2.4vw,48px)}
figure div{grid-row:2;width:100%;font:600 clamp(2rem,4vw,5rem)/1.07 system-ui;text-align:center;--ts-sign-height:62svh}
figcaption{grid-row:3;padding:1.5rem 0 .25rem;font:500 1.125rem system-ui;overflow-wrap:anywhere}
@media(max-width:62rem){main{grid-template-columns:100%}figure div{--ts-sign-height:${choices.length===1?62:24}svh}}
</style>
${choices[0].files['sign.js']?'<script defer src="sign.js"></script>':''}
</head><body><main aria-label="Lettering proof">
${choices.map(panel).join('\n')}
</main></body></html>
`;
}

export function sign(name,opts={}) {
  const tools=signTools(signMaker(alphabet),paintTools(),signMotion);
  const {plain}=tools.text(name);
  const cuts=opts.cut===undefined?ranked(tools.cuts,plain,id=>id):[opts.cut];
  const choices=cuts.map(cut=>tools.design({...opts,cut,name:plain}));
  const {layout,align,space,separate,motion,ink,paper,profile,upright}=opts;
  const editor=signBoard({name:plain,cut:cuts[0],layout,align,space,separate,motion,ink,paper,profile,upright});
  const files={'proof.html':proof(choices),'index.html':editor};
  const summary=choices.map(({files:set,...info})=>{
    const prefix=cuts.length>1?info.cut+'/':'';
    for(const [key,value]of Object.entries(set)){
      const path=key==='sign.css'||key==='sign.js'?key:prefix+key;
      files[path]=value;
    }
    return {...info,html:prefix+'sign.html'};
  });
  const dir=reserve(join('.taste-skill','sign',opts.cut??'compare'));
  for(const [key,value]of Object.entries(files))writeNew(join(dir,key),value);
  return {folder:dir.replaceAll('\\','/'),choices:summary,files:Object.keys(files)};
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))){
  try{
    const options=Object.fromEntries(['cut','layout','align','ink','paper','space','profile'].map(k=>[k,{type:'string'}]));
    for(const k of ['separate','motion','json','upright'])options[k]={type:'boolean'};
    const {positionals,values}=parseArgs({allowPositionals:true,options});
    if(positionals.length!==1)throw Error('Give one name in quotes. See sign.mjs --help.');
    if(values.space!==undefined){
      if(!/^-?\d+$/.test(values.space))throw Error('Use a whole number for --space.');
      values.space=Number(values.space);
    }
    const result=sign(positionals[0],values);
    if(values.json)console.log(JSON.stringify(result));
    else{
      console.log(result.folder+'/proof.html   Edit in index.html.');
      for(const row of result.choices)console.log(row.html+'  '+row.wide+' / '+row.narrow+' lines, wide / narrow.'+(row.ratio<3?' Check the low preview contrast.':''));
      console.log('Use sign.css and set the page text color.'+(values.motion?' Defer sign.js.':''));
    }
  }catch(error){
    console.error(error.code?.startsWith('ERR_PARSE_ARGS')?'Check sign.mjs --help for supported flags.':error.message);
    process.exitCode=1;
  }
}
