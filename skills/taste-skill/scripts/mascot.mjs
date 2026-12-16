#!/usr/bin/env node
/*
  Draw a reaction for a real control. Node 22+. No network or dependencies.
    node <skill>/scripts/mascot.mjs
    node <skill>/scripts/mascot.mjs --from atlas,moth --rive --tap
    node <skill>/scripts/mascot.mjs --drawing my-art.json --rive

  With no flags, list six drawings and the actions they fit.
  --from one ID or a comma-separated shortlist. Use --seed 0–4294967295 to replay.
  --drawing your own local drawing JSON (up to 96 KiB) in place of --from.
  --colors replace leading inks in order, e.g. 142c25,ffdf95
  --name set a short output folder name
  --rive add an editable scene.rml and rive.yaml in rive/. Your app sets
    Control.selected. Add --tap for a standalone click toggle instead.
  --json print a machine-readable list or report

  Open .taste-skill/mascot/<name>/index.html to edit colors, poses and timing.
  Try example.html. Keep the SVG inline and read use.txt to connect
  the character to the real action. The example uses its own local selection.
  More in subskills/character/drawing.md.
*/
import './lib/help.mjs';
import { randomInt } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { ranked } from './lib/style-random.mjs';
import { drawings } from './lib/mascot-routes.mjs';
import { rig, checkArt } from './lib/mascot-rig.mjs';
import { contour, project } from './lib/mascot-rive.mjs';
import { studio } from './lib/mascot-studio.mjs';
import { signature, sampleScript, webFiles } from './lib/mascot-stage.mjs';

function readDrawing(name) {
  try {
    if (!/\.json$/i.test(name) || name.includes('://') || /^[/\\]{2}/.test(name)) throw Error();
    const file = resolve(name);
    const stat = lstatSync(file);
    if (!stat.isFile() || !stat.size || stat.size > 98304) throw Error();
    const text = new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file));
    return JSON.parse(text);
  } catch {
    throw Error('Open a local drawing JSON file up to 96 KiB.');
  }
}

function run() {
  const { values } = parseArgs({options:{
    from:{type:'string'}, drawing:{type:'string'}, colors:{type:'string'}, name:{type:'string'},
    seed:{type:'string'}, rive:{type:'boolean'}, tap:{type:'boolean'}, json:{type:'boolean'}
  }});
  const { from, drawing, colors, name, rive, tap, json } = values;
  const bank = drawings();
  if (Object.keys(values).every(key=>key==='json')) {
    const list = bank.map(({art:{id,name,colors},use})=>({id,name,colors,use}));
    console.log(json ? JSON.stringify(list) : list.map(item=>item.id.padEnd(10)+item.use).join('\n'));
    return;
  }
  if ((from===undefined)===(drawing===undefined)) throw Error('Choose --from or --drawing. See --help.');
  if (tap && !rive) throw Error('Use --tap with --rive.');
  if (name!==undefined && (!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name) || /^(con|nul|aux|prn|com\d|lpt\d)$/i.test(name)))
    throw Error('Give --name a short plain folder name.');
  let entry, seed;
  if (drawing!==undefined) {
    if (values.seed!==undefined) throw Error('Use --seed with --from.');
    entry={art:readDrawing(drawing),use:'Your own drawing. Check the corners as the joints move.'};
    bank.push(entry);
  } else {
    const ids=from.split(',').map(id=>id.trim());
    const pool=bank.filter(item=>ids.includes(item.art.id));
    if (pool.length!==ids.length) throw Error('Give one or more distinct IDs from the list.');
    if (values.seed!==undefined && (!/^\d+$/.test(values.seed)||+values.seed>0xffffffff))
      throw Error('Use a whole --seed from 0 to 4294967295.');
    seed=values.seed===undefined ? randomInt(2**32) : +values.seed;
    [entry]=ranked(pool,seed,item=>item.art.id);
  }
  const art=checkArt(entry.art,contour);
  if (colors!==undefined) {
    const palette=colors.split(',').map(c=>'#'+c.trim().replace(/^#/,''));
    if (palette.length>art.colors.length) throw Error('Give up to '+art.colors.length+' inks for this drawing.');
    art.colors.splice(0,palette.length,...palette);
    checkArt(art,contour);
  }
  const file=JSON.stringify(art);
  if (Buffer.byteLength(file)>98304) throw Error('Keep the exported drawing within 96 KiB.');
  const web=webFiles(art,signature(sampleScript(art)));
  const files={'index.html':studio(bank,bank.indexOf(entry)),'drawing.json':file,...web};
  if (rive) for (const [k,v] of Object.entries(project(art,!!tap))) files['rive/'+k]=v;
  const folder=reserve('.taste-skill/mascot/'+(name??art.id));
  for (const [key,data] of Object.entries(files)) writeNew(folder+'/'+key,data);
  const {groups,stops}=rig(art);
  const info={format:'taste-mascot/1',id:art.id,seed,folder,files:Object.keys(files),
    joints:groups.length,stops,rive:rive?(tap?'toggle':'host'):false};
  if (json) return console.log(JSON.stringify(info));
  console.log(art.name+' · '+entry.use);
  console.log('Edit '+folder+'/index.html. Try example.html. See use.txt to connect the action.');
  if (seed!==undefined) console.log('Draw again with --seed '+seed+' and the same shortlist.');
  if (rive) console.log(tap?'Rive source in rive/. Click to toggle.':'Rive source in rive/. Set Control.selected from your app.');
}

try { run(); }
catch (err) {
  console.error('mascot: '+(err.code?.startsWith('ERR_PARSE_ARGS')?'Check --help for supported flags.':err.message));
  process.exitCode=1;
}
