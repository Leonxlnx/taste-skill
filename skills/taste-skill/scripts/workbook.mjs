#!/usr/bin/env node
/*
  Usage: node workbook.mjs <kind> brief.json [--image view.webp] [--seed 17 | --replay pick.json] [--json]
         node workbook.mjs --inspect <entry-id>
         node workbook.mjs --roles [--json]
         node workbook.mjs --components | --component <name>
         node workbook.mjs --transitions [--json] | --transition <name>
         node workbook.mjs --scenes [--find "task"] [--json] | --scene <name>
         node workbook.mjs --find "copy link" [--event act] [--json]
         node workbook.mjs --track <motion-id>
         node workbook.mjs --library

  Kinds: site, software, product, portfolio, place, dashboard.
  Write a small JSON file in your project. Use project data you may store locally.
    {"offer":"...","reader":"...","action":"...","proof":"...","title":"...",
     "media":"ui","views":1,"motion":"normal","sections":[["feature","..."]]}
  Each section is [role, decision, optional media, optional view count].
  Optional carry: [subject, first row, next row, ...] in increasing order. Row 0 is the opening.
  The opening is automatic. Name the last useful view with a final ["end", decision, media, views].
  An end can be the last carry row. Omit for a plain footer. Dashboards have no end row.
  Use --roles to see the available section libraries. Choose by the decision in each part. Use faq only for a requested FAQ.
  Put a one-off condition beside the choice it affects.
  Media: ui, photo, work, data, film, model, type (no asset). Motion: still, calm, normal, showcase.
  Optional voice: quiet, open, printed, sharp, technical. Set "brand":true to retain existing styles.
  For an existing palette give "colors" with paper, ink and accent.
  For a new one use --image or "swatch" with one #RRGGBB color from the subject.
  Only use one source. An optional colors.dark boolean can constrain a swatch.

  Produces a new .taste-skill/workbook folder per run. --json previews without reserving
  a folder or updating history. --replay uses a saved selection. --seed still considers
  recent choices. TASTE_SKILL_RECENT=off disables the short local history of catalog hashes.
  Repeat --image for up to eight views of one subject. Use trusted local JPEG, PNG, AVIF or WebP files up to 12 MiB each.
  Only this option needs local Chromium. With --replay supply the same material.
  --components lists actions. --component <name> exports a working local example.
  --transitions lists reusable behaviors for existing views, with --transition <name> to export one.
  --scenes pairs React interactions with the material each one needs.
  --scene <name> exports one React source example. Supply your own media.
  --find returns up to three motion ideas without changing a project.
  --track exports a single self-contained module for an explicit motion ID.
  --library builds a searchable offline catalog with interactive previews.
  No API key or network required. See assets/workbook/README.md.
*/
import './lib/help.mjs'
import { parseArgs } from 'node:util'
import { randomInt } from 'node:crypto'
import { lstatSync, readFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { writeNew } from './lib/files.mjs'
import { reserve } from './lib/style-folders.mjs'
import { readBrief } from '../assets/workbook/brief.mjs'
import { inspect } from '../assets/workbook/catalog.mjs'
import { blueprint } from '../assets/workbook/guide.mjs'
import { recentDraw } from '../assets/workbook/memory.mjs'
import { plan } from '../assets/workbook/plan.mjs'

function json(file) {
  if(typeof file!=='string'||extname(file).toLowerCase()!=='.json'||/^[/\\]{2}|:\/\/|:(?![/\\])/.test(file))
    throw Error('Name one local JSON file.')
  const stat=lstatSync(resolve(file),{throwIfNoEntry:false})
  if(!stat?.isFile()||!stat.size||stat.size>65536)throw Error('Use a regular JSON file up to 64 KiB.')
  try {return JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))}
  catch {throw Error('Check the JSON syntax of the local input.')}
}
async function run(){
  const {values:v,positionals:args}=parseArgs({allowPositionals:true,options:{
    roles:{type:'boolean'},find:{type:'string'},event:{type:'string'},track:{type:'string'},
    transition:{type:'string'},transitions:{type:'boolean'},
    scene:{type:'string'},scenes:{type:'boolean'},component:{type:'string'},components:{type:'boolean'},image:{type:'string',multiple:true},inspect:{type:'string'},library:{type:'boolean'},seed:{type:'string'},replay:{type:'string'},json:{type:'boolean'}
  }})
  if(v.transitions||v.transition!==undefined){
    const {transitions,exportTransition}=await import('../assets/workbook/transitions.mjs')
    if(v.transitions&&!args.length&&Object.keys(v).every(k=>k==='transitions'||k==='json'))
      return console.log(v.json?JSON.stringify(transitions(),null,2):transitions().map(({name,action,needs})=>name+'   '+action+'   '+needs).join('\n'))
    if(v.transition===undefined||args.length||Object.keys(v).length!==1)
      throw Error('Use --transitions with optional --json or --transition <name> alone.')
    return console.log(exportTransition(v.transition))
  }
  if(v.roles){
    if(args.length||Object.keys(v).some(k=>k!=='roles'&&k!=='json'))throw Error('Use --roles with optional --json.')
    const {catalog}=await import('../assets/workbook/catalog.mjs')
    const {section}=await import('../assets/workbook/sections.mjs')
    const rows=Object.entries(catalog().layouts).map(([key,list])=>({
      role:key==='help'?'faq':key,
      layouts:list.length,
      title:section(key)?.title??({hero:'Automatic opening',help:'Requested FAQ',end:'Closing and footer',proof:'Evidence',visit:'Plan a visit',people:'Team',action:'Call to action'})[key]??key
    }))
    return console.log(v.json?JSON.stringify(rows,null,2):rows.map(t=>t.role+'   '+t.layouts+'   '+t.title).join('\n'))
  }
  if(v.scenes&&v.find!==undefined){
    if(args.length||Object.keys(v).some(k=>!['scenes','find','json'].includes(k)))
      throw Error('Use --scenes --find "interaction" with optional --json.')
    const {findScenes,prompts}=await import('../assets/workbook/scene-search.mjs')
    const hits=findScenes(v.find)
    return console.log(v.json?JSON.stringify(hits,null,2):prompts(hits))
  }
  if(v.find!==undefined||v.event!==undefined||v.track!==undefined){
    const {search,describe,exportTrack}=await import('../assets/workbook/motion-search.mjs')
    if(v.track!==undefined){
      if(args.length||Object.keys(v).length!==1)throw Error('Use --track with a motion ID alone.')
      return console.log(exportTrack(v.track))
    }
    if(v.find===undefined||args.length||Object.keys(v).some(k=>!['find','event','json'].includes(k)))
      throw Error('Use --find "interaction" with optional --event and --json.')
    const hits=search(v.find,v.event)
    return console.log(v.json?JSON.stringify(hits,null,2):describe(hits))
  }
  if(v.scenes||v.scene!==undefined){
    if(v.scenes&&args.length===0&&Object.keys(v).every(k=>k==='scenes'||k==='json')){
      const {scenes}=await import('../assets/workbook/scenes.mjs')
      return console.log(v.json?JSON.stringify(scenes(),null,2):scenes().map(({name,action,needs})=>name+'   '+action+'   '+needs).join('\n'))
    }
    if(v.scene===undefined||args.length||Object.keys(v).length!==1)
      throw Error('Use --scenes with optional --json or --scene <name> alone.')
    const {exportScene}=await import('../assets/workbook/scene-files.mjs')
    return console.log(exportScene(v.scene))
  }
  if(v.components||v.component!==undefined) {
    if(args.length||Object.keys(v).length!==1)throw Error('Use --components or --component <name> alone.')
    if(v.components){
      const {components}=await import('../assets/workbook/components.mjs')
      return console.log(components().map(({name,summary})=>name+'   '+summary).join('\n'))
    }
    const {example}=await import('../assets/workbook/examples.mjs')
    return console.log(example(v.component))
  }
  if(v.inspect!==undefined||v.library){
    if(args.length||Object.keys(v).length!==1)throw Error('Use --inspect <id> or --library alone.')
    if(!v.library)return console.log(JSON.stringify(inspect(v.inspect),null,2))
    const {library}=await import('../assets/workbook/library.mjs')
    return console.log(library())
  }
  if(args.length!==2)throw Error('Use node workbook.mjs <kind> brief.json. See --help.')
  if(v.seed!==undefined&&(v.replay!==undefined||!/^(0|[1-9]\d{0,9})$/.test(v.seed)))
    throw Error('Use --replay pick.json or --seed with a single unsigned 32-bit integer.')
  const [kind,file]=args
  let brief=readBrief(kind,json(file))
  const replay=v.replay===undefined?undefined:json(v.replay)
  if(v.replay!==undefined&&(!replay||typeof replay!=='object'))throw Error('Invalid workbook ticket.')
  if(v.image!==undefined) {
    const {fromPicture}=await import('../assets/workbook/surface.mjs')
    brief=await fromPicture(brief,v.image)
  }
  const seed=v.seed===undefined?randomInt(0x100000000):Number(v.seed)
  const selection=recentDraw(kind,!v.json&&!replay,recent=>plan(brief,{seed,recent,replay}))
  const {css,html,otherCover,proof,palette,effects,disclosures,response,pieces,travel,scene}=blueprint(brief,selection)
  if(v.json)return console.log(JSON.stringify({ticket:selection.ticket,palette,fit:proof?.fit,response,pieces,scene},null,2))
  const folder=reserve('.taste-skill/workbook')
  const add=(name,data)=>writeNew(folder+'/'+name,data)
  const extra=(name,dir='')=>add(name,readFileSync(new URL('../assets/workbook/'+dir+name,import.meta.url)))
  add('pick.json',JSON.stringify(selection.ticket,null,2)+'\n')
  add('plan.txt',response)
  add('layout.html',html)
  if(otherCover)add('other-cover.html',otherCover)
  add('page.css',css)
  if(proof?.license)add('OFL.txt',proof.license+'\n')
  if(travel){
    for(const name of ['travel.mjs','travel.md','travel.d.mts'])extra(name)
  }
  if(effects.length){
    extra('timeline.mjs')
    extra('timeline.d.mts')
    add('selected.json',JSON.stringify(effects,null,2)+'\n')
  }
  if(pieces.length){
    const {attach}=await import('../assets/workbook/examples.mjs')
    for(const {name}of pieces)attach(folder+'/'+name,name)
  }
  if(disclosures){
    extra('disclosure.mjs','disclose/')
    extra('disclosure.d.mts','disclose/')
    extra('disclosure.css','disclose/')
  }
  console.log(folder+'/plan.txt\n'+response)
}
run().catch(e=>{console.error('workbook: '+e.message);process.exitCode=1})
