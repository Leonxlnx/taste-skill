// Export the same sources for an ordinary browser and a typed React client.
// Trusted source folders only. User content stays data, separate from module names.
import fs from 'node:fs'
import {join,dirname,extname,resolve,basename,relative,isAbsolute} from 'node:path'
import {pathToFileURL} from 'node:url'

const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
const allow=/^[a-z][a-z0-9-]+$/
const imageTypes={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.png':'image/png','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2'}
const fail=m=>{throw new Error(m)}
function checked(base,rel,limit=22000000) {
  const parent=fs.realpathSync(base)
  const target=resolve(parent,rel)
  const child=relative(parent,target)
  if(child==='..'||child.startsWith('..\\')||child.startsWith('../')||isAbsolute(child))fail('Expected a file inside the source folder')
  let file=parent
  for(const seg of child.split(/[\\/]/)){
    file=join(file,seg)
    const stat=fs.lstatSync(file,{throwIfNoEntry:false})
    if(!stat||stat.isSymbolicLink())fail('Missing or linked file '+rel)
  }
  const stat=fs.statSync(file)
  if(!stat.isFile()||stat.size>limit)fail('Expected one regular file of suitable size for '+rel)
  return file
}
function parsePreset(path,id) {
  if(!path)return {}
  if(extname(path).toLowerCase()!=='.json')fail('A saved preset must be JSON')
  const file=checked(dirname(resolve(path)),basename(path),2097152)
  const preset=JSON.parse(read(file),(key,v)=>{
    if(['constructor','prototype','__proto__'].includes(key))fail('Unsupported preset key')
    if(typeof v==='number'&&!Number.isFinite(v))fail('Enter finite numbers')
    return v
  })
  if(preset?.id!==id)fail('Wrong design ID in preset')
  for(const k of ['props','overrides'])if(preset[k]!=null&&(typeof preset[k]!=='object'||Array.isArray(preset[k])))fail('Invalid '+k)
  return preset
}
function type(value,depth=0){
  if(value==null)return 'unknown'
  if(Array.isArray(value)){
    if(!value.length)return 'unknown[]'
    const types=[...new Set(value.map(v=>type(v,depth+1)))]
    return 'Array<'+types.join(' | ')+'>'
  }
  if(typeof value==='object')return '{ '+Object.entries(value).map(([k,v])=>JSON.stringify(k)+': '+type(v,depth+1)).join(', ')+' }'
  return typeof value
}
const typed=(name,defs)=>'export type '+name+' = {\n'+Object.entries(defs).map(([k,v])=>'  '+JSON.stringify(k)+'?: '+type(v)).join('\n')+'\n}\n'
const b64=data=>Buffer.from(data).toString('base64')
const fileURL=(type,data)=>'data:'+type+';base64,'+b64(data)
const printed=value=>JSON.stringify(value,null,2).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function reactSource(m){
  const trans=m.kind==='transition'
  return `'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { mountDesign, ratio } from './index.mjs'
import type { DesignProps, Overrides, Controller } from './index.mjs'

type View = {
  props?: DesignProps
  overrides?: Overrides
  className?: string
  style?: CSSProperties
  progress?: number
  reducedMotion?: boolean
  nonce?: string
  onSelectItem?: (detail: unknown) => void
${trans?'  from: ReactNode\n  to: ReactNode':'  fallback?: ReactNode'}
}
export type DesignHandle = Pick<Controller,'play' | 'seek' | 'stop'>

// Keep content objects stable while the child is in use, or memoize them.
// Changes to progress only scrub the existing instance.
const Design = forwardRef<DesignHandle, View>(function Design(
  { props, overrides, className, style, progress, reducedMotion, nonce, onSelectItem, ${trans?'from, to':'fallback'} }, ref
) {
  const element = useRef<HTMLDivElement>(null)
  const mounted = useRef<Controller | null>(null)
  const select = useRef(onSelectItem)
  useEffect(() => { select.current = onSelectItem }, [onSelectItem])
  useImperativeHandle(ref, () => ({
    play() { mounted.current?.play() },
    seek(t: number) { mounted.current?.seek(t) },
    stop() { mounted.current?.stop() }
  }), [])
  useEffect(() => {
    const node = element.current
    if (!node) return
    const handle = mountDesign(node, props, { overrides, reduced: reducedMotion, nonce })
    mounted.current = handle
    function onChoice(e: Event) {
      if (e instanceof CustomEvent) select.current?.(e.detail)
    }
    node.addEventListener('select', onChoice)
    return () => {
      node.removeEventListener('select', onChoice)
      handle.destroy()
      mounted.current = null
    }
  }, [props, overrides, reducedMotion, nonce])
  useEffect(() => {
    if (typeof progress === 'number') mounted.current?.seek(progress)
  }, [progress, props, overrides, reducedMotion, nonce])
  return (
    <div ref={element} className={className} style={{ width:'100%', aspectRatio:String(ratio), ...style }}>
${trans?'      <div slot="from">{from}</div>\n      <div slot="to">{to}</div>':'      {fallback}'}
    </div>
  )
})

export default Design
`
}
function declaration(m,parts){
  return typed('DesignProps',m.defaults)+
  parts.map((p,i)=>typed('Part'+(i+1),p.defaults)).join('')+
  'export type Overrides = {\n'+parts.map((p,i)=>'  '+JSON.stringify(p.id)+'?: Part'+(i+1)).join('\n')+'\n}\n'+`
export interface Options {
  overrides?: Overrides
  reduced?: boolean
  nonce?: string
  resolveImage?: (source: string, index: number, entry: {id:string}) => string
}
export interface Controller {
  readonly root?: HTMLElement
  readonly props?: DesignProps
  readonly reduced: boolean
  play(): void
  seek(progress: number): void
  stop(): void
  update(props: DesignProps): void
  destroy(): void
}
export declare const ratio: number
export declare const defaults: DesignProps
export declare function mountDesign(element: HTMLElement, props?: DesignProps, options?: Options): Controller
`
}
function entrySource(m,parts,preset,mediaMap){
  const defs=printed(preset.props||{}), local=printed(preset.overrides||{})
  const deps=parts.map((r,i)=>"import * as p"+i+" from './"+r.id+".mjs'").join('\n')
  const dict=parts.map((r,i)=>"  '"+r.id+"':p"+i).join(',\n')
  const files=Object.entries(mediaMap).map(([k,v])=>'  '+JSON.stringify(k)+': new URL('+JSON.stringify('./'+v)+', import.meta.url).href').join(',\n')
  return `import {attach} from './runtime.mjs'
import * as entry from './${m.id}.mjs'
${deps}
const parts = {
${dict}
}
const assets = {
${files}
}
const edits = ${defs}
const authored = ${local}
export const ratio = entry.meta.ratio
export const defaults = {...entry.meta.defaults,...edits}
export function mountDesign(host, props = {}, options = {}) {
  const overrides = {...authored}
  for (const [id,partial] of Object.entries(options.overrides || {})) {
    if (Object.hasOwn(parts,id)) overrides[id] = {...authored[id],...partial}
  }
  return attach(host,entry,{...edits,...props},{
    ...options,
    parts,
    overrides,
    resolveImage(src,i,m) {
      if (options.resolveImage) return options.resolveImage(src,i,m)
      return Object.hasOwn(assets,src) ? assets[src] : src
    }
  })
}
`
}
function pageSource(m,preset,pair,includeFonts){
  const masked=m.kind==='transition'
  const wrap=masked?pair.map((src,i)=>'<div slot="'+(i?'to':'from')+'"><img alt="" src="'+safe(src)+'"><strong>'+safe(preset.words?.[i]||'')+'</strong></div>').join('\n    '):''
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safe(m.title)}</title>
${includeFonts?'<link rel="stylesheet" href="./fonts.css">':''}
<style>
  *{box-sizing:border-box}
  body{margin:0;color:#171816;background:#f5f5f3;font:16px/1.3 system-ui,sans-serif}
  #view{width:100%;height:calc(100svh - 62px);min-height:320px}
  [slot]{display:grid;place-items:center;position:relative;overflow:hidden}
  [slot] img{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
  [slot] strong{position:relative;font-size:clamp(34px,10vw,160px);color:white;letter-spacing:-.06em}
  footer{min-height:62px;display:flex;align-items:center;justify-content:center;gap:12px}
  button{font:inherit;min-height:38px;border:0;border-radius:20px;padding:0 20px;cursor:pointer;background:#171816;color:white}
  input{width:min(52vw,500px);accent-color:#171816}
</style></head>
<body><main id="view">
    ${wrap}
  </main>
  <footer>
    <button id="play" type="button">Replay</button>
    <input id="scrub" aria-label="Progress" type="range" min="0" max="1000" value="0">
  </footer>
  <script type="module">
    import { mountDesign } from './index.mjs'
    const design = mountDesign(document.getElementById('view'))
    const slider = document.getElementById('scrub')
    const duration = Number(design.props.duration)||1600
    let frame
    const stop = () => cancelAnimationFrame(frame)
    slider.oninput = () => { stop(); design.seek(slider.valueAsNumber/1000) }
    document.getElementById('play').onclick = () => {
      stop()
      const start = performance.now()
      const advance = time => {
        const t = design.reduced ? 1 : Math.max(0, Math.min(1,(time-start)/duration))
        slider.value = String(Math.round(1000*t))
        design.seek(t)
        if(t < 1) frame = requestAnimationFrame(advance)
      }
      frame = requestAnimationFrame(advance)
    }
    document.getElementById('view').addEventListener('pointerdown',stop)
    window.addEventListener('pagehide',e=>{ if (!e.persisted) {stop();design.destroy()} })
  </script>
</body></html>
`
}

function portablePage(entries){
  let entry=entries.get('index.mjs'),html=entries.get('index.html')
  for(const [name,data] of entries){
    if(name.endsWith('.mjs')&&name!=='index.mjs'){
      entry=entry.replace("from './"+name+"'","from '"+fileURL('text/javascript',data)+"'")
    } else if(imageTypes[extname(name)]){
      const url=fileURL(imageTypes[extname(name)],data)
      const needle='new URL('+JSON.stringify('./'+name)+', import.meta.url).href'
      if(entry.includes(needle))entry=entry.split(needle).join(JSON.stringify(url))
      html=html.split('src="'+name+'"').join('src="'+url+'"')
    }
  }
  if(entries.has('fonts.css')){
    const css=entries.get('fonts.css').replace(/url\(\s*['"]?(?:\.\/)?([^'")]+)['"]?\s*\)/g,(tag,k)=>{
      if(!entries.has(k))return tag
      return 'url("'+fileURL('font/woff2',entries.get(k))+'")'
    })
    html=html.replace('<link rel="stylesheet" href="./fonts.css">','<style>'+css+'</style>')
  }
  return html.replace("from './index.mjs'","from '"+fileURL('text/javascript',entry)+"'")
}

// Export includes only dependencies the selected example needs.
function includeFaces(files,base,content) {
  const fonts=join(base,'fonts')
  if(!fs.existsSync(join(fonts,'fonts.css')))return
  const css=read(join(fonts,'fonts.css'))
  const rules=[]
  for(const [block] of css.matchAll(/@font-face\s*\{[^}]*\}/g)){
    const family=/font-family:\s*["']([^"']+)/.exec(block)?.[1]
    const path=/url\(["']?(?:\.\/)?([^"')]+)/.exec(block)?.[1]
    if(!family||!path||!content.toLowerCase().includes(family.toLowerCase())||!path.endsWith('.woff2'))continue
    const name=path.split('/')[0]
    const notice=checked(fonts,name+'/OFL.txt')
    files.set('fonts/'+path,fs.readFileSync(checked(fonts,path)))
    files.set('fonts/'+name+'/OFL.txt',read(notice))
    rules.push(block.replace('./'+path,'./fonts/'+path))
  }
  if(rules.length)files.set('fonts.css',rules.join('\n')+'\n')
}
function intro(m,hasImages,fonts){
  const trans=m.kind==='transition'
  return [
    '# '+m.title, '',m.use,'',m.interaction,'',
    '## Try the design','',
    'Open preview.html directly. That file is a self-contained snapshot. Run index.html through a local HTTP server when you edit the source. It imports the live modules. The helper toolbar belongs to the example.',
    '',
    '## React or Next.js','',
    'Keep the folder together. Import the client component from your application. Give the component a specific height for tall phone layouts. The width and preferred aspect ratio are set by default.',
    '',
    '    import Design from "./'+m.id+'/Design"',
    fonts?'    import "./'+m.id+'/fonts.css"':'',
    '',
    trans?'    <Design from={<First />} to={<Second />} />':'    <Design props={{ /* Typed content and theme options */ }} />',
    '',
    'The ref exposes play(), seek(0…1) and stop(). A progress prop can scrub the design. Keep prop objects stable across renders. Use onSelectItem to capture selection events when provided by the design.',
    '',
    trans?'Use two real React nodes so focus and form state survive a change.':'Pass accessible static information in fallback for the server render. It stays in the light DOM and yields to the interactive surface on hydration.',
    '',
    '## HTML','',
    trans?'Place elements with slot="from" and slot="to" inside the host before mounting.':'Use an empty div as the dedicated host. Give it a nonzero height or an aspect ratio.',
    '',
    '    import {mountDesign} from "./index.mjs"',
    '    const controller = mountDesign(document.querySelector("#view"), {})',
    '    controller.play()',
    '    // Call controller.destroy() before detaching the host.',
    '',
    '## Edit','',
    'Review index.d.mts for settings. Content and artwork are editable in '+m.id+'.mjs. Keep ordinary site text, navigation and actions outside the module unless the interaction depends on them. Respect the user’s reduced-motion preference. Check the longest text, phone crop, focus and a second selection before delivery.',
    m.parts?.length?'This layout uses '+m.parts.join(', ')+'. Options for individual parts are keyed by ID in overrides.':'',
    hasImages?'Review credits and replace preview artwork with material cleared for the project. Images tied to a mask, hotspot or diagram need corresponding geometry changes.':'',
    fonts?'If you use the supplied typefaces, import fonts.css once and retain the OFL files.':'',
    '', 'The core implementation has no framework dependency. The optional TSX adapter requires React and its TypeScript declarations.',''
  ].join('\n')
}
function visitAliases(value,sink) {
  if(typeof value==='string'&&/^@[a-z0-9-]+\/\d+$/.test(value))sink.add(value)
  else if(value&&typeof value==='object')for(const v of Object.values(value))visitAliases(v,sink)
}
function addMedia(files,assetMap,base,source,preset,presetFile,userFolder) {
  const paths=Object.create(null),notices=new Set()
  const privateRoot=presetFile?dirname(resolve(presetFile)):null
  function userImage(src){
    if(!privateRoot||typeof src!=='string'||!src.startsWith('./media/'))return
    const name=src.slice(8)
    if(!name||name.includes('/')||name.includes('\\')||name.includes(':')||name.startsWith('.')||name.endsWith(' '))fail('Use one local media filename')
    const suffix=extname(name).toLowerCase()
    if(!['.jpg','.jpeg','.png','.avif','.webp'].includes(suffix))fail('Use PNG, JPEG, AVIF or WebP for replacement images')
    const file=checked(privateRoot,src)
    const rel='media/custom-'+files.size+suffix
    if(!paths[src]){
      paths[src]=rel
      files.set(rel,fs.readFileSync(file))
    }
  }
  for(const p of [preset.props,...Object.values(preset.overrides||{}),{images:preset.pair}]) {
    if(Array.isArray(p?.images))for(const src of p.images)userImage(src)
  }
  let choices=[]
  if(userFolder){
    choices=fs.readdirSync(resolve(userFolder)).filter(f=>/\.(?:png|avif|webp|jpe?g)$/i.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
    if(!choices.length)fail('The image folder is empty')
  }
  let i=0
  for(const alias of assetMap){
    const set=alias.slice(1).split('/')[0]
    let name,file
    if(choices.length){
      const n=i++%choices.length, f=choices[n]
      file=checked(resolve(userFolder),f)
      name='media/input-'+n+extname(f).toLowerCase()
    }else{
      const meta=source.media[alias]
      if(!meta)fail('Supply local photos with --images for '+alias)
      const target=typeof meta==='string'?meta:meta.path
      const root=typeof meta==='object'&&meta.base?meta.base:base
      file=checked(root,target)
      name='media/'+set+'-'+alias.split('/')[1]+extname(file).toLowerCase()
      if(!imageTypes[extname(name)])fail('Unsupported image for '+alias)
      const credits=join(base,'media',set,'credits.md')
      if(fs.existsSync(credits))files.set('credits/'+set+'.md',read(checked(base,relative(base,credits))))
      if(typeof meta==='object'&&meta.notice)notices.add(meta.notice)
    }
    paths[alias]=name
    if(!files.has(name))files.set(name,fs.readFileSync(file))
  }
  if(notices.size)files.set('credits/media.md',[...notices].join('\n\n')+'\n')
  return paths
}
export function generate({source,base,id,target,presetFile,images,pairFor,writeNew,lockDir,license}) {
  if(!allow.test(id||''))fail('Choose a listed design ID')
  const m=source.items.find(r=>r.id===id)
  if(!m)fail('Unknown design '+id)
  const out=resolve(target||id)
  if(fs.existsSync(out))fail('Choose a new folder. Nothing was overwritten.')
  const preset=parsePreset(presetFile,id)
  const parts=[...new Set(m.parts||[])].map(k=>source.items.find(item=>item.id===k)||fail('Missing part '+k))
  const files=new Map()
  files.set('runtime.mjs',read(checked(base,'runtime.mjs')))
  const aliases=new Set()
  for(const item of [m,...parts]){
    if(!allow.test(item.id))fail('Invalid module name')
    const code=read(checked(base,item.url,220000))
    files.set(item.id+'.mjs',code)
    visitAliases(item.defaults,aliases)
    for(const [alias] of code.matchAll(/@[a-z0-9-]+\/\d+\b/g))aliases.add(alias)
  }
  const pair=m.kind==='transition'?(preset.pair||pairFor(m)):[]
  if(m.kind==='transition'&&(!Array.isArray(pair)||pair.length!==2||pair.some(key=>typeof key!=='string')))fail('A transition needs two local images')
  if(preset.words&&(!Array.isArray(preset.words)||preset.words.length!==2||preset.words.some(w=>typeof w!=='string')))fail('Expected two transition labels')
  visitAliases(pair,aliases)
  visitAliases(preset,aliases)
  const paths=addMedia(files,aliases,base,source,preset,presetFile,images)
  const pairAssets=pair.map(name=>paths[name]||fail('Provide both transition sources'))
  files.set('index.mjs',entrySource(m,parts,preset,paths))
  files.set('index.d.mts',declaration(m,parts))
  files.set('Design.tsx',reactSource(m))
  includeFaces(files,base,[...files.values()].filter(s=>typeof s==='string').join('\n'))
  const fonts=files.has('fonts.css')
  files.set('index.html',pageSource(m,preset,pairAssets,fonts))
  files.set('preview.html',portablePage(files))
  files.set('README.md',intro(m,!!Object.keys(paths).length,fonts))
  if(license)files.set('LICENSE',license)
  // Reserve only after resolving and validating every input.
  if(lockDir)lockDir(out)
  for(const [name,data] of files)writeNew(join(out,name),data)
  return {id:m.id,folder:out,files:files.size,entry:'index.mjs',html:'index.html',preview:'preview.html',react:'Design.tsx',parts:m.parts||[],images:Object.keys(paths).length}
}
