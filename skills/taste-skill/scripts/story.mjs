#!/usr/bin/env node
/*
  Plan a page or a task, with one optional transition. Node 22+, offline.
    node <skill>/scripts/story.mjs portfolio horizon --task built --seed 17
    node <skill>/scripts/story.mjs dashboard inline --task triage
  Supply the kind, style ID and optional task ID from style.mjs --json.
  Or add --story to a style.mjs draw to use the chosen task and seed.

  --notes file.txt  Replace the suggested sections with 1–18 local UTF-8 lines.
    Start with the opening. Use one short name | visible evidence per line.
    Keep the output private. These editing notes appear in the board and sequence.txt.
  --move reframe|slide|reveal|dock|stack|hinge|draw|orbit
  --carry  Add a scroll path between two site sections. Automatic for a few
    styles, e.g. sentence. See carry.html and use carry-template.html.
  --focus 63,22  Horizontal,vertical percentages from the top left of your art.
  --gsap  Reuse GSAP and ScrollTrigger if loaded by the host. Native fallback.
  --seed 0–4294967295 repeats the combinations. --json for a short record.

  Open the new .taste-skill/story/<id>/index.html locally. Edit and download
  a fresh ZIP. Images selected in the editor are previews only.
  Fill body.html and body.css after your opening. A dashboard has state notes
  instead. Add your art to transition.html. Set --shift-ratio for its proportions.
  Load transition.css and transition.js once. Keep the equivalent content outside.
  To unmount, send a taste:detach event to the data-taste-shift element.
*/
import './lib/help.mjs';
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writeNew } from './lib/files.mjs';
import { index } from './lib/style-catalogue.mjs';
import { reserve } from './lib/style-folders.mjs';
import { directions } from './direct.mjs';
import { route } from './lib/story-routes.mjs';
import { composition, patterns, pageFiles } from './lib/story-sequence.mjs';
import { moves, drivers, motionFiles } from './lib/story-shift.mjs';
import { carryScript, code } from './lib/carry.mjs';
import { sample } from './lib/carry-sample.mjs';
import { storyboard } from './lib/story-board.mjs';

export function notes(file) {
  const stat=lstatSync(file);
  if(!stat.isFile()||stat.size>32768) throw Error('Choose a local notes file under 32 KiB.');
  const raw=new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file));
  const lines=raw.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if(!lines.length||lines.length>18) throw Error('Give 1 to 18 lines of notes.');
  return lines.map((line,i)=>{
    const sep=line.indexOf('|');
    const label=line.slice(0,sep).trim(),proof=line.slice(sep+1).trim();
    if(sep<1||!label||label.length>70||!proof||proof.length>450||/[\x00-\x1f\x7f]/.test(line))
      throw Error('Use name | evidence on note '+(i+1)+' (up to 70 and 450 characters).');
    return {label,proof};
  });
}

export function plan(kind,id,options={}) {
  const row=index.get(id);
  if(!row||!row.kinds.includes(kind)) throw Error('Choose a compatible kind and style ID from style.mjs.');
  const ids=directions[kind].map(d=>d.id);
  if(kind==='place')ids.push('scale');
  const fit=ids.filter(key=>!row.tasks||row.tasks.includes(key));
  const {move=row.motion,focus=[63,22],gsap=false,seed=randomInt(2**32)}=options;
  const task=options.task??fit.find(k=>row.when?.includes(k))??(kind==='site'?'friction':fit.at(-1));
  if(!fit.includes(task)) throw Error('Choose a task from '+fit.join(', ')+'.');
  if(!Number.isInteger(seed)||seed<0||seed>4294967295) throw Error('Give a seed from 0 to 4294967295.');
  if(typeof move!=='string'||!Object.hasOwn(moves,move)||typeof gsap!=='boolean') throw Error('Check the motion options with --help.');
  if(!Array.isArray(focus)||focus.length!==2||!focus.every(n=>Number.isInteger(n)&&n>=0&&n<=100))
    throw Error('Use two whole percentages for --focus X,Y.');
  const parts=route(kind,task);
  const own=options.notes===undefined?null:notes(options.notes);
  const draft=own?own.map(({label,proof},i)=>{
    const filler=kind==='dashboard'?'state':['spread','detail','pair','wide'][i%4];
    const part=i===0?'open':kind!=='dashboard'&&i===own.length-1?'finish':
      (parts[i]&&parts[i].part!=='finish'?parts[i].part:filler);
    return {part,label,proof};
  }):parts;
  const steps=composition(draft,id,seed);
  const target=kind==='dashboard'?Math.min(steps.length-1,2):
    Math.max(0,steps.findIndex(s=>['edge','work','detail','pair'].includes(s.part)));
  const carry=options.carry??(!options.move&&kind!=='dashboard'&&
    ['cinema','feature','model-table','shelf-life','sentence','stage'].includes(id));
  if(typeof carry!=='boolean'||carry&&kind==='dashboard')throw Error('Use --carry on a site with two sections.');
  return {kind,id,task,seed,move,focus,gsap,steps,turn:row.turn,target,carry};
}

export function buildStory(kind,id,options={}) {
  const book=plan(kind,id,options);
  const body=pageFiles(book,patterns),shift=motionFiles(book,drivers);
  const data={
    'sequence.txt':body.text,
    ...(kind!=='dashboard'&&{'body.html':body.html,'body.css':body.css}),
    'transition.html':shift.html,'transition.css':shift.css,'transition.js':shift.js,
    ...(book.carry&&{...sample,'carry.js':carryScript(book.gsap,code)}),
    'index.html':storyboard(book)
  };
  const path=reserve(join('.taste-skill','story',book.id));
  for(const [name,content] of Object.entries(data))writeNew(join(path,name),content);
  return {
    folder:path.replaceAll('\\','/'),task:book.task,seed:book.seed,move:book.move,steps:book.steps.length,
    cue:(kind==='dashboard'?'Check the task states.':'Adapt body.html and body.css.')+
      (book.carry?' Move the subject into the next example. Use carry-template.html, carry.css and carry.js.':
      ' '+moves[book.move][2]+' See transition.html.')
  };
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))){
  try{
    const flags=['json','gsap','carry'];
    const strings=['notes','focus','seed','task','move'];
    const {positionals,values}=parseArgs({
      allowPositionals:true,options:Object.fromEntries([...flags,...strings].map(k=>[k,{type:flags.includes(k)?'boolean':'string'}]))
    });
    if(positionals.length!==2)throw Error('Use story.mjs <kind> <style ID>. See --help.');
    if(values.seed!==undefined){
      if(!/^\d+$/.test(values.seed))throw Error('Use a whole number for --seed.');
      values.seed=Number(values.seed);
    }
    if(values.focus!==undefined){
      if(!/^\d{1,3},\d{1,3}$/.test(values.focus))throw Error('Use --focus X,Y.');
      values.focus=values.focus.split(',').map(Number);
    }
    const result=buildStory(...positionals,values);
    console.log(values.json?JSON.stringify(result):[
      result.folder+'/index.html   '+result.task+'   --seed '+result.seed,
      'Read sequence.txt. '+result.cue
    ].join('\n'));
  }catch(e){
    console.error(e.code?.startsWith('ERR_PARSE_ARGS')?'Check the options with story.mjs --help.':e.message);
    process.exitCode=2;
  }
}
