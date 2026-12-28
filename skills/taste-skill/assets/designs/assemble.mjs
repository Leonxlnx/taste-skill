// Source templates for both the command line and the browser. No DOM or file I/O.
export const imageTypes={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.png':'image/png','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2'}
const extname=name=>name.slice(name.lastIndexOf('.')).toLowerCase()
const fail=m=>{throw new Error(m)}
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
const encoder=new TextEncoder()
function b64(data) {
  const bytes=typeof data==='string'?encoder.encode(data):data
  if(typeof bytes.toBase64==='function')return bytes.toBase64()
  const pieces=[]
  for(let i=0;i<bytes.length;i+=16383){
    pieces.push(btoa(String.fromCharCode(...bytes.subarray(i,i+16383))))
  }
  return pieces.join('')
}
const fileURL=(type,data)=>'data:'+type+';base64,'+b64(data)
const printed=value=>JSON.stringify(value,null,2).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const scrollTypes = `export type ScrollOptions = {
  /** Native scrolling ancestor. By default the document scrolls. */
  root?: HTMLElement | undefined
  /** Scroll distance in stage heights, default 1.5. */
  travel?: number | undefined
  /** Height in pixels reserved above the pinned stage. */
  inset?: number | undefined
  /** Frame for reduced motion or a stage taller than its viewport. */
  still?: number | undefined
  onProgress?: (progress: number) => void
}
export type ScrollBinding = {
  readonly progress: number
  readonly distance: number
  refresh(): void
  destroy(): void
}
export declare function bindScroll(
  track: HTMLElement,
  stage: HTMLElement,
  controller: Pick<Controller,'seek' | 'reduced'>,
  options?: ScrollOptions
): ScrollBinding
`

function scrollReactSource(){
  return `'use client'

import { useEffect, useRef } from 'react'
import type { ComponentPropsWithoutRef, CSSProperties } from 'react'
import Design from './Design'
import type { DesignHandle } from './Design'
import { bindScroll } from './index.mjs'
import type { ScrollOptions } from './index.mjs'

type Props = Omit<ComponentPropsWithoutRef<typeof Design>, 'progress'> & ScrollOptions & {
  height?: CSSProperties['height']
}

// The outer wrapper supplies scroll space. Resize the stage with height.
export default function ScrollDesign({
  travel, root, still, inset = 0, height, onProgress, style, ...design
}: Props) {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const view = useRef<DesignHandle>(null)
  const progress = useRef(onProgress)
  useEffect(() => { progress.current = onProgress }, [onProgress])
  const { props, overrides, reducedMotion, nonce } = design
  useEffect(() => {
    if (!track.current || !stage.current || !view.current) return
    const binding = bindScroll(track.current, stage.current, view.current, {
      travel, root, still, inset, onProgress: t => progress.current?.(t)
    })
    return binding.destroy
  }, [root, travel, still, inset, props, overrides, reducedMotion, nonce])
  return (
    <div ref={track}>
      <div ref={stage} style={{height:height ?? 'calc(100svh - '+inset+'px)'}}>
        <Design {...design} ref={view} style={{...style, width:'100%', height:'100%'}} />
      </div>
    </div>
  )
}
`
}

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
export type DesignHandle = Pick<Controller,'play' | 'seek' | 'stop' | 'reduced'>

// Keep content objects stable while the child is in use, or memoize them.
// Changes to progress only scrub the existing instance.
const Design = forwardRef<DesignHandle, View>(function Design(
  { props, overrides, className, style, progress, reducedMotion, nonce, onSelectItem, ${trans?'from, to':'fallback'} }, ref
) {
  const element = useRef<HTMLDivElement>(null)
${trans?'  const destination = useRef<HTMLDivElement>(null)\n':''}  const mounted = useRef<Controller | null>(null)
  const select = useRef(onSelectItem)
  useEffect(() => { select.current = onSelectItem }, [onSelectItem])
  useImperativeHandle(ref, () => ({
    get reduced() { return mounted.current?.reduced ?? true },
    play() { mounted.current?.play() },
    seek(t: number) { mounted.current?.seek(t) },
    stop() { mounted.current?.stop() }
  }), [])
  useEffect(() => {
    const node = element.current
    if (!node) return
    const handle = mountDesign(node, props, { overrides, reduced: reducedMotion, nonce })
${trans?'    const second = destination.current\n    if (second) second.hidden = false\n':''}    mounted.current = handle
    function onChoice(e: Event) {
      if (e instanceof CustomEvent) select.current?.(e.detail)
    }
    node.addEventListener('select', onChoice)
    return () => {
      node.removeEventListener('select', onChoice)
      handle.destroy()
${trans?'      if (second) second.hidden = true\n':''}      mounted.current = null
    }
  }, [props, overrides, reducedMotion, nonce])
  useEffect(() => {
    if (typeof progress === 'number') mounted.current?.seek(progress)
  }, [progress, props, overrides, reducedMotion, nonce])
  return (
    <div ref={element} className={className} style={{ width:'100%', aspectRatio:String(ratio), ...style }}>
${trans?'      <div slot="from">{from}</div>\n      <div slot="to" ref={destination} hidden>{to}</div>':'      {fallback}'}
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
  overrides?: Overrides | undefined
  reduced?: boolean | undefined
  nonce?: string | undefined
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
export {bindScroll} from './scroll.mjs'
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
function sectionTitle(m,config){
  const name=config?.props?.brandName
  if(m.id==='half-turn-register')return 'Two-ink study'
  return name&&m.brand?m.title.split(m.brand).join(name):m.title
}
function pageSource(m,preset,pair,includeFonts){
  const masked=m.kind==='transition'
  const wrap=masked?pair.map((src,i)=>'<div slot="'+(i?'to':'from')+'"><img alt="" src="'+safe(src)+'"><strong>'+safe(preset.words?.[i]||'')+'</strong></div>').join('\n    '):''
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safe(sectionTitle(m,preset))}</title>
${includeFonts?'<link rel="stylesheet" href="./fonts.css">':''}
<style>
  *{box-sizing:border-box}
  body{margin:0;color:#171816;background:#f5f5f3;font:16px/1.3 system-ui,sans-serif}
  #view{width:100%;height:calc(100svh - 62px);min-height:320px}
  [slot]{display:grid;place-items:center;position:relative;overflow:hidden;height:100%}
  #view:not([data-mounted])>[slot="to"]{display:none}
  [slot] img{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
  [slot] strong{position:relative;font-size:clamp(34px,10vw,160px);color:white;letter-spacing:-.06em}
  footer{position:sticky;bottom:0;display:flex;align-items:center;justify-content:center;min-height:62px;gap:clamp(6px,2vw,16px);padding:0 10px;background:#f5f5f3;z-index:1}
  button{font:inherit;min-height:42px;border:1px solid #c8c8c4;border-radius:22px;padding:0 clamp(12px,2vw,20px);cursor:pointer;background:transparent;color:inherit}
  #play,button[aria-pressed=true]{background:#171816;color:#fff;border-color:#171816}
  button:disabled{opacity:.5;cursor:default}
  input{flex:1;min-width:0;max-width:500px;min-height:42px;accent-color:#171816}
  :focus-visible{outline:2px solid #2649aa;outline-offset:3px}
</style></head>
<body><main id="track"><div id="view">
    ${wrap}
  </div></main>
  <footer>
    <button id="play" type="button">Replay</button>
    <input id="scrub" aria-label="Progress" type="range" min="0" max="1000" value="0">
    <button id="use-scroll" type="button" aria-pressed="false" title="Link progress to page scrolling">Scroll</button>
  </footer>
  <script type="module">
    import { mountDesign, bindScroll } from './index.mjs'
    const view = document.getElementById('view')
    const track = document.getElementById('track')
    const slider = document.getElementById('scrub')
    const toggle = document.getElementById('use-scroll')
    const design = mountDesign(view)
    view.dataset.mounted = ''
    const duration = Number(design.props.duration)||1600
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame, scroll
    const stop = () => cancelAnimationFrame(frame)
    const progress = t => { slider.value = String(Math.round(1000*t)) }
    function unpin() {
      if (!scroll) return
      scroll.destroy()
      scroll = undefined
      toggle.setAttribute('aria-pressed','false')
    }
    function check() {
      toggle.disabled = media.matches || view.offsetHeight > innerHeight + 1
      if (toggle.disabled && scroll) {
        unpin()
        design.seek(1)
        progress(1)
      }
    }
    toggle.onclick = () => {
      stop()
      if (scroll) return unpin()
      scroll = bindScroll(track, view, design, {onProgress:progress})
      toggle.setAttribute('aria-pressed','true')
    }
    slider.oninput = () => {
      stop()
      unpin()
      design.seek(slider.valueAsNumber/1000)
    }
    document.getElementById('play').onclick = () => {
      stop()
      unpin()
      const start = performance.now()
      const advance = time => {
        const t = design.reduced ? 1 : Math.max(0, Math.min(1,(time-start)/duration))
        progress(t)
        design.seek(t)
        if(t < 1) frame = requestAnimationFrame(advance)
      }
      frame = requestAnimationFrame(advance)
    }
    view.addEventListener('pointerdown',stop)
    window.addEventListener('resize', check)
    media.addEventListener('change', check)
    check()
    window.addEventListener('pagehide',e=>{
      if (!e.persisted) {
        stop()
        unpin()
        media.removeEventListener('change',check)
        window.removeEventListener('resize',check)
        design.destroy()
      }
    })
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
    '## Link progress to native scroll','',
    'Use Scroll in the example toolbar to try a forward and backward scrub. Choose this for a change of state that reads clearly in both directions. Keep controls that require direct dragging on an ordinary Design.',
    '',
    '    import ScrollDesign from "./'+m.id+'/ScrollDesign"',
    trans?'    <ScrollDesign travel={1.5} from={<First />} to={<Second />} />':'    <ScrollDesign travel={1.5} still={1} />',
    '',
    'travel is the scroll distance measured in stage heights. Set inset in pixels to reserve a fixed header. For a shorter stage, pass height="70svh". For an inner scrolling area pass its DOM element as root and supply a height that fits. Reduced motion and stages that are taller than the viewport keep one still with no pin.',
    '',
    'In HTML, use an unpadded track div with the host as its direct child. Give the host a definite height. Keep overflow visible on intermediate wrappers. The binding uses normal scrolling and position sticky.',
    '',
    '    import { bindScroll, mountDesign } from "./index.mjs"',
    '    const controller = mountDesign(host)',
    '    const binding = bindScroll(track, host, controller, { travel:1.5 })',
    '    // After an external layout shift or a controller update',
    '    binding.refresh()',
    '    // On teardown',
    '    binding.destroy()',
    '    controller.destroy()',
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
    'The exported choices are in settings.json. Keep the media folder next to this file when you use it again with --preset.',
    'Review index.d.mts for settings. Content and artwork are editable in '+m.id+'.mjs. Keep ordinary site text, navigation and actions outside the module unless the interaction depends on them. Respect the user’s reduced-motion preference. Check the longest text, phone crop, focus and a second selection before delivery.',
    m.parts?.length?'This layout uses '+m.parts.join(', ')+'. Options for individual parts are keyed by ID in overrides.':'',
    hasImages?'Review credits and replace preview artwork with material cleared for the project. Images tied to a mask, hotspot or diagram need corresponding geometry changes.':'',
    fonts?'If you use the supplied typefaces, import fonts.css once and retain the OFL files.':'',
    '', 'The core implementation has no framework dependency. The optional TSX adapter requires React and its TypeScript declarations.',''
  ].join('\n')
}
export function visitAliases(value,sink) {
  if(typeof value==='string'&&/^@[a-z0-9-]+\/\d+$/.test(value))sink.add(value)
  else if(value&&typeof value==='object')for(const v of Object.values(value))visitAliases(v,sink)
}
// Every Half Turn layout passes its own photographs to its child. A prepared
// album therefore needs neither the component’s fallback images nor the demo
// posters replaced by the visitor. Keep intentional child edits and unedited
// chapters. Other designs may refer to an image directly from their code.
const albumPages=new Set(['half-turn','half-turn-air','half-turn-register','half-turn-postcard'])
export function albumMedia(rows,settings,aliases){
  if(!rows.length||rows.some(row=>!albumPages.has(row.id)))return
  aliases.clear()
  for(const row of rows){
    const config=settings[row.id]
    visitAliases(config?.props?.images||row.defaults.images,aliases)
    for(const child of Object.values(config?.overrides||{}))visitAliases(child.images,aliases)
  }
}
// Read the subset of families actually named by these modules or user settings.
export function facePlan(css,files) {
  const content=[...files.values()].filter(s=>typeof s==='string').join('\n').toLowerCase()
  const paths=new Set(),rules=[]
  for(const [block] of css.matchAll(/@font-face\s*\{[^}]*\}/g)){
    const family=/font-family:\s*["']([^"']+)/.exec(block)?.[1]
    const path=/url\(["']?(?:\.\/)?([^"')]+)/.exec(block)?.[1]
    if(!family||!path||!content.includes(family.toLowerCase()))continue
    if(!/^[a-z0-9][\w-]*\/[\w-]+\.woff2$/i.test(path))fail('Unexpected typeface path')
    paths.add(path)
    paths.add(path.split('/')[0]+'/OFL.txt')
    rules.push(block.replace(/url\([^)]*\)/,"url('./fonts/"+path+"')"))
  }
  if(rules.length)files.set('fonts.css',rules.join('\n')+'\n')
  return paths
}
export function addEntry(files,m,parts,preset,paths){
  files.set('index.mjs',entrySource(m,parts,preset,paths))
  saveSettings(files,{id:m.id,props:{},overrides:{},...preset},paths)
  files.set('index.d.mts',declaration(m,parts)+scrollTypes)
  files.set('Design.tsx',reactSource(m))
  files.set('ScrollDesign.tsx',scrollReactSource())
}
export function addPreview(files,m,preset,pair,paths,license){
  const pairAssets=pair.map(name=>paths[name]||fail('Provide both transition sources'))
  const fonts=files.has('fonts.css')
  files.set('index.html',pageSource(m,preset,pairAssets,fonts))
  files.set('preview.html',portablePage(files))
  files.set('README.md',intro(m,!!Object.keys(paths).length,fonts))
  if(license)files.set('LICENSE',license)
}

// Collect a set of layouts under one brand. Component IDs stay individual.
export function seriesLayouts(source,entry,order,selection){
  const all=order?.[entry.brand]
  if(!Array.isArray(all)||!all.includes(entry.id))fail('Choose a layout from a curated series')
  const ids=selection===undefined?all:selection
  if(!Array.isArray(ids)||ids.length<2||new Set(ids).size!==ids.length||
      !ids.includes(entry.id)||ids.some(id=>!all.includes(id))){
    fail('Choose at least two different chapters from '+entry.brand+', including '+entry.id)
  }
  if(entry.kind!=='layout')fail('Choose a layout from a curated series')
  const rows=ids.map(id=>source.items.find(m=>m.id===id))
  if(rows.some(m=>!m||m.kind!=='layout'||m.brand!==entry.brand))fail('One of these chapters is missing')
  return rows
}

export function saveSettings(files,preset,paths){
  // Selected photos have new names in the archive. Keep sample references intact.
  const text=JSON.stringify(preset,(key,value)=>
    typeof value==='string'&&(value.startsWith('./media/')||value.startsWith('@input/'))&&Object.hasOwn(paths,value)?'./'+paths[value]:value,2)
  files.set('settings.json',text+'\n')
}

function seriesSource(rows,parts,configs,paths) {
  const layouts=rows.map((entry,i)=>`  '${entry.id}': layout${i}`).join(',\n')
  const components=parts.map((entry,i)=>`  '${entry.id}': part${i}`).join(',\n')
  const urls=Object.entries(paths).map(([k,v])=>'  '+JSON.stringify(k)+': new URL('+JSON.stringify('./'+v)+', import.meta.url).href').join(',\n')
  const steps=rows.map(m=>({id:m.id,title:sectionTitle(m,configs[m.id])}))
  const linked=rows.some(m=>m.id==='half-turn')
  return `import {attach} from './runtime.mjs'
export {bindScroll} from './scroll.mjs'
${linked?"export {createPrintLink} from './edition.mjs'\n":''}${rows.map((m,i)=>`import * as layout${i} from './${m.id}.mjs'`).join('\n')}
${parts.map((m,i)=>`import * as part${i} from './${m.id}.mjs'`).join('\n')}

export const chapters = ${printed(steps)}
const layouts = {
${layouts}
}
const parts = {
${components}
}
const assets = {
${urls}
}
const edits = ${printed(configs)}

// Mount one layout. Every section gets its own state and shadow root.
export function mountChapter(host, id, options = {}) {
  if (!Object.hasOwn(layouts,id)) throw Error('Unknown chapter '+id)
  const entry = layouts[id]
  const local = edits[id] || {}
  const overrides = {...local.overrides}
  for (const [part, values] of Object.entries(options.overrides || {})) {
    if (entry.meta.parts.includes(part)) overrides[part] = {...overrides[part], ...values}
  }
  const handle = attach(host, entry, {...local.props, ...options.props}, {
    parts, overrides, reduced: options.reduced, nonce: options.nonce,
    resolveImage(src,i,m) {
      if (options.resolveImage) return options.resolveImage(src,i,m)
      return Object.hasOwn(assets,src) ? assets[src] : src
    }
  })
  if (options.connect) {
    const dispose = handle.destroy
    let detach
    try { detach = options.connect(id, host, handle) }
    catch (error) { dispose(); throw error }
    handle.destroy = () => {
      const cleanup = detach
      detach = undefined
      try { cleanup?.() } finally { dispose() }
    }
  }
  return handle
}

// Optional entrance. Leave a visitor's manual interaction in control.
export function playOnEntry(host, controller) {
  const win = host.ownerDocument.defaultView
  if (controller.reduced || controller.root?.dataset.selectedWork || !win?.IntersectionObserver) return () => {}
  let cancelled = false
  const stop = () => {
    cancelled = true
    observer.disconnect()
    host.removeEventListener('pointerdown',stop,true)
    host.removeEventListener('focusin',stop,true)
    host.removeEventListener('keydown',stop,true)
    host.removeEventListener('tasteedit',stop,true)
  }
  const observer = new win.IntersectionObserver(([item]) => {
    if (cancelled || !item.isIntersecting || item.intersectionRatio < .4) return
    stop()
    if (!controller.reduced) controller.play()
  }, {threshold:[.4]})
  for (const event of ['pointerdown','focusin','keydown','tasteedit']) host.addEventListener(event,stop,true)
  observer.observe(host)
  return stop
}
`
}

function seriesTypes(rows,parts) {
  const componentTypes=parts.map((m,i)=>typed('Part'+(i+1),m.defaults)).join('')
  const chapterTypes=rows.map((m,i)=>typed('Chapter'+(i+1),m.defaults)).join('')
  const map=rows.map((m,i)=>{
    const allowed=(m.parts||[]).map(id=>'      '+JSON.stringify(id)+'?: Part'+(parts.findIndex(p=>p.id===id)+1)).join('\n')
    return `  '${m.id}': {
    props?: Chapter${i+1}
    overrides?: {
${allowed}
    }
  }`
  }).join('\n')
  return componentTypes+chapterTypes+`export type ChapterOptions = {
${map}
}
export type ChapterId = keyof ChapterOptions
export type ChapterLink = (id: ChapterId, host: HTMLElement, controller: Controller) => (() => void) | void
${rows.some(m=>m.id==='half-turn')?'export declare function createPrintLink(): ChapterLink\n':''}export interface CommonOptions {
  connect?: ChapterLink
  reduced?: boolean
  nonce?: string
  resolveImage?: (source: string, index: number, entry: {id:string}) => string
}
export interface Controller {
  readonly root?: HTMLElement
  readonly reduced: boolean
  play(): void
  seek(progress: number): void
  stop(): void
  destroy(): void
}
export declare const chapters: ReadonlyArray<{id:ChapterId,title:string}>
export declare function mountChapter<K extends ChapterId>(host: HTMLElement, id: K, options?: ChapterOptions[K] & CommonOptions): Controller
export declare function playOnEntry(host: HTMLElement, controller: Controller): () => void
`
}

function seriesReact(rows) {
  const linked=rows.some(m=>m.id==='half-turn')
  return `'use client'

import { useEffect, useRef${linked?', useState':''} } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { chapters, mountChapter, playOnEntry, bindScroll${linked?', createPrintLink':''} } from './index.mjs'
import type { ChapterId, ChapterOptions, CommonOptions, ScrollOptions } from './index.mjs'

type SectionProps = {
  connect?: CommonOptions['connect']
  playOnce?: boolean
  scroll?: ScrollOptions
  reducedMotion?: boolean
  className?: string
  style?: CSSProperties
  nonce?: string
  resolveImage?: CommonOptions['resolveImage']
  onSelectItem?: (id: ChapterId, detail: unknown) => void
}

export type SeriesProps = SectionProps & {
  edits?: Partial<ChapterOptions>
  fallback?: Partial<Record<ChapterId, ReactNode>>
}

export function Chapter<K extends ChapterId>({
  id, label, options, fallback, playOnce = false, reducedMotion, className,
  style, nonce, resolveImage, onSelectItem, scroll, connect
}: SectionProps & {id:K, label?:string, options?:ChapterOptions[K] | undefined, fallback?:ReactNode}) {
  const host = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const scrolling = !!scroll
  const {root, travel, still, inset = 0, onProgress} = scroll || {}
  const progress = useRef(onProgress)
  useEffect(() => { progress.current = onProgress }, [onProgress])
  const select = useRef(onSelectItem)
  useEffect(() => { select.current = onSelectItem }, [onSelectItem])
  useEffect(() => {
    const node = host.current
    if (!node) return
    const changes: ChapterOptions[K] = options ?? {}
    const controls: CommonOptions = {}
    if (connect) controls.connect = connect
    if (reducedMotion !== undefined) controls.reduced = reducedMotion
    if (nonce !== undefined) controls.nonce = nonce
    if (resolveImage) controls.resolveImage = resolveImage
    const handle = mountChapter(node, id, Object.assign({}, changes, controls))
    const cancel = scrolling && track.current
      ? bindScroll(track.current, node, handle, {root, travel, still, inset, onProgress:t=>progress.current?.(t)}).destroy
      : playOnce ? playOnEntry(node, handle) : undefined
    function onChoice(e: Event) {
      if (e instanceof CustomEvent) select.current?.(id, e.detail)
    }
    node.addEventListener('select', onChoice)
    return () => {
      node.removeEventListener('select', onChoice)
      cancel?.()
      handle.destroy()
    }
  }, [id, options, playOnce, reducedMotion, nonce, resolveImage, connect, scrolling, root, travel, still, inset])
  const title = chapters.find(ch => ch.id === id)?.title
  const height = scrolling ? 'calc(100svh - '+inset+'px)' : 'max(360px,100svh,46vw)'
  const section = <section ref={host} aria-label={label || title} className={className}
    style={{width:'100%', height, ...style}}>{fallback}</section>
  return scrolling ? <div ref={track}>{section}</div> : section
}

export default function Series({edits, fallback, ...common}: SeriesProps) {
${linked?'  const [link] = useState(createPrintLink)\n':''}  return <>{chapters.map(({id}) =>
    <Chapter key={id} id={id} options={edits?.[id]} fallback={fallback?.[id]} {...common}${linked?' connect={common.connect ?? link}':''} />
  )}</>
}
`
}

function seriesHTML(rows,fonts,configs){
  const linked=rows.some(r=>r.id==='half-turn')
  const labels=[...new Set(rows.map(r=>configs[r.id]?.props?.brandName).filter(Boolean))]
  const name=labels.length===1?labels[0]:rows[0].brand
  const sections=rows.map(m=>`    <section id="${m.id}" aria-label="${safe(sectionTitle(m,configs[m.id]))}"></section>`).join('\n')
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safe(name)}</title>
${fonts?'<link rel="stylesheet" href="./fonts.css">':''}
<style>
  *{box-sizing:border-box}
  body{margin:0;color:#171816;background:#f5f5f3;font:16px/1.3 system-ui,sans-serif}
  main>section{width:100%;height:max(360px,100svh,46vw)}
</style></head>
<body>
  <main>
${sections}
  </main>
  <script type="module">
    import { chapters, mountChapter, playOnEntry${linked?', createPrintLink':''} } from './index.mjs'
${linked?'    const connect = createPrintLink()\n':''}    const cleanups = chapters.map(({id}) => {
      const host = document.getElementById(id)
      const handle = mountChapter(host, id${linked?', {connect}':''})
      const cancel = playOnEntry(host, handle)
      return () => { cancel(); handle.destroy() }
    })
    window.addEventListener('pagehide',e=>{
      if (!e.persisted) for (const cleanup of cleanups) cleanup()
    })
  </script>
</body></html>
`
}

export function addSeries(files,rows,parts,configs,paths){
  files.set('index.mjs',seriesSource(rows,parts,configs,paths))
  files.set('index.d.mts',seriesTypes(rows,parts)+scrollTypes)
  files.set('Series.tsx',seriesReact(rows))
  saveSettings(files,{brand:rows[0].brand,order:rows.map(m=>m.id),chapters:configs},paths)
}

export function finishSeries(files,rows,license){
  const fonts=files.has('fonts.css')
  const {chapters}=JSON.parse(files.get('settings.json'))
  files.set('index.html',seriesHTML(rows,fonts,chapters))
  files.set('preview.html',portablePage(files))
  files.set('README.md',[
    '# '+rows[0].brand, '',
    'This sequence uses independent layouts. You can use one chapter or change their order.',
    'Open preview.html offline. Serve index.html over local HTTP to see source edits.','','## Sections','',
    ...rows.map(m=>'- '+m.id+'  '+m.use+' '+m.interaction),
    '','## React and Next.js','',
    '    import Series, { Chapter } from "./Series"',
    fonts?'    import "./fonts.css"':'',
    '',
    '    <Series playOnce />',
    '',
    'To use one section, render it directly.',
    '',
    '    <Chapter id="'+rows[0].id+'" />',
    '',
    'Pass edits keyed by chapter ID to Series or a single options object to Chapter. The types in index.d.mts list the props and child overrides. Memoize edits to retain interaction state. Pass fallback content for the server render. On Series, key fallbacks by chapter ID.',
    '',
    'To let the reader scrub one chapter with native scrolling, set scroll on that Chapter. Use it for a change that has a clear destination, such as a reveal. Pick one chapter to lead the sequence. Keep the others directly usable.',
    '',
    '    <Chapter id="'+rows[0].id+'" scroll={{travel:1.5, still:1}} />',
    '',
    ...(rows.some(m=>m.id==='half-turn')&&rows.some(m=>['half-turn-postcard','half-turn-register'].includes(m.id))?[
      '## Follow a selected print','',
      'The included Series and HTML preview remember which print a visitor opened. The ink study and postcard follow that selection wherever you include them, even if they mount later. The link lives only in this edition.',
      '',
      'For custom browser ordering, create one link per group and pass it to each mount. In React, use const [connect] = useState(createPrintLink) and share that connect prop between your chosen Chapter instances.',
      '',
      '    import { createPrintLink, mountChapter } from "./index.mjs"',
      '    const connect = createPrintLink()',
      '    const index = mountChapter(indexHost, "half-turn", {connect})',
      ...rows.filter(m=>['half-turn-register','half-turn-postcard'].includes(m.id)).map(m=>m.id==='half-turn-register'
        ?'    const study = mountChapter(studyHost, "half-turn-register", {connect})'
        :'    const card = mountChapter(cardHost, "half-turn-postcard", {connect})'),
      '',
      'Call destroy() on each handle before removing its host. The selection resets when a new link is created.',
      '',
    ]:[]),
    '## Browser modules','',
    '    import { mountChapter, playOnEntry } from "./index.mjs"',
    '    const host = document.querySelector("section")',
    '    const handle = mountChapter(host, "'+rows[0].id+'")',
    '    const cancel = playOnEntry(host, handle)',
    '',
    'Give every section a height. The optional entrance plays once, unless the viewer has requested reduced motion or has already interacted. Call cancel() and handle.destroy() before removing the section.',
    '',
    'For native scroll, put the section directly inside a plain track div. Import bindScroll and call bindScroll(track, host, handle, {travel:1.5}) in place of playOnEntry. Call the returned binding’s destroy() method during cleanup. The chapter stays in place for 1.5 section heights and reverses with scroll. Reduced motion keeps a single still without pinning.',
    '',
    '## Content','',
    'Source modules are named by design ID and share runtime.mjs. Edit the values in index.mjs or pass props at mount time. settings.json records the exported choices for another extraction. Use the same ID with --take, --series and --preset settings.json.',
    '',
    'Use your own licensed imagery and copy before publishing. Replace example prices, schedules and measurements. Check text length, contrast, controls, phone crops and alt text. Keep the included licence and relevant credits.',
    ''
  ].join('\n'))
  if(license)files.set('LICENSE',license)
}
