// An explicit export can include an isolated, self-contained example.
// The normal workbook receives just the behavior, styles and contract.
// All source paths come from the fixed internal inventory.
import { readFileSync } from 'node:fs'
import { identify, components } from './components.mjs'
import { writeNew } from '../../scripts/lib/files.mjs'
import { reserve } from '../../scripts/lib/style-folders.mjs'

const read=(slug,file)=>readFileSync(new URL('./'+slug+'/'+file,import.meta.url),'utf8')
function fileSet(slug) {
  const name=identify(slug)
  const files=[name+'.css',name+'.mjs','README.md']
  if(slug==='budget')files.push('budget.d.mts')
  return files
}
export function attach(folder,slug) {
  const files=fileSet(slug)
  for(const name of files)writeNew(folder+'/'+name,read(slug,name))
}
export function standalone(slug) {
  const [css,js]=fileSet(slug)
  const html=read(slug,'demo.html'), style=read(slug,css), code=read(slug,js)
  // Limit resolution to the one module and sheet of this shipped example.
  const link=/<link\s+rel="stylesheet"\s+href="(?:\.\/)?([\w-]+\.css)"\s*\/?>/
  const local=/import\s*\{\s*(mount|disclosures)\s*\}\s*from\s*['"]\.\/([\w-]+\.mjs)['"];?/
  const dependency=html.match(local)
  if(!dependency||html.match(link)?.[1]!==css||dependency[2]!==js||
    /<\/style/i.test(style)||/<\/script/i.test(code))throw Error('Check example sources for '+slug+'.')
  const api=dependency[1]
  const shim='const '+api+'=(()=>{\n'+code.replace(/^export /gm,'')+'\nreturn '+api+'\n})();\n'
  const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; media-src data: blob:; font-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">'
  return html.replace(link,()=>policy+'\n<style>\n'+style+'</style>').replace(local,()=>shim)
}
export function example(slug) {
  identify(slug)
  const html=standalone(slug)
  const folder=reserve('.taste-skill/'+slug)
  attach(folder,slug)
  writeNew(folder+'/demo.html',html)
  return folder+'/demo.html'
}

const categories={
  planning:'seating timetable reserve budget procession handoff',
  reading:'programme route excerpt evidence records thread context redact passage specimenbook',
  editing:'branches sync reframe measure revision subtitle compare cutout difference cutlist palette',
  commerce:'stock edition register spread',
  story:'hinge atlas press specimen folio merge isolate lens fieldwork weave',
  navigation:'imprint signet disclose',
  performance:'replay retry waterfall sorting runbook interval'
}
export function liveExamples() {
  const labels=new Map(components().map(c=>[c.name,c.summary]))
  const items=[]
  for(const [category,list]of Object.entries(categories))for(const id of list.split(' ')){
    identify(id)
    const photo=readFileSync(new URL('./'+id+'/thumb.webp',import.meta.url))
    items.push({id,area:'live',category,job:labels.get(id),photo:'data:image/webp;base64,'+photo.toString('base64'),html:standalone(id)})
  }
  return items
}
