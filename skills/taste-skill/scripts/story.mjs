#!/usr/bin/env node
/*
  Node 22+. Also via style.mjs --story.
    node <skill>/scripts/story.mjs portfolio horizon --task built --seed 17
    node <skill>/scripts/story.mjs dashboard inline --task triage
  --notes file.txt 1–18 UTF-8 lines, name | evidence, opening first.
    Keep index.html and sequence.txt private.
  --surface canopy|window|beam|pool|ridge|crossing|shore|off   See surface.html.
  --chapter reel|prints|drift|track|transfer|album|drawer|arc|intertitle|dial|field|passage|planes|register|frieze|cutaway|off
  --scene pairing|arch|mapfold|curtain|expand|panes|loupe|halftone|fold|cut|wall|ripple
    2–12 stills for cut, 3–12 for wall.
  --carry  See carry.html. Fill carry-template.html.
  --move reframe|slide|reveal|dock|stack|hinge|draw|orbit
  --focus 63,22  x,y % from top left.
  --gsap  Reuse GSAP and ScrollTrigger.
  --seed 0–4294967295 repeats. --json for paths.

  Edit .taste-skill/story/<id>/index.html. ZIP omits photos.
  Fill body.html and body.css or use dashboard notes.
  Set art and --shift-ratio in transition.html. Link CSS and JS once.
  Keep text outside. Send taste:detach to data-taste-shift before removal.
*/
import './lib/help.mjs';
import { colorCSS } from './lib/paint-css.mjs';
import { pageAction } from './lib/page-action.mjs';
import { expressive, series } from './lib/series.mjs';
import { replay } from './lib/progression.mjs';
import { stageFiles } from './lib/stage.mjs';
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writeNew } from './lib/files.mjs';
import { index } from './lib/style-catalogue.mjs';
import { reserve } from './lib/style-folders.mjs';
import { directions, intent } from './direct.mjs';
import { artBrief } from './lib/art-brief.mjs';
import { develop } from './lib/evidence.mjs';
import { releaseStudies } from './lib/rollout.mjs';
import { route } from './lib/story-routes.mjs';
import { assemble } from './lib/assembly.mjs';
import { composition, patterns } from './lib/story-sequence.mjs';
import { moves, drivers, motionFiles } from './lib/story-shift.mjs';
import { carryScript, code } from './lib/carry.mjs';
import { sample } from './lib/carry-sample.mjs';
import { selectEnding, endLayout } from './lib/end-layout.mjs';
import { sceneStep, sceneFiles } from './lib/scene.mjs';
import { pairChapters, chapterFiles } from './lib/chapter.mjs';
import { lightPlan, surfaceFiles } from './lib/surface.mjs';
import { storyboard } from './lib/story-board.mjs';
import { setPrint } from './lib/set-print.mjs';
import { featureGrid } from './lib/bento-grid.mjs';
import { ground } from './lib/grounds.mjs';
import { detailFiles } from './lib/photo-link.mjs';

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
  if(!row||!row.kinds.includes(kind)) throw Error('Check kind and ID in style.mjs.');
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
  // Topic matching drops exclusions. Keep a request for a still page
  // before that pass, without mistaking "no motion blur" for a ban.
  const calm=options.pace==='calm';
  const still=calm||options.pace==='still'||kind!=='dashboard'&&!options.move&&!options.carry&&
    [options.chapter,options.autoScene?null:options.scene,options.surface].every(v=>!v||v==='off'||v==='auto')&&
    /\b(?:(?:no|without|avoid|do not use|skip) (?:any )?(?:motion|animations?|transitions?)|(?:keine?|ohne) (?:bewegung|animation(?:en)?|übergänge))(?:[ .,]*$|[.,!;\n]| (?:at all|please|on (?:this|the) (?:page|site)|bitte)\b)/i.test(options.summary);
  if(still)options={...options,scene:'off',chapter:'off',carry:false,artSet:true,surface:'off'};
  const summary=intent(options.summary??'');
  const path=!own&&develop(kind,summary,seed,options.drawn,draft,options.views,task,
    !still&&expressive(options)?p=>replay(p,seed):undefined);
  // Keep the drawn action in the preview, sequence and CLI. Only library
  // text belongs in the editor. A still page keeps the neutral summary.
  if(path?.key==='release'&&options.scene!=='off'&&releaseStudies.includes(options.study))path.turn=options.study;
  const steps=composition(path?.steps??draft,id,seed);
  const target=kind==='dashboard'?Math.min(steps.length-1,2):
    Math.max(0,steps.findIndex(s=>['edge','work','detail','pair'].includes(s.part)));
  const scene=options.scene!==undefined&&sceneStep(kind,steps,{...options,id,task,seed,summary});
  const carry=options.carry??(!scene&&!options.move&&kind!=='dashboard'&&
    ['cinema','feature','model-table','shelf-life','sentence','stage'].includes(id));
  if(typeof carry!=='boolean'||carry&&kind==='dashboard')throw Error('Use --carry on a site with two sections.');
  const book={kind,id,task,seed,move,focus,gsap,steps,...(own&&{custom:true}),turn:path?.turn??row.turn,target,carry,...scene};
  if(still)book.still=true;
  if(calm)book.calm=true;
  Object.assign(book,pairChapters(book,{...options,summary,multiple:row.multiple}),lightPlan(book,{...options,summary}));
  if((book.ink||steps[book.target]?.linked)&&options.carry===undefined)book.carry=false;
  Object.assign(book,artBrief(book,path?.key,options));
  const ending=selectEnding(book,{...options,summary});
  if(ending)book.ending=ending;
  featureGrid(book,summary,options.summary,options.drawn);
  return book;
}

export function buildStory(kind,id,options={}) {
  const book=plan(kind,id,options);
  book.series=series(book,options);
  if(!book.custom&&kind!=='dashboard')book.action=pageAction(options.actionId,options.specimen)?.pageAction;
  // A suggested print or UI identity already has two contrast-checked
  // pairs. Reuse those even when no photo supplied a measured palette.
  book.ground=options.tone&&!options.palette&&kind!=='dashboard' ? {
    hint:'If unbranded, put .ts-tone around the page. Keep --mark for the same action throughout.',
    css:colorCSS(options.tone,'.ts-tone')
  } : ground(options,kind);
  const shift=motionFiles(book,drivers);
  const pool=book.sceneViews??options.views??options.pool;
  const detail=!book.still&&detailFiles(kind,options);
  const layout={...stageFiles(book.series),...detail,...setPrint(book),...(book.scene&&sceneFiles(book.scene,pool,undefined,book.seed)),
    ...(book.chapter&&chapterFiles(book.chapter,kind,book.seed)),...(book.surface&&surfaceFiles(book.surface,book.seed))};
  // A full installation can use an alternate set of compatible grids.
  // Limit it to this book so the editor and export agree across replays.
  const table=options.pages?.(book,patterns,options)??patterns;
  const body=assemble(book,table,layout);
  Object.assign(layout,body.updated);
  const data={
    ...layout,
    'sequence.txt':body.text,
    ...(kind!=='dashboard'&&{'body.html':body.html,'body.css':body.css}),
    'transition.html':shift.html,'transition.css':shift.css,'transition.js':shift.js,
    ...(book.carry&&{...sample,'carry.js':carryScript(book.gsap,code)}),
    'index.html':storyboard(book,layout,table)
  };
  // The editor and its downloaded ZIP retain the sample. Only the local preview gets pixels.
  if(book.scene&&options.stills)
    data['scene.html']=sceneFiles(book.scene,pool,options.stills,book.seed)['scene.html'];
  if(book.chapter||book.series?.show)options.bindings?.(data,book);
  const path=reserve(join('.taste-skill','story',book.id));
  for(const [name,content] of Object.entries(data))writeNew(join(path,name),content);
  return {
    ...(book.turn!==index.get(id).turn&&{through:book.turn}),
    folder:path.replaceAll('\\','/'),task:book.task,seed:book.seed,move:book.move,steps:book.steps.length,
    ...(book.motif&&{motif:book.motif}),
    ...(book.series&&{edition:book.series.name}),
    ...(book.ground&&{ground:book.ground.hint}),
    ...(book.ending&&{ending:book.ending}),
    ...(book.scene&&{scene:book.scene}),
    ...(book.chapter&&{chapter:book.chapter}),...(book.surface&&{surface:book.surface}),
    cue:kind==='dashboard'?'Test the states.':
      (book.ending&&!layout['print.js']?'Plan the footer with the opening. '+endLayout(book.ending)[3]+' ':'')+
      (book.series?.show?'Start in sequence.txt and stage.html. ':'')+
      'Adapt body.html and body.css once. '+(body.preview.length?'Reading order. Keep visible headings where needed.\n'+body.preview.join('\n')+'\n':'')+(book.steps.some(s=>s.tiles)?'Bento inside. Fit with bento.mjs. ':'')+(book.chapter?book.thread+' ':'')+
      (book.inset?book.inset+' ':book.closing?book.closing+' ':'')+
      (book.calm?'Only animate replies to input.':book.still?'Keep the page still.':book.scene?'Preview '+book.scene+(options.stills?' in private scene.html.':' in scene.html.')+
      (book.target?'':' Add scene-template.html at the opening.'):
      book.carry?'Use carry-template.html, carry.css and carry.js.':
      book.ink||book.steps[book.target]?.linked?'See chapter.html.':moves[book.move][2]+' See transition.html.')+
      (layout['print.js']?' Try your own lineup in print.html.':'')+
      (detail?' For linked photos see via.js.':'')
  };
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))){
  try{
    const flags=['json','gsap','carry'];
    const strings=['notes','focus','seed','task','move','scene','chapter','surface'];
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
