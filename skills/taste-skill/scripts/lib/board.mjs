// Packages contain everything needed for offline use, including local fonts,
// attribution, React source and a standalone HTML file. The template receives
// only validated catalogue entries, never the text or filename of the brief.
import { readFileSync, lstatSync } from 'node:fs'
import { entry } from './collection.mjs'
import { filesFor, readLocal } from './part-files.mjs'
import { studiesFor, publicStudy } from './section-studies.mjs'

export function fromFile(kind,filename) {
  let input
  try {
    const st=lstatSync(filename)
    if(!st.isFile()||st.isSymbolicLink()||st.size>65536)throw Error()
    const text=readFileSync(filename,'utf8').replace(/^\uFEFF/,'')
    if(text.includes('\uFFFD'))throw Error()
    input=JSON.parse(text)
  } catch {
    throw Error('Use --file with a regular UTF-8 workbook JSON file up to 64 KiB.')
  }
  return studiesFor(kind,input)
}

export function selection(value) {
  if(typeof value!=='string')throw Error('Use comma-separated study codes.')
  const names=value.split(',')
  if(names.length>12)throw Error('Choose up to 12 studies per board.')
  const codes=names.map(name=>{
    if(!/^[a-z]\d{1,4}$/i.test(name.trim()))throw Error('Use comma-separated study codes.')
    const row=entry(name)
    if(!row)throw Error('Unknown reference. Check with --show.')
    return row.code
  })
  if(new Set(codes).size!==codes.length)throw Error('Choose each study once.')
  return codes
}

function record(code,plan) {
  const part=plan?.sections.find(item=>[item.study,item.layout,item.text].some(x=>x?.code===code))
  const {observation,adaptation,trigger}=entry(code)
  const study=publicStudy(code)
  for(const key of ['url','source','recording']) {
    if(study[key]&&new URL(study[key]).protocol!=='https:')throw Error('Expected an HTTPS reference.')
  }
  const row={...study,observation,adaptation}
  if(part){
    const reason=study.type==='text'?
      (trigger?trigger+'. ':'')+'Test the actual words and the final still. Keep navigation, data and instructions steady.'
      :study.type==='layout'?'Compare the sequence, relative scale and mobile order. Recompose with the actual materials.'
      :(plan.motion==='still'?'Use the resolved still only. ':plan.motion==='calm'?'Keep changes user initiated. ':'')+part.reason
    row.fit={index:part.index,role:part.role,reason}
  }
  return row
}
const escapeForHtml=value=>JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,s=>'\\u'+s.charCodeAt(0).toString(16).padStart(4,'0'))

export async function boardFor(value,plan) {
  const codes=selection(value)
  const rows=codes.map(c=>record(c,plan))
  const files=new Map()
  const asset=name=>readLocal('collection','board/'+name)
  const font=name=>readLocal('studies','fonts/'+name)
  const html=asset('index.html').toString('utf8').replace('__STUDIES__',()=>escapeForHtml(rows))
  const css=asset('board.css').toString('utf8').replace('__ARCHIVO__',font('archivo-latin-wght-normal.woff2').toString('base64'))
  files.set('index.html',html)
  files.set('board.css',css)
  files.set('board.js',asset('board.js'))
  files.set('lucide-LICENSE.txt',asset('lucide-LICENSE.txt'))
  files.set('archivo-OFL.txt',font('archivo-OFL.txt'))
  files.set('studies.json',JSON.stringify(rows,null,2)+'\n')
  for(const code of codes){
    const pkg=await filesFor(code)
    for(const [name,data] of pkg)files.set('parts/'+code+'/'+name,data)
  }
  return {codes,files}
}
