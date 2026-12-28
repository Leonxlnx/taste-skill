#!/usr/bin/env node
/*
  Usage: node designs.mjs --find "photo carousel" [--kind component] [--limit 5] [--json]
         node designs.mjs --list [--kind layout] [--role chooser] [--limit 20] [--json]
         node designs.mjs --show <id> [--json]
         node designs.mjs --take <id> [--to <new-folder>] [--images folder] [--preset file.json] [--brand palette.json] [--series] [--chapters id,id] [--json]
         node designs.mjs --gallery [--port 47560]

  Search layouts, components, editable type and transitions. Use one singular kind
  from layout, component, text and transition. Only layouts have a role.
  Search returns up to six matches by default. Inspect a match before extracting it.
  --find and --show include a local still image to inspect before extraction.
  --show prints editable inputs, dependencies and example uses in other designs.
  --take writes one new folder with HTML, browser modules, types, a React client,
  an offline preview and only that design's dependencies. It never replaces a directory.
  With --take, --series exports the selected layout and its companion chapters.
  They share one runtime and a typed Series.tsx. Each can also be used alone.
  --chapters picks two or more IDs in reading order, including the selected ID.
  For example, --take half-turn --chapters half-turn,half-turn-postcard.
  --images uses local JPEG, PNG, WebP or AVIF in numeric filename order. A shorter
  set repeats in fixed-size layouts. Half Turn takes the first 36 as a print list.
  Keep files under 22 MB each. Use --preset for specific bindings or saved settings.
  Pass works in a Half Turn series preset to share images, titles and credits.
  --gallery serves only the built-in collection over loopback until interrupted.
  Use --brand to apply a shared project name, palette and font from JSON or a workbook
  result. Explicit --preset props take precedence.
  No API key, downloads or project scan. See assets/designs/README.md.
*/
import './lib/help.mjs'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { readDesigns, takeDesign } from '../assets/designs/library.mjs'
import { kinds, findDesigns, describeDesign, briefDesign } from '../assets/designs/rank.mjs'

const base=fileURLToPath(new URL('../assets/designs/',import.meta.url))
const string={type:'string'}
const flag={type:'boolean'}
function validate(args) {
  const {values:v}=parseArgs({args,options:{
    find:string,list:flag,show:string,take:string,gallery:flag,port:string,
    series:flag,chapters:string,kind:string,role:string,limit:string,images:string,brand:string,preset:string,to:string,json:flag
  }})
  if(Object.values(v).some(value=>typeof value==='string'&&!value.trim()))throw Error('Use a nonempty argument.')
  const shapes={
    find:['kind','role','limit','json'],list:['kind','role','limit','json'],
    show:['json'],take:['images','brand','preset','to','json','series','chapters'],gallery:['port']
  }
  const ops=Object.keys(shapes).filter(k=>v[k]!==undefined)
  if(ops.length!==1)throw Error('Choose one of --find, --list, --show, --take or --gallery. See --help.')
  const op=ops[0]
  if(Object.keys(v).some(k=>k!==op&&!shapes[op].includes(k)))throw Error('Unsupported option with --'+op+'. See --help.')
  if(v.kind&&!kinds.includes(v.kind))throw Error('Choose a kind from '+kinds.join(', '))
  if(v.limit&&!/^[1-9]\d{0,4}$/.test(v.limit))throw Error('Choose a positive integer limit.')
  if(v.port&&(!/^[1-9]\d{3,4}$/.test(v.port)||v.port<1024||v.port>65535))throw Error('Choose a port from 1024 to 65535.')
  return v
}
async function run(args) {
  const v=validate(args)
  if(v.gallery) {
    const {openGallery}=await import('../assets/designs/serve.mjs')
    return openGallery(base,Number(v.port||0))
  }
  const source=readDesigns()
  const {items,priority}=source
  const visual = m => ({...briefDesign(m),still:join(base,m.still)})
  if(v.take) {
    const result=await takeDesign(v)
    console.log(v.json?JSON.stringify(result):join(result.folder,result.preview))
    return
  }
  if(v.show) {
    const m=describeDesign(items,v.show)
    m.still=join(base,items.find(p=>p.id===m.id).still)
    if(v.json)return console.log(JSON.stringify(m))
    const parts=m.dependencies.map(p=>'  '+p.id+' · '+p.use)
    return console.log([m.title+' · '+m.kind+' · '+m.id,m.use,m.interaction,
      'Preview   '+m.still,
      'Preferred width ÷ height   '+m.ratio,
      m.brand?'Example   '+m.brand+' · '+m.role:'',
      m.siblings.length?'Same brand   '+m.siblings.map(x=>x.id).join(', '):'',
      ...parts,
      m.layouts.length?'Used in   '+m.layouts.map(x=>x.id).join(', '):'',
      'Inputs',JSON.stringify(m.defaults,null,2),
      'node designs.mjs --take '+m.id,
      m.siblings.length?'node designs.mjs --take '+m.id+' --series':''
    ].filter(Boolean).join('\n'))
  }
  const limit=v.limit?Number(v.limit):v.list?10000:6
  const rows=findDesigns(items,{kind:v.kind,role:v.role,find:v.find,limit,priority})
  if(v.json)return console.log(JSON.stringify(rows.map(v.find?visual:briefDesign)))
  console.log(rows.length?rows.map(m=>[m.id,m.kind,m.role,m.use].filter(Boolean).join('   ')+(v.find?'\n  '+join(base,m.still):'')).join('\n'):'No match. Search for the object and the action or use --list.')
}
try { await run(process.argv.slice(2)) }
catch(e){ console.error(e.message);process.exitCode=1 }
