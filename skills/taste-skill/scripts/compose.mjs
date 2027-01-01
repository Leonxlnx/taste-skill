#!/usr/bin/env node
/*
  Test the real words, colours and local font files against a workbook brief.
    node <skill>/scripts/compose.mjs <kind> brief.json --profile identity/brand.json
    Append --json to inspect the brief, roles and contrast without writing.
  Keep each licensed WOFF2 and its notice in a fonts folder beside the profile.
  See references/composition.md. Requires Node 22+.
*/
import './lib/help.mjs'
import {writeNew} from './lib/files.mjs'
import {reserve} from './lib/style-folders.mjs'
import {readBrief} from '../assets/workbook/brief.mjs'
import {palettePairs,contrast,checkWidthAxis,widthDescriptor} from './lib/brand-pairs.mjs'
import {parseArgs} from 'node:util'
import {lstatSync,readFileSync} from 'node:fs'
import {join,dirname,resolve,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runNode} from './lib/proc.mjs'
const file=fileURLToPath(import.meta.url),dir=dirname(file)
const escapeText=s=>String(s??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k])
const format=o=>JSON.stringify(o,null,2)+'\n'
const check=(condition,message)=>{if(!condition)throw Error(message)}
function local(name,bytes=1_048_576){
  check(typeof name==='string'&&name&&!/^[/\\]{2}|:\/\/|:(?![/\\])/.test(name),'Use one local file.')
  const actual=resolve(name)
  const st=lstatSync(actual,{throwIfNoEntry:false})
  check(st?.isFile()&&st.size>0&&st.size<=bytes,'Check the local file '+actual)
  return readFileSync(actual)
}
function read(name,max){
  check(extname(name).toLowerCase()==='.json','Choose a JSON file.')
  return JSON.parse(local(name,max).toString('utf8').replace(/^\uFEFF/,''))
}
const numeric=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max
function loadBrand(profile,fonts){
  const t=read(profile,65536),sources=new Map()
  palettePairs(t)
  checkWidthAxis(t.widthAxis)
  check([t.display,t.body].every(x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9 -]{0,62}$/.test(x)),'Use a display and reading family from the local brand.')
  check(numeric(t.weight,1,1000)&&numeric(t.read??400,1,1000),'Give the actual signature and text weights.')
  const families=[...new Set([t.display,t.body])]
  check(t.nameStyle===undefined||['normal','italic'].includes(t.nameStyle),'Use an upright or native italic signature.')
  const faces=families.map(family=>({family,style:'normal'}))
  if(t.nameStyle==='italic')faces.push({family:t.display,style:'italic'})
  check(Array.isArray(t.fonts)&&t.fonts.length===faces.length&&new Set(t.fonts.map(f=>f?.file)).size===faces.length,'Include exactly the fonts the identity uses.')
  for(const {family,style} of faces){
    const face=t.fonts.find(x=>x.family===family&&(x.style??'normal')===style)
    check(face&&/^[a-z0-9-]+\.woff2$/i.test(face.file)&&/^\d{1,4}( \d{1,4})?$/.test(face.weight),'Check the local font for '+family)
    const span=String(face.weight).split(' ').map(Number)
    const lo=span[0],hi=span.at(-1)
    check(lo>=1&&lo<=hi&&hi<=1000,'Check the weight range for '+family)
    if(t.display===family)check(numeric(t.weight,lo,hi),'Signature weight outside the supplied range for '+family)
    if(style==='normal'&&t.body===family)check(numeric(t.read??400,lo,hi),'Reading weight outside the supplied range for '+family)
    const license=face.notice||face.file.split('-latin-')[0]+'-OFL.txt'
    check(/^[a-z0-9-]+\.txt$/i.test(license),'Use a named local font notice.')
    const bytes=local(join(fonts,face.file),6_291_456)
    check(bytes.subarray(0,4).toString()==='wOF2','Expected local WOFF2 for '+family)
    sources.set(face.file,bytes)
    sources.set(license,local(join(fonts,license)))
  }
  return {profile:t,sources}
}
// Sizes are example measurements at 390 and 1440, never project requirements.
function roles(t) {
  const shape={
    title:[t.display,t.weight,42,88,1.05],chapter:[t.display,t.weight,29,53,1.09],
    body:[t.body,t.read??400,16,19,1.45],action:[t.body,t.read??400,16,17,1.22]
  }
  const specs=t.roles??{}
  check(typeof specs==='object'&&!Array.isArray(specs)&&Object.keys(specs).every(key=>Object.hasOwn(shape,key)),
    'Define only title, chapter, body and action roles.')
  const output={}
  for(const [name,[family,weight,phone,desktop,leading]] of Object.entries(shape)) {
    const role=specs[name]??{}
    const style=name==='title'&&t.nameStyle==='italic'?'italic':'normal'
    const face=t.fonts.find(s=>s.family===family&&(s.style??'normal')===style)
    const span=String(face.weight).split(' ').map(Number)
    const props=['weight','phone','desktop','leading','tracking','caps']
    check(typeof role==='object'&&!Array.isArray(role)&&Object.keys(role).every(k=>props.includes(k)),'Check the fields for '+name)
    check(numeric(role.weight??weight,span[0],span.at(-1)),name+' weight is outside the local font.')
    check(numeric(role.leading??leading,.77,2.2)&&numeric(role.tracking??0,-.12,.25),'Check leading and tracking on '+name)
    check(typeof(role.caps??false)==='boolean','Use true or false for caps.')
    const floor=name==='body'?16:name==='action'?14:18
    output[name]=[role.phone??phone,role.desktop??desktop].map(px=>{
      check(numeric(px,floor,560),'Check '+name+' sizes in px.')
      const axis=family===t.display&&t.widthAxis!==undefined?{widthAxis:t.widthAxis}:{}
      return {family,style,px,weight:role.weight??weight,...axis,leading:role.leading??leading,
        tracking:role.tracking??0,caps:role.caps??false}
    })
  }
  return output
}
const round=x=>Number(x.toFixed(5))
function typeCSS(profile,samples){
  const t=profile
  const css=t.fonts.map(f=>'@font-face{font-family:"'+f.family+'";font-weight:'+f.weight+';font-display:swap;font-style:'+(f.style||'normal')+';'+
    (f.family===t.display?widthDescriptor(t.widthAxis):'')+'src:url("./fonts/'+f.file+'") format("woff2")}')
  css.push('.wb-page{--brand-paper:'+t.paper+';--brand-ink:'+t.ink+';--brand-accent:'+t.accent+';--brand-secondary:'+t.secondary+';--brand-signature:'+t.weight+';background-color:var(--brand-paper);color:var(--brand-ink);font-synthesis:none}')
  const set={body:'.wb-page,.wb-page .wb-prose',action:'.wb-page .wb-control,.wb-page .wb-primary',title:'.wb-page .wb-title',chapter:'.wb-page .wb-chapter'}
  const style=x=>'font-family:"'+x.family+'";font-weight:'+x.weight+';font-style:'+x.style+';letter-spacing:'+x.tracking+'em;line-height:'+x.leading+';text-transform:'+(x.caps?'uppercase':'none')+';'
  for(const name of Object.keys(set)){
    const [m,d]=samples[name]
    const slope=(d.px-m.px)/1050
    const px='clamp('+round(Math.min(m.px,d.px)/16)+'rem,calc('+round((m.px-390*slope)/16)+'rem '+(slope<0?'-':'+')+' '+Math.abs(round(slope*100))+'vw),'+round(Math.max(m.px,d.px)/16)+'rem)'
    css.push(set[name]+'{'+style(d)+'font-size:'+px+';}')
    if(style(m)!==style(d))css.push('@media(max-width:42rem){'+set[name]+'{'+style(m)+'}}')
  }
  css.push('.wb-page :where(button,select,input,textarea,.wb-link,.wb-subhead){font-family:inherit;font-weight:inherit}')
  css.push('.wb-page :where(.wb-title,.wb-chapter){text-wrap:balance;min-inline-size:0;max-inline-size:100%;margin:0}')
  css.push('.wb-page .wb-prose{max-inline-size:56ch;text-wrap:pretty}')
  css.push('.wb-page .wb-signature{font-family:"'+t.display+'";font-weight:var(--brand-signature);font-style:'+(t.nameStyle||'normal')+'}')
  return css.join('\n')+'\n'
}
function preview(brief,profile){
  const name=brief.title
  const section=profile.sampleHeading||''
  const lang=/^[a-z]{2}(?:-[a-zA-Z]{2})?$/.test(brief.language)?brief.language:''
  return '<!doctype html><html'+(lang?' lang="'+lang+'"':'')+'><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escapeText(name)+'</title>'+
    '<link rel="stylesheet" href="composition.css"><style>body{margin:0}main{min-height:100svh;box-sizing:border-box;padding:clamp(16px,5vw,120px)}.wb-page .wb-title{margin-block:0 .25em}.wb-prose{margin:0 0 1.8em}.wb-page .wb-chapter{margin:1em 0 .4em}.wb-control{display:inline-block}.swatch{display:flex;block-size:.8rem;margin-block:0 9vh}.swatch b{flex:1;background:currentColor}.swatch b:nth-child(2){background:var(--brand-accent)}.swatch b:nth-child(3){background:var(--brand-secondary)}</style>'+
    '<main class="wb-page"><div class="swatch" aria-hidden="true"><b></b><b></b><b></b></div><h1 class="wb-title" data-fit>'+escapeText(name)+'</h1>'+
    '<p class="wb-prose">'+escapeText(brief.offer)+'</p><span class="wb-control">'+escapeText(brief.action)+'</span>'+
    (section?'<h2 class="wb-chapter" data-fit>'+escapeText(section)+'</h2>':'')+
    '</main><script src="measure.js"></script></html>'
}
function run(){
  const {values:v,positionals:args}=parseArgs({allowPositionals:true,options:{profile:{type:'string'},json:{type:'boolean'}}})
  check(v.profile&&args.length===2,'Use a kind and a local brief.json with --profile brand.json.')
  const [kind,source]=args
  const brief=read(source,65536)
  const {profile:t,sources}=loadBrand(v.profile,join(dirname(v.profile),'fonts'))
  const {paper,ink,accent}=t
  brief.brand=true
  delete brief.swatch
  brief.colors={paper,ink,accent,...(t.mode==='dark'?{dark:true}:{})}
  const reviewed=readBrief(kind,brief)
  const samples=roles(t)
  const info={kind,brand:t,roles:samples,contrast:round(contrast(ink,paper)),brief}
  if(v.json)return console.log(format(info))
  const folder=reserve('.taste-skill/composition')
  const add=(name,body)=>writeNew(folder+'/'+name,body)
  add('brief.json',format(brief))
  const result=runNode(join(dir,'workbook.mjs'),[kind,'brief.json'],{cwd:resolve(folder),encoding:'utf8',timeout:60000})
  check(result.status===0,result.stderr?.slice(-780)||result.error?.message||'Workbook failed.')
  const base='.taste-skill/workbook'
  const chosen=read(join(folder,base,'pick.json'))
  check(chosen.type===null,'The identity changed. Check the planner before continuing.')
  for(const [name,bytes] of sources)add('fonts/'+name,bytes)
  add('brand.json',format(t))
  add('roles.json',format(samples))
  add('brand.css',typeCSS(t,samples))
  add('composition.css','@import "./'+base+'/page.css";\n@import "./brand.css";\n')
  add('measure.js',local(join(dir,'lib/measure.js')))
  add('type.html',preview({...brief,title:reviewed.title},t))
  const instructions=['# '+reviewed.title,'',t.guide||'Keep the identity recognizable through the visit.','',
    'Open type.html at 320, 390 and desktop width. The proof tries a single line first and then two. A red outline means shorten the words or free more width. Never clip a word. Review the rendered site again with its final gutters.','',
    'Use composition.css with the [workbook sketch]('+base+'/layout.html). Keep the [planning notes]('+base+'/plan.txt) private. Write the actual headlines from the evidence on the page.','',
    'The signature uses '+t.display+' '+t.weight+'. Read roles.json for the headline, section, reading and action settings. Confirm contrast on every local surface. Keep the font notices with fonts.','']
  add('READ-ME.md',instructions.join('\n'))
  console.log(folder+'/type.html\n'+folder+'/READ-ME.md')
}
try{run()}catch(err){console.error('compose: '+err.message);process.exitCode=1}
