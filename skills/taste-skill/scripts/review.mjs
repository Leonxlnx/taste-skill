#!/usr/bin/env node
/*
  Follow a working page from a cold start to the last screen.
    node <skill>/scripts/review.mjs http://127.0.0.1:3000/ --out NEW_FOLDER
      [--kept taste-studies.md | --expect N28,T031] [--focused] [--advisory] [--compact]
      [--selectors chapters.json] [--title h1] [--action "[data-primary]"]
      [--subject "#hero-photo"] [--ink] [--json] [--outcomes results.json]
  --compact repeats both visits at the same widths with less vertical space.
  --outcomes checks observations from your own local action tests. See references/outcomes.md.
  Node 22+ and local Chrome, Edge or Chromium. Trusted loopback builds only.
  Writes private local images, index.html and report.json in a fresh directory.
  --focused is for a single tool or a short task. --advisory relaxes the
  motion-density hints. Test the actual visitor action separately.
*/
import './lib/help.mjs'
import {readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {pathToFileURL} from 'node:url'
import {lockDir,writeNew} from './lib/files.mjs'
import {inspectArrival} from './arrival.mjs'
import {inspectDepth} from './depth.mjs'
import {inspectVisits,localUrl} from './sequence.mjs'
import {pageFor} from './lib/review-page.mjs'
import {checkOutcomes} from './lib/outcomes.mjs'

const read=file=>readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const catalog=new Map(JSON.parse(read(new URL('../assets/collection/parts.json',import.meta.url))).map(
 ({code,name,type,site})=>[code,{code,name,type,site}]))
export function expectedCodes({kept,expect}={}){
 if(kept!==undefined&&expect!==undefined)throw Error('Use either --kept or --expect.')
 if(kept===undefined&&expect===undefined)return []
 let line=expect
 if(kept!==undefined){
   const lines=read(kept).split(/\r?\n/,3)
   if(lines[0]!=='# Taste studies'||lines[1]!==''||!lines[2])throw Error('Use the saved list from the study board.')
   line=lines[2]
 }
 const ids=[...new Set(line.split(',').map(s=>s.trim().toUpperCase()))]
 if(ids.length>64||ids.some(s=>!catalog.has(s)))throw Error('Use 1–64 collection IDs, for example M19,T031.')
 return ids
}
// A tag, a visible result and a changing result are separate observations.
// A tag absent during the basic scroll could require a click to become visible.
export function compareStudies(codes,views){
 const present=new Set(views.flatMap(v=>v.result.map(t=>t.code)))
 const ids=[...new Set([...codes,...present])]
 return ids.map(code=>{
   const counts=views.map(v=>{
     const sample=v.result.filter(t=>t.code===code),seen=sample.filter(t=>t.confirmed)
     const changed=seen.some(t=>t.changed>=2)
     return {width:v.width,height:v.height,reduced:v.reduced,found:sample.length,visible:seen.length,
       state:changed?'change':seen.length?'visible':sample.length?'check':'absent',
       chapters:[...new Set(seen.map(t=>t.chapter))]}
   })
   const normal=counts.filter(v=>!v.reduced),expected=codes.includes(code)
   return {...(catalog.get(code)||{code,name:'Page marker'}),expected,counts,
     check:expected&&(!normal.length||normal.some(v=>!v.visible))}
 })
}
// Compare identical widths in separate normal-motion visits. A changed
// chapter, a held frame or a missing tag merits inspection, never a quota.
export function compareHeights(visits){
 const normal=visits.filter(v=>!v.reduced&&v.height>0)
 const notes=[]
 for(const small of normal){
  const tall=normal.filter(v=>v.width===small.width&&v.height>small.height)
    .sort((a,b)=>b.height-a.height)[0]
  if(!tall)continue
  for(const a of tall.result){
   if(!a.confirmed||a.changed<2)continue
   const other=small.result.filter(b=>b.code===a.code&&b.kind===a.kind)
   const local=other.filter(b=>b.chapter===a.chapter)
   // Only a unique part may follow a renamed chapter. A second instance
   // of the same study further down cannot stand in for the one lost.
   const unique=other.length===1&&tall.result.filter(b=>b.code===a.code&&b.kind===a.kind).length===1
   const peers=local.length?local:unique?other:[]
   if(peers.some(b=>b.confirmed&&b.changed>=2))continue
   const state=!peers.length?'not seen':!peers.some(b=>b.confirmed)?'unconfirmed':
     peers.some(b=>b.confirmed&&b.changed)?'one change':'still'
   notes.push({width:small.width,from:tall.height,to:small.height,code:a.code,chapter:a.chapter,state})
  }
 }
 return notes
}
export function summarize({url,codes,arrival,depth,visits,outcomes}){
 const issues=new Map(),add=(section,view,list,level)=>{
   for(const text of list){
     const key=JSON.stringify([section,level,text])
     if(!issues.has(key))issues.set(key,{section,level,text,where:[]})
     const here=issues.get(key).where
     if(!here.includes(view))here.push(view)
   }
 }
 for(const v of arrival){
   add('Opening',v.width+'px',v.errors,'problem')
   add('Opening',v.width+'px',v.notes,'note')
 }
 for(const v of depth){
   add('Page',v.width+'px',v.problems,'problem')
   add('Page',v.width+'px',v.notes,'note')
 }
 for(const v of visits){
   const key=v.width+' × '+v.height+' '+(v.reduced?'reduced':'motion')
   add('Scroll',key,v.problems,'problem')
   add('Scroll',key,v.notes,'note')
 }
 const studies=compareStudies(codes,visits)
 for(const x of studies.filter(p=>p.check)){
   const missing=x.counts.filter(v=>!v.reduced&&!v.visible)
   for(const v of missing)add('Kept studies',v.width+' × '+v.height,[
     x.code+' '+x.name+' was not confirmed while scrolling. Check any required interaction, replacement or changed plan.'
   ],'note')
 }
 const heights=compareHeights(visits)
 for(const h of heights){
   const label=h.code+(h.chapter?' in '+h.chapter:'')
   add('Short window',h.width+' × '+h.to,[
     label+' changed at '+h.width+' × '+h.from+' but was '+h.state+' here. Check the height breakpoint, media readiness and any intentional alternative.'
   ],'note')
 }
 if(outcomes)for(const issue of outcomes.findings)
   add('Visitor result','Case '+issue.index,[issue.text],'problem')
 const findings=[...issues.values()]
 return {url,problems:findings.filter(f=>f.level==='problem').length,
   notes:findings.filter(f=>f.level==='note').length,findings,studies,heights,
   ...(outcomes&&{outcomes:{ranks:outcomes.ranks,effects:outcomes.effects,failed:outcomes.failed}})}
}
const slug=(name,w)=>name+'-'+w+'.jpg'
export async function review(url,options={}){
 const safe=localUrl(url),codes=expectedCodes(options)
 const {out,title,action,subject,advisory=false,focused=false,ink=false,selectors}=options
 if(!out)throw Error('Choose a new private folder with --out.')
 if(selectors&&(!Array.isArray(selectors)||!selectors.length||selectors.some(s=>typeof s!=='string'||!s.trim())))throw Error('Expected an array of CSS selectors.')
 const outcomes=options.outcomes===undefined?undefined:checkOutcomes(options.outcomes)
 const base=lockDir(resolve(out)),write=(name,data)=>writeNew(join(base,name),data)
 const step=options.onStep||(()=>{})
 step('Opening the page in two fresh browser contexts')
 const frames=await inspectArrival([safe],{title,action,subject,save(log,image){
    write(slug('arrival',log.width),image)
 }})
 const arrival=frames.map(({width,height,captured,fcp,first,errors,notes})=>({
   width,height,captured,fcp,first,errors,notes,image:slug('arrival',width)}))
 step('Reading the page and checking the last screen at three widths')
 const [{views:depth}]=await inspectDepth([safe],{ink,selectors,focused,saveEnd(view,image){
    write(slug('end',view.width),image)
    view.lastImage=slug('end',view.width)
 }})
 step('Comparing normal and reduced motion on desktop and phone'+(options.compact?', including shorter windows':''))
 const sizes=[[1440,900],[390,844]]
 if(options.compact)sizes.push([1440,588],[390,568])
 const {sites:[{views:visits}]}=await inspectVisits([safe],{
   selectors,focused,strict:!(advisory||focused),sizes
 })
 // A preview URL may carry a draft choice in its query or fragment.
 const {origin,pathname}=new URL(safe)
 const summary=summarize({url:origin+pathname,codes,arrival,depth,visits,outcomes})
 const report={...summary,focused,advisory,ink,arrival,depth,visits}
 write('report.json',JSON.stringify(report,null,2)+'\n')
 write('index.html',pageFor(report))
 return {path:join(base,'index.html'),...summary}
}
async function run(){
 const strings=['out','kept','expect','selectors','title','action','subject','outcomes']
 const flags=['focused','advisory','ink','json','compact']
 const {positionals,values:v}=parseArgs({allowPositionals:true,options:Object.fromEntries(
   [...strings,...flags].map(k=>[k,{type:strings.includes(k)?'string':'boolean'}]))})
 if(positionals.length!==1)throw Error('node review.mjs http://127.0.0.1:3000/ --out NEW_FOLDER')
 const selectors=v.selectors===undefined?undefined:JSON.parse(read(v.selectors))
 let outcomes
 if(v.outcomes!==undefined){
   try{outcomes=JSON.parse(read(v.outcomes))}catch{throw Error('Provide outcome observations in a readable JSON file.')}
 }
 const info=await review(positionals[0],{...v,selectors,outcomes,onStep(s){if(!v.json)console.error(s+'…')}})
 if(v.json)console.log(JSON.stringify(info,null,2))
 else{
   console.log(info.path)
   console.log(info.problems+' problems, '+info.notes+' notes')
   for(const f of info.findings)console.log((f.level==='problem'?'! ':'· ')+f.section+' · '+f.where.join(', ')+' · '+f.text)
 }
 if(info.problems)process.exitCode=1
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run().catch(e=>{console.error(e.message);process.exitCode=2})
