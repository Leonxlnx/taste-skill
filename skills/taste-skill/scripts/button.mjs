#!/usr/bin/env node
/*
  Try the main action in isolation. Node 22+, offline. Use public text only.
    node <skill>/scripts/button.mjs "Book tickets" --href "#tickets" --color e6411e --paper faf3ee
    node <skill>/scripts/button.mjs "Apply changes" --kind dashboard --style key --suffix save
  --href page, #section, https://, mailto: or tel: for a link. Omit for a button.
  --kind site (default), product, place, portfolio, software or dashboard
  --color and --paper each take six hex digits. Check adjusted colors in the preview.
  --suffix save gives .ts-button-save for a second control on the same page.
  --seed 0–4294967295 repeats a suggestion    --json prints paths and colors
  --style picks a shape explicitly. Omit it for an automatic suggestion.
    solid, quiet, key (also for dashboards)
    cuff, print, fold, oval, cut, cushion, underline
    splice, iris, curtain (leave the label in its span)
    ticket, sound, letter, bag, stack, door, date for matching actions
    tray (download), book (read), compare, route (directions), swatch (pick colors)
  Open .taste-skill/button/<shape>/index.html. Use button.html and button.css
  in your project. Wire up a command or verify the real destination yourself.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';
import { existsSync,realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { buttonFit,purpose } from './lib/button-fit.mjs';
import { buttonKit } from './lib/button-shapes.mjs';
import { paintTools } from './lib/paint-engine.mjs';
import { pressTools } from './lib/button-source.mjs';
import { pressBoard } from './lib/button-board.mjs';
import { hash } from './lib/style-random.mjs';

export function press(label,options={}){
  const settings=pressTools(buttonKit(),paintTools());
  const kind=options.kind??'site';
  const seed=options.seed??randomInt(2**32);
  if(!Number.isInteger(seed)||seed<0||seed>=2**32)throw Error('Use a seed from 0 to 4294967295.');
  const dense=kind==='dashboard';
  const color=settings.cssColor(options.color??(dense?'234ca4':'ed4d22'));
  const paper=settings.cssColor(options.paper??(dense?'eff4fd':'f3eddf'));
  const inputs={label,kind,href:options.href,suffix:options.suffix,color,paper};
  settings.buttonFiles({...inputs,style:'solid'});
  const pool=buttonFit(kind,'',label)({});
  const suggestion=purpose(label);
  const pick=pool.includes(suggestion)?suggestion:pool[hash('press/'+seed)%pool.length];
  const config={...inputs,style:options.style??pick,seed};
  const {files,pair,name}=settings.buttonFiles(config);
  const index=pressBoard(config,options.style!==undefined);
  const folder=reserve(join('.taste-skill','button',config.style));
  for(const [key,value]of Object.entries({...files,'index.html':index}))writeNew(join(folder,key),value);
  return {folder:folder.replaceAll('\\','/'),seed,style:config.style,kind,name,pair,link:options.href!==undefined};
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))){
  try{
    const options=Object.fromEntries(['style','kind','href','color','paper','seed','suffix'].map(k=>[k,{type:'string'}]));
    const {positionals,values}=parseArgs({allowPositionals:true,options:{...options,json:{type:'boolean'}}});
    if(positionals.length!==1)throw Error('Give one action label in quotes. See button.mjs --help.');
    if(values.seed!==undefined){
      if(!/^\d+$/.test(values.seed))throw Error('Use a whole number for --seed.');
      values.seed=Number(values.seed);
    }
    const result=press(positionals[0],values);
    const {folder,style,seed,pair,link}=result;
    console.log(values.json?JSON.stringify(result):[
      folder+'/index.html   --style '+style+' --seed '+seed,
      'Use button.html with button.css. '+(link?'Check the destination.':'Connect the button to a command.'),
      (pair.adjusted?'Adjusted to ':'Using ')+pair.surface+' on '+pair.page+'. Text contrast '+pair.ratio+' to 1.'
    ].join('\n'));
  }catch(error){
    console.error(error.code?.startsWith('ERR_PARSE_ARGS')?'Check button.mjs --help for supported flags.':error.message);
    process.exitCode=1;
  }
}
