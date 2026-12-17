#!/usr/bin/env node
/*
  Try page colors from a trusted local picture. Node 22+ and Chrome or Edge.
    node <skill>/scripts/paint.mjs photo.jpg --mode field --title "Canopy"
  --mode paper|shadow|wash|field|edge|reverse (default field)
  --title short preview text. Do not include private information.
  --name short folder name (default study)
  --json prints the starting colors, sample positions and solid contrast ratios

  Use one JPEG, PNG, WebP or AVIF up to 12 MiB and 50 MP. No network.
  Open .taste-skill/paint/<name>/index.html. It contains a re-encoded preview.
  Pick a detail, change the color role, then save the CSS. Starting values in
  palette.css and colors.json stay intact. Check text over photos separately.
  For a new composition, style.mjs --start --image photo.jpg samples the
  chosen picture without saving a preview. See style.mjs --help.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { writeFile, writeJson } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { pictureLab, picture } from './lib/style-picture.mjs';
import { paintTools } from './lib/paint-engine.mjs';
import { inspectPaint } from './lib/paint-source.mjs';
import { roles } from './lib/paint-roles.mjs';
import { colorCSS } from './lib/paint-css.mjs';
import { paintBoard } from './lib/paint-board.mjs';

async function run() {
  const { values, positionals } = parseArgs({ allowPositionals:true, options:{
    name:{type:'string',default:'study'}, title:{type:'string',default:'Color study'},
    mode:{type:'string',default:'field'}, json:{type:'boolean'}
  }});
  const { name, title, mode, json } = values;
  if(positionals.length!==1)throw Error('Use one local image. See --help.');
  const { file }=picture(positionals[0]);
  if(!Object.hasOwn(roles,mode))throw Error('Choose a color role from '+Object.keys(roles).join(', ')+'.');
  if(!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name))throw Error('Give --name a short plain folder name.');
  if(!title.trim()||title.length>52||/[\0-\x1f\x7f]/.test(title))throw Error('Give --title up to 52 characters on one line.');
  const {samples,still}=await pictureLab((tab,read)=>inspectPaint(tab,read,file));
  const result=paintTools().palette(samples,mode);
  const html=paintBoard({samples,mode,title:title.trim(),src:still.src});
  const folder=reserve('.taste-skill/paint/'+name);
  const report={format:'taste-paint/1',folder,original:still.original,samples,...result};
  writeFile(folder+'/index.html',html);
  writeFile(folder+'/palette.css',colorCSS(result.colors));
  writeJson(folder+'/colors.json',report);
  if(json)return console.log(JSON.stringify(report));
  console.log('Open '+folder+'/index.html. Starting pair in palette.css.');
  console.log(roles[mode]);
  console.log('Text, accent and next section on solid backgrounds · '+result.ratios.join(' / '));
}

try { await run(); }
catch (err) {
  console.error('paint: '+(err.code?.startsWith('ERR_PARSE_ARGS')?'Check --help for supported flags.':err.message));
  process.exitCode=1;
}
