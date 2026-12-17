#!/usr/bin/env node
/*
  Cast one short public name or title in a material. Node 22+, local Chrome or Edge.
    node <skill>/scripts/cast.mjs "Pulse" --material chrome --motion
    node <skill>/scripts/cast.mjs "Plüsch" --material wool --color e6b426 --paper 193221
    node <skill>/scripts/cast.mjs "Club" --material lacquer --face wide --tracking=-10
  Use for lettering as artwork. Keep body copy, commands and ordinary headings live.
  Latin letters, one line, up to 3 words and 24 characters. Use non-sensitive text.
  --material chrome (default), lacquer, glass or wool
  --color and --paper each take six hex digits. Paper only affects the proof.
  --face wide, solid, condensed, rounded or poster
  --stretch 64..140 for wide, solid and condensed, using the actual width axis
  --weight 580..900 on those three, 580..800 for rounded, 400 for poster
  --tracking -36..120 in thousandths of an em. Use = for negative values.
  --round 0..100   --depth 28..155   --light -100..100
  --width 720..2400 target pixels, default 1600
  --motion follows a pointer over reflective finishes. Wool stays still.
  --json prints paths and sizes
  Open the proof from .taste-skill/cast/. Check the word at phone size.
  Use mark.html inside your heading with cast.css and the transparent WebP.
  For moving light add the generated script once with defer after the mark.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { existsSync,realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { pictureLab } from './lib/style-picture.mjs';
import { castFonts,castEngine,printTools } from './lib/cast-source.mjs';

export async function renderCast(tab,settings) {
  const tools=printTools();
  const config=tools.recipe(settings.title,settings);
  const slot=tools.cuts[config.face][0];
  const font=castFonts([slot])[slot].font;
  const init=await tab.call('Runtime.evaluate',{expression:'globalThis.cast='+castEngine()+';true'});
  if(init.exceptionDetails)throw Error('Could not start the lettering tool.');
  const result=await tab.evaluate(async({config,font})=>{
    try { return await globalThis.cast.render(config,font); }
    catch(error) { return {error:error.message}; }
  },{config,font});
  if(!result?.still)throw Error(result?.error||'Could not form these letters.');
  return result;
}

export function printHTML(recipe,files,w,h) {
  const script=Object.keys(files).find(key=>key.endsWith('.js'));
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Letter proof</title>
<link rel="stylesheet" href="cast.css">
<style>
body { margin: 0; min-height: 100svh; display: grid; place-items: center; background: ${recipe.paper}; }
h1 { margin: 0; width: min(91vw, ${+(88*w/h).toFixed(2)}svh); font: bold 10vw/1 system-ui, sans-serif; text-align:center; }
</style></head>
<body><h1>${files['mark.html'].trim()}</h1>
${script?'<script defer src="'+script+'"></script>':''}
</body></html>
`;
}

export async function cast(title,options={}) {
  const tools=printTools();
  const recipe=tools.recipe(title,options);
  const proof=await pictureLab(tab=>renderCast(tab,recipe));
  const {w,h}=proof;
  const files=tools.files(recipe,proof);
  const image=Object.keys(files).find(key=>key.endsWith('.webp'));
  const script=Object.keys(files).find(key=>key.endsWith('.js'));
  files['proof.html']=printHTML(recipe,files,w,h);
  const folder=reserve(join('.taste-skill','cast',recipe.material));
  for(const [key,value]of Object.entries(files))writeNew(join(folder,key),value);
  return {folder:folder.replaceAll('\\','/'),width:w,height:h,image,bytes:files[image].length,
    ...(script&&{script,scriptBytes:Buffer.byteLength(files[script])})};
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))) {
  try {
    const keys=['face','material','color','paper','weight','stretch','tracking','depth','round','light','width'];
    const strings=Object.fromEntries(keys.map(k=>[k,{type:'string'}]));
    const options={...strings,json:{type:'boolean'},motion:{type:'boolean'}};
    const {positionals,values}=parseArgs({allowPositionals:true,options});
    if(positionals.length!==1)throw Error('Give one short title in quotes. See cast.mjs --help.');
    const result=await cast(positionals[0],values);
    if(values.json)console.log(JSON.stringify(result));
    else {
      console.log(result.folder+'/proof.html   '+result.width+' × '+result.height);
      console.log('Use mark.html inside a heading. Include cast.css and '+result.image+'.');
      if(result.script)console.log('For moving light load '+result.script+' with defer. Keep the still.');
    }
  } catch(error) {
    console.error(error.code?.startsWith('ERR_PARSE_ARGS')?'Check cast.mjs --help for supported flags.':error.message);
    process.exitCode=1;
  }
}
