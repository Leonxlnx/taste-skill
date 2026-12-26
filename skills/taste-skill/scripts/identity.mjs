#!/usr/bin/env node
/*
  Compare a brand at three distances, offline. Node 22+.
    node <skill>/scripts/identity.mjs words.json
    node <skill>/scripts/identity.mjs words.json --image work.webp --embed
  words.json contains real, public copy. JSON is data, never code.
    {"brand":"North","title":"Hear the whole concert","heading":"Pick a seat",
     "body":"Compare a recording from the stalls with one from the balcony.",
     "action":"Listen","paper":"#fffaf2","ink":"#191411","accent":"#ff6817"}
  Supply all five text fields. Colors are optional (#rgb or #rrggbb). Add
  "alt" for your second ground, "family" to keep a project font, "lang" for
  language, "voice" to favor technical, open, printed, sharp or quiet type.
  Add "seed":7 or another nonnegative integer for a fresh set of trials.
  Optional --image is one local, public JPEG, WebP, PNG or AVIF. It needs
  Chrome or Edge. It supplies colors if missing. Only --embed includes
  a preview and the focal crop in proof.html. Add "focus":[x,y] in percent.
  Without existing colors or imagery, try --studio product-7 or use the
  --studio code from style.mjs. Supplied colors or image take precedence.
  For an open --studio brief, start.css loads one matching type and color pair.
  Use --screen to keep a full app shot in view. Verify key UI at its real size.
  Three folders under a new .taste-skill/identity/trial. Take the type and
  color CSS from ONE folder, with OFL.txt. Supply any custom font separately.
  Proof layouts are for comparison only. --json prints the paths and settings.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { lstatSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { readWords, makeIdentity } from '../assets/identity/build.mjs';

try {
  const { values, positionals } = parseArgs({allowPositionals:true,options:{
    studio:{type:'string'}, json:{type:'boolean'}, image:{type:'string'}, embed:{type:'boolean'}, screen:{type:'boolean'}
  }});
  const file=positionals[0];
  if (positionals.length!==1 || extname(file).toLowerCase()!=='.json' ||
      /^[/\\]{2}|:\/\/|:(?![/\\])/.test(file))
    throw Error('Name one local words.json file.');
  const stat=lstatSync(resolve(file),{throwIfNoEntry:false});
  if (!stat?.isFile() || !stat.size || stat.size>16*1024)
    throw Error('Use a regular JSON file up to 16 KiB.');
  let data;
  try { data=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,'')); }
  catch { throw Error('Check the JSON in your copy file.'); }
  const input=readWords(data);
  const { image, embed, screen, studio:study }=values;
  if(study!==undefined){
    const {code}=await import('../assets/identity/studio.mjs');
    code(study);
  }
  if (!image && (image!==undefined || embed || screen || input.focus))
    throw Error('Use --image with --embed, --screen or focus.');
  if (!embed && (screen || input.focus))
    throw Error('Use --embed with --screen or focus.');
  let samples, still;
  if (image) {
    const { picture, pictureLab }=await import('./lib/style-picture.mjs');
    const { inspectPaint }=await import('./lib/paint-source.mjs');
    const {file}=picture(image);
    const result=await pictureLab((tab,read)=>inspectPaint(tab,read,file));
    samples=result.samples;
    if (embed) still=result.still;
  }
  const {files,settings,notes,start}=makeIdentity(input,{samples,still,screen,study});
  const folder=reserve('.taste-skill/identity/trial');
  for(const [name,value] of Object.entries(files)) writeNew(folder+'/'+name,value);
  if(values.json) console.log(JSON.stringify({folder,settings,notes,start}));
  else {
    console.log(folder+'/proof.html');
    if(start) console.log('Use '+folder+'/start.css.'+(files[start+'/OFL.txt']?' Keep '+start+'/OFL.txt.':'')+' Apply .ts-pigment to the page. Keep the weight and spacing in the file. Compare the others if the work or wording does not fit.');
    const order=start ? [settings.find(s=>s.key===start),...settings.filter(s=>s.key!==start)] : settings;
    for (const {key,head,body,paper,ink,accent,direction,inverse} of order) {
      console.log(key+'   '+head+' / '+body+'   '+ink+' on '+paper+'   action '+accent);
      if(direction) console.log('  '+direction+' Use .ts-inverse for the '+inverse+'.');
    }
    for(const note of notes)console.log(note);
  }
} catch (error) {
  console.error('identity: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check --help.':error.message));
  process.exitCode=1;
}
