import {sections} from './sections.mjs'
// Make a local, self-contained catalog. Only published kit data can enter
// this document. The current workbook and its history are never read.
import { readFileSync } from 'node:fs'
import { phrases } from './motion-search.mjs'
import { catalog } from './catalog.mjs'
import { faces } from './type.mjs'
import { localFace } from '../identity/fit.mjs'
import { writeNew } from '../../scripts/lib/files.mjs'
import { reserve } from '../../scripts/lib/style-folders.mjs'

const source=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8')
function data() {
  const all=catalog()
  const records=[]
  for(const [area,packets] of Object.entries(all)){
    for(const [category,list] of Object.entries(packets)){
      for(const row of list)records.push({area,category,...row})
    }
  }
  const motion={words:phrases(),runtime:source('timeline.mjs'),adapter:source('mount.txt')}
  const roles=Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,[v.title,v.terms]]))
  return JSON.stringify({records,faces,motion,roles}).replaceAll('<','\\u003c')
}

export function library(){
  const pages=Object.values(faces).map(name=>localFace(name))
  const folder=reserve('.taste-skill/library')
  const bundle=[source('grid.mjs'),source('timeline.mjs'),source('track-source.mjs'),source('browse.mjs')].join('\n')
  if(/<\/script/i.test(bundle))throw Error('Check library source')
  const styles=pages.map(r=>r.css).join('\n')+'\n'+source('browse.css')
  const html=source('browse.html')
    .replace('/* local styles */',()=>styles)
    .replace('<!-- local data -->',()=>data())
    .replace('/* local modules */',()=>bundle)
  writeNew(folder+'/OFL.txt',pages.map(r=>r.license).join('\n\n')+'\n')
  writeNew(folder+'/index.html',html)
  return folder+'/index.html'
}
