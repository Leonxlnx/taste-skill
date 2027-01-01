import { locationFor,produce } from '../produce.mjs'
import { archive } from './archive.js'

// No project path, source URL or search input is ever used as a fetch target.
const root=new URL('../../',import.meta.url)
const decoder=new TextDecoder()
const common=new Map()
const fixed=new Set(['fonts/fonts.css','motion/notes.json','motion/engine.txt','motion/faces.json','LICENSE.txt'])
export async function get(relative,signal){
  const res=await fetch(new URL(relative,root),{mode:'same-origin',credentials:'omit',signal})
  if(!res.ok)throw Error('Missing local asset '+relative)
  return new Uint8Array(await res.arrayBuffer())
}
export const readIndex=async key=>JSON.parse(decoder.decode(await get('collection/'+key+'.json')))
export function packageReader(shared){
  return (row,signal)=>{
    const seen=new Map()
    async function read(key){
      const [section,local]=locationFor(shared,key)
      const file=section+'/'+local
      if(common.has(file))return common.get(file)
      if(!seen.has(file))seen.set(file,get(file,signal))
      const bytes=await seen.get(file)
      if(fixed.has(local)||local.startsWith('fonts/'))common.set(file,bytes)
      return bytes
    }
    return produce(row,read)
  }
}
export function frameFor(files,title){
  const frame=document.createElement('iframe')
  frame.title=title
  frame.setAttribute('sandbox','allow-scripts')
  frame.referrerPolicy='no-referrer'
  const policy=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' data: blob:; style-src 'unsafe-inline' data:; img-src data: blob:; font-src data:; media-src data: blob:; connect-src data: blob:; worker-src data: blob:; base-uri 'none'; form-action 'none'">`
  const keyboard=`<script>addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]'))parent.postMessage('dismiss-study','*')})</script>`
  // Apply the preview restrictions to this isolated document only. The ZIP
  // contains the original unmodified template produced by the CLI.
  const text=decoder.decode(files.get('preview.html'))
  const start=/<head[ >]/i.test(text)?/<head[^>]*>/i:/<html[^>]*>/i
  if(!start.test(text))throw Error('Missing preview start')
  frame.srcdoc=text.replace(start,tag=>tag+policy).replace(/<\/(?:body|html)>/i,tag=>keyboard+tag)
  return frame
}
export function saveFile(blob,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function download(row,files){
  const label='taste-'+row.code+'-'+row.id
  const zip=archive(label+'/')
  for(const [name,bytes] of files)zip.put(name,bytes)
  saveFile(new Blob(zip.parts(),{type:'application/zip'}),label+'.zip')
}
