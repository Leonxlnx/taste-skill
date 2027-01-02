// Export just the selected text effect, its sources and its licensed samples.
const encode=s=>new TextEncoder().encode(s)
export function isolate(source,effect){
 const k=source.indexOf(' switch(which){'),end=source.indexOf(' default: full()',k)
 if(k<0||end<0||!/^[a-zA-Z]\w*$/.test(effect))throw Error('Check motion kernel')
 const section=source.slice(k,end)
 const options=[...section.matchAll(/^\s*case '(\w+)':/gm)]
 let i=options.findIndex(m=>m[1]===effect)
 if(i<0)throw Error('Unknown motion '+effect)
 const paired=n=>n<options.length-1&&!section.slice(options[n].index,options[n+1].index).includes('{')
 while(i>0&&paired(i-1))i--
 let j=i
 while(paired(j))j++
 const chosen=section.slice(options[i].index,options[j+1]?.index??section.length)
 const suffix=source.slice(end)
 const helpers=suffix.indexOf('// Keep a signed distance map')
 const samples=suffix.indexOf('function sampleGlyphs(')
 let result=source.slice(0,k)+' switch(which){\n'+chosen+'\n'+suffix.slice(0,helpers<0?suffix.length:helpers)
 if(helpers>=0){
    if(chosen.includes('paintMorph('))result+='\n'+suffix.slice(helpers,samples)
    if(chosen.includes('sampleGlyphs('))result+='\n'+suffix.slice(samples)
 }
 if(!Object.hasOwn(inlineTitles,effect)){
   const a=result.indexOf('// Sample the page\'s actual letter positions once per layout.')
   const b=result.indexOf('// An optional wave follows the live, selectable heading.',a)
   if(a>=0&&b>a)result=result.slice(0,a)+result.slice(b)
   result=result.replace(/\s*if\(s\.fitHeading[^\n]+env\.layout=headingLayout\([^\n]+/,'')
   result=result.replace(/\s*dispose\.fitsTitle=[^\n]+/,'')
 }
 if(effect!=='pool'&&effect!=='editionStamp'){
   const extra=result.indexOf('// An optional wave follows the live, selectable heading.')
   const mount=result.indexOf('export function mount(root,settings={}){',extra)
   if(extra>=0&&mount>extra)result=result.slice(0,extra)+result.slice(mount)
   result=result.replace(/\s*if\(s\.matchHeading===true[^\n]+env\.heading=headingPlate\([^\n]+/,'')
 }
 if(effect!=='pool'){
   result=result.replace(/\/\/ Optional binding for a plain text heading\.[\s\S]*?\/\/ End optional heading binding\./,'')
 }
 return result.trim()+'\n'
}

const waveTitle=String.raw`'use client'
import { useEffect, useRef } from 'react'
import { bindHeading, type HeadingPlayback } from './replay.mjs'

type WaveTitleProps = {
  children: string
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  amplitude?: number
  progress: number
}

export default function WaveTitle({ children, className, as: Tag='h2', amplitude=.39, progress }: WaveTitleProps) {
  const box = useRef<HTMLHeadingElement>(null)
  const lift = useRef<HeadingPlayback | null>(null)
  useEffect(() => {
    if (!box.current || !children.trim()) return
    const handle = bindHeading(box.current, { amplitude })
    lift.current = handle
    return () => {
      handle()
      lift.current = null
    }
  }, [children, amplitude, Tag, className])
  useEffect(() => {
    lift.current?.scrub(progress)
  }, [progress, children, amplitude, Tag, className])
  return <Tag ref={box} data-motion="__CODE__" className={className}>{children}</Tag>
}
`
const declaration=String.raw`export type MotionSettings = {
 text?: string
 variations?: string[]
 duration?: number
 font?: string
 weight?: number
 color?: string
 background?: string
 accent?: string
 align?: 'center' | 'left' | 'right'
 italic?: boolean
 tracking?: number
 lineHeight?: number
 size?: number
 amplitude?: number
 matchHeading?: boolean
 image?: HTMLImageElement
 imageSource?: string
 secondaryFont?: string
 replaceGlyph?: string
 columns?: number
 stopCentered?: boolean
 bands?: number
 shadowColor?: string
 separator?: string
 rings?: number
 rows?: number
 roundness?: number
 origin?: number
 profile?: number[]
 copies?: number
 cycles?: number
 limit?: number
 position?: number
 defaultSilhouette?: boolean
 gutter?: number
 idleOpacity?: number
 /** Cell size as a fraction of the display size. */
 cellScale?: number
 /** Exterior mask strength. Zero confines the accent to the letters. */
 fieldOpacity?: number
 falloff?: number
 aperture?: number
 laps?: number[]
 /** T026. A positive em size places a front-facing symbol in the center word space. */
 badgeSize?: number
 /** T075. Relative width of the connecting stroke. */
 lineWidth?: number
 /** T036. Reserve a centered transparent slot, expressed as a fraction of the available width. */
 centerSlot?: number
 /** T036. Below this pixel width the object moves out of the word space. */
 stackBelow?: number
 /** T036, T057. Override a pixel cutoff with a CSS media query for reflow. */
 stackMedia?: string
 /** T057. Leave the image area transparent and report the two-ink boundary to the host. */
 externalSeam?: boolean
 seamStart?: number
 seamEnd?: number
 onSeam?: (fraction: number, axis: 'x' | 'y') => void
 subjectScale?: number
 panels?: number
 loop?: boolean
 autoplay?: boolean
 reducedMotion?: boolean
 onProgress?: (fraction: number) => void
}
export type Playback = (() => void) & {
 play(): void
 pause(): void
 resize(): void
 scrub(progress: number): void
}
export declare function mount(root: HTMLElement, settings?: MotionSettings): Playback
export declare function watchTextView(target: Element, change: (visible: boolean) => void): IntersectionObserver | null
`
const tsx=String.raw`'use client'
import {useEffect, useRef} from 'react'
import type {CSSProperties} from 'react'
import {mount, type MotionSettings, type Playback} from './replay.mjs'
import preset from './settings.json'

export type TextMotionProps = {
  options?: MotionSettings
  className?: string
  style?: CSSProperties
  progress?: number
}

export default function TextMotion({options, className, style, progress}: TextMotionProps) {
  const box=useRef<HTMLDivElement>(null)
  const playback=useRef<Playback | null>(null)
  useEffect(()=>{
    if(!box.current)return
    const action=mount(box.current,{...preset,...options} as MotionSettings)
    playback.current=action
    return ()=>{ action(); playback.current=null }
  },[options])
  useEffect(()=>{
    if(typeof progress==='number') playback.current?.scrub(progress)
    else if(options?.autoplay!==false) playback.current?.play()
  },[options,progress])
  return <div ref={box} data-motion="__CODE__" className={className} style={{width:'100%',aspectRatio:'16 / 9',...style}}/>
}
`

const readableFamily=stack=>String(stack||'').split(',')[0].replace(/["']/g,'').trim()
export function availableFaces(css){
 const faces=[]
 for(const m of css.matchAll(/@font-face\s*{([^}]*)}/g)){
    const sheet=m[1],get=k=>sheet.match(new RegExp(k+'\\s*:\\s*([^;}]+)'))?.[1]?.trim()
    const file=sheet.match(/url\(["']?\.\/([a-z0-9._-]+\.woff2)["']?\)/)?.[1]
    const name=readableFamily(get('font-family'))
    if(!file||!name||!file.includes('-latin-'))continue
    const notice=file.split('-latin-')[0]+'-OFL.txt'
    faces.push({name,style:get('font-style')||'normal',weight:get('font-weight')||'400',file,notice})
 }
 return faces
}
export function usedFaces(faces,s){
 const result=[]
 for(const [font,style] of [[s.font,s.italic?'italic':'normal'],[s.secondaryFont,'normal']]){
    const family=readableFamily(font).toLowerCase()
    const candidates=faces.filter(f=>f.name.toLowerCase()===family)
    const face=candidates.find(f=>f.style===style)||candidates.find(f=>f.style==='normal')
    if(face&&!result.includes(face))result.push(face)
 }
 return result
}

const inlineTitles={
 "focus": [0.08, 0.86, 820, 1],
 "slant": [0.01, 0.99, 940, 1.1],
 "reading": [0.02, 0.92, 960, 1],
 "broadside": [0.04, 0.76, 770, 1],
 "aperture": [0.24, 0.76, 810, 1],
 "dissolve": [0.148, 0.385, 900, 0.76],
 "press": [0.08, 0.9, 920, 1],
 "rasterCloud": [0.07, 0.84, 1030, 1],
 "corners": [0.16, 0.88, 950, 1],
 "flatten": [0.07, 0.89, 1060, 1],
 "printHead": [0.27, 0.999, 990, 1],
 "wordCrest": [0.12, 0.808, 1040, 0.82]
}

const titleBinding=String.raw`import {mount,watchTextView} from './replay.mjs'
const [effect,from,to,ms,amplitude] = __LANDING__

// The page supplies the letters, wrapping and font. At rest the only
// rendering of the title is its original text node.
export function bindTitle(host,options={}){
  const doc=host.ownerDocument,win=doc.defaultView
  const reduce=win.matchMedia('(prefers-reduced-motion: reduce)')
  const contrast=win.matchMedia('(forced-colors: active)')
  const node=host.firstChild
  if(!node||node.nodeType!==3||host.childNodes.length!==1||!node.data.trim()){
    throw new Error('Use one plain text node inside the heading')
  }
  const span=doc.createElement('span')
  span.setAttribute('aria-hidden','true')
  span.style.cssText='position:absolute;display:block;inset:-.16em 0;pointer-events:none;user-select:none'
  const fill=win.CSS?.supports('-webkit-text-fill-color','transparent')?'-webkit-text-fill-color':'color'
  const duration=Number.isFinite(options.duration)?Math.max(0,options.duration):ms
  let disposed=false,clock=0,controller=null,io=null,progress=0,style
  let waiting=false,inView=false,controlled=false
  const disabled=()=>!duration||contrast.matches||reduce.matches||!host.isConnected
  const suppressed=()=>doc.hidden||disabled()
  function begin(){
    if(!disposed&&waiting&&inView&&!suppressed())play()
  }
  function restore(){
    controller?.()
    controller=null
    span.remove()
    if(style){
      for(const [key,value,priority] of style)host.style.setProperty(key,value,priority)
      style=null
    }
  }
  function show(t){
    if(disposed)return
    progress=t
    if(suppressed()||t<=0||t>=1||node.parentNode!==host){restore();return}
    if(!controller){
      const css=win.getComputedStyle(host)
      const ink=css.color,copy=node.data.trim()
      if(!copy||copy.length>280||!host.offsetWidth||!host.offsetHeight)return
      style=[fill,'position','text-shadow'].map(k=>[k,host.style.getPropertyValue(k),host.style.getPropertyPriority(k)])
      if(css.position==='static')host.style.position='relative'
      const settings={effect,text:copy,fitHeading:true,autoplay:false,loop:false,
        font:css.fontFamily,weight:parseFloat(css.fontWeight),italic:css.fontStyle==='italic',
        color:ink,background:'transparent',amplitude,
        accent:options.accent||css.getPropertyValue('--title-accent').trim()||ink}
      host.appendChild(span)
      try{controller=mount(span,settings)}catch(error){restore();throw error}
    }
    if(!controller.fitsTitle()){restore();return}
    controller.scrub(from+(to-from)*t)
    // An opacity transition inherited from a heading would show two words.
    // Use a transparent text fill on the host. The canvas draws its own ink.
    host.style.setProperty(fill,'transparent','important')
    host.style.setProperty('text-shadow','none','important')
  }
  function cancel(){
    if(clock)win.cancelAnimationFrame(clock)
    clock=0
    waiting=false
    io?.disconnect()
    io=null
  }
  function play(){
    if(disposed)return
    cancel()
    controlled=false
    if(suppressed()){show(1);if(options.once)dispose();return}
    const start=win.performance.now()
    const frame=now=>{
      clock=0
      if(disposed)return
      const t=Math.max(.001,Math.min(1,(now-start)/duration))
      show(t)
      if(!disposed&&t<1&&!suppressed())clock=win.requestAnimationFrame(frame)
      else if(options.once)dispose()
    }
    frame(start)
  }
  function scrub(t){
    if(disposed)return
    cancel()
    controlled=true
    show(Number.isFinite(t)?Math.max(0,Math.min(t,1)):1)
  }
  function resize(){
    if(disposed||!controller)return
    restore()
    show(progress)
  }
  function preference(){
    if(disposed)return
    if(!disabled()&&waiting){begin();return}
    if(suppressed()){cancel();restore();if(options.once)dispose()}
    else if(controlled)show(progress)
  }
  const observer=new win.MutationObserver(resize)
  observer.observe(node,{characterData:true})
  const lost=new win.MutationObserver(()=>{
    if(!disposed&&node.parentNode!==host)dispose()
  })
  lost.observe(host,{childList:true})
  doc.addEventListener('visibilitychange',preference)
  reduce.addEventListener('change',preference)
  contrast.addEventListener('change',preference)
  win.addEventListener('pageshow',resize)
  function dispose(){
    if(disposed)return
    disposed=true;cancel()
    observer.disconnect();lost.disconnect()
    doc.removeEventListener('visibilitychange',preference)
    reduce.removeEventListener('change',preference)
    contrast.removeEventListener('change',preference)
    win.removeEventListener('pageshow',resize)
    restore()
  }
  if(options.once&&disabled())dispose()
  else if(options.autoplay!==false&&!disabled()){
    // An unopened tab is still waiting for its first visit.
    waiting=true
    io=watchTextView(host,visible=>{inView=visible;begin()})
    if(!io){inView=true;begin()}
  }
  return Object.assign(dispose,{scrub,play,resize})
}
`
const titleReact=String.raw`'use client'
import { useEffect, useRef } from 'react'
import { bindTitle, type TitlePlayback } from './title.mjs'

type LiveTitleProps = {
  as?: 'h1' | 'h2' | 'h3'
  children: string
  duration?: number
  accent?: string
  progress?: number
  className?: string
}

export default function LiveTitle({as: Tag = 'h2',children,duration,accent,progress,className}: LiveTitleProps){
  const node = useRef<HTMLHeadingElement>(null)
  const title = useRef<TitlePlayback | null>(null)
  const autoplay = progress === undefined
  useEffect(()=>{
    if(!node.current || !children.trim()) return
    const handle = bindTitle(node.current,{duration,accent,autoplay})
    title.current = handle
    return ()=>{
      handle()
      title.current = null
    }
  },[Tag,children,autoplay,accent,duration,className])
  useEffect(()=>{
    if(progress !== undefined) title.current?.scrub(progress)
  },[progress,Tag,children,autoplay,accent,duration,className])
  return <Tag ref={node} data-motion="__CODE__" className={className}>{children}</Tag>
}
`
const titleTypes=String.raw`export type TitleOptions = {
  /** Play once on entry. Use false when an existing scene drives scrub(). */
  autoplay?: boolean | undefined
  duration?: number | undefined
  accent?: string | undefined
}
export type TitlePlayback = (() => void) & {
  scrub(progress: number): void
  play(): void
  resize(): void
}
export declare function bindTitle(host: HTMLElement, options?: TitleOptions): TitlePlayback
`

function titleScript(code,module,body){
 const lib=module.replace(/^const packagedFaces=.*$/m,'const packagedFaces=[]').replace(/^export /gm,'')
 const binder=body.replace(/^import [^\n]+\n/,'').replace(/^export /gm,'')
 const init=[
   'function enter(){',
   '  for(const heading of document.querySelectorAll(\'[data-taste-title="'+code+'"]\')){',
   '    if(heading.childNodes.length!==1||!heading.firstChild?.data?.trim())continue',
   "    if(!['H1','H2','H3','H4','H5','H6','P','SPAN'].includes(heading.nodeName))continue",
   '    bindTitle(heading,{once:true})',
   '  }',
   '}',
   "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enter,{once:true})",
   'else enter()'
 ].join('\n')
 return ['// Taste · '+code+' · page typography, no runtime dependencies',";(()=>{'use strict'",lib,binder,init,'})()',''].join('\n')
}

function addTitleFiles(files,cfg,row,engine){
 const point=inlineTitles[cfg.effect]
 const native=point&&engine.includes('dispose.fitsTitle=')
 const followsSound=cfg.effect==='pool'&&engine.includes('function bindHeading(')
 if(native){
   files['title.mjs']=titleBinding.replace('__LANDING__',JSON.stringify([cfg.effect,...point]))
   const code={"focus":"T001","slant":"T012","reading":"T014","broadside":"T031","aperture":"T033","dissolve":"T040","press":"T044","rasterCloud":"T051","corners":"T063","flatten":"T065","printHead":"T069","wordCrest":"T081"}[cfg.effect]
   files['live.js']=titleScript(code,engine,files['title.mjs'])
   files['title.d.mts']=titleTypes
   files['LiveTitle.tsx']=titleReact.replace('__CODE__',row.code)
   const info=[
    '## Use the page’s own heading','',
    'This copy follows the heading’s CSS font, weight, tracking, color and actual line breaks. It plays once for '+point[2]+' ms as the heading enters view. The heading returns to plain HTML. A visitor who requests reduced motion or forced colors sees that HTML throughout.','',
    'Set your own short title first. Use a single text node with one or two lines in a block heading. Keep icons, buttons, links and separately styled words outside it. Give the letters enough contrast, including the accent. The helper uses ordinary horizontal left-to-right text and skips unsupported layouts.','',
    'For a local HTML file, copy live.js next to the page. It uses the project’s existing CSS, needs no import or server, and runs once when a matching title enters view. The heading can use any CSS class. Keep the matching data attribute.','',
    '~~~html','<h2 class="chapterTitle" data-taste-title="'+code+'" data-motion="'+row.code+'">Auf den Feldern</h2>','<script defer src="./live.js"></scr'+'ipt>','~~~','',
    '~~~tsx',"import LiveTitle from './LiveTitle'",'<LiveTitle as="h2" className="chapterTitle">{chapter.name}</LiveTitle>','~~~','',
    '~~~js',"import { bindTitle } from './title.mjs'","const title = bindTitle(document.querySelector('h2.chapterTitle'))","// When removing this view, run title() to disconnect it.",'~~~','',
    'For a heading tied to a real transition, pass autoplay false and call title.scrub(fraction) as the transition advances. The React equivalent is progress={fraction}. Supply a number between 0 and 1. Both endpoints restore the selectable text. Call title.resize() after changing the page’s font or theme while the animation is active. Set duration to 0 for an instant change. On its own the heading needs no controls.',''
   ].join('\n')
   const at=files['SKILL.md'].indexOf('## Use the page’s own heading')
   files['SKILL.md']=(at<0?files['SKILL.md']:files['SKILL.md'].slice(0,at)).trimEnd()+'\n\n'+info
   files['README.md']+='\n'+info
 }
 const media=cfg.imageSource||row.photo
 files['CLAUDE.md']=[
   '# '+row.name,'',
   'Read SKILL.md for the source timing and README.md for the integration API. Start by opening preview.html locally to see the motion. It is a snapshot. Apply edits to the project code.','',
   native?'For a page heading, use LiveTitle.tsx for React, live.js for an offline HTML page or bindTitle from title.mjs when a scene supplies timing. Use the existing page font and real heading text. Start with the one-time arrival. Reuse an existing transition only when the timing explains something.':
   followsSound?'For a player title, use WaveTitle.tsx or bindHeading. Map progress to the media clock. Keep the original text at rest.':
   'Use Component.tsx or mount from replay.mjs in an existing composition. Give the wrapper a measured size and preserve an accessible copy. Start from settings.json. Keep text, fonts, colors and the trigger editable.','',
   media?'The reference uses media. Choose an existing project photo or a suitable local asset with its source. Preserve the crop and credit. Check PHOTO.txt when supplied. If no relevant image is available, choose a type-only treatment.':
   'This treatment can use local type and code alone. Check the real font in the browser. Do not request generated artwork for this effect.','',
   'Test the actual headline at 320, 390 and desktop widths. Pause halfway and on the last moving frame. Check for an unintended second word, a disappearing label, clipped accents or a jump to another baseline. Verify reduced motion. Keep progress in the integration code. Avoid adding a visible control to demonstrate the effect.',''
 ].join('\n')
}

export function motionFiles(row,settings,engine,guide,license,faces=[]){
 if(!/^T\d{3}$/.test(row.code))throw Error('Missing motion ID')
 const cfg={...settings,effect:row.settings.effect}
 if(cfg.userPhoto)delete cfg.defaultSilhouette
 delete cfg.userPhoto
 const registered=faces.map(({name,style,weight,source})=>({name,style,weight,source}))
 const module=isolate(engine,cfg.effect).replace('const packagedFaces=[]',()=> 'const packagedFaces='+JSON.stringify(registered))
 const json=JSON.stringify(cfg,null,2)
 const safe=json.replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026')
 const title=row.name.replace(/[^ \p{L}\d'-]/gu,'')
 const script=module+'\nconst playback=mount(document.querySelector("main"),'+safe+')\n'
 const preview='<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title>\n<style>body{margin:0}main{width:100%;height:100vh;height:100dvh}</style>\n<main data-motion="'+row.code+'"></main>\n<script type="module">\n'+script.replaceAll(/<\/script/gi,'<\\/script')+'</script>\n</html>\n'
 const readme=[
  '# '+row.name,'',row.method,'',row.customize,'',
  'Open preview.html offline to see this exact export. It contains a snapshot of the settings and its own copy of the renderer.',
  '',
  '## React or Next.js',
  '',
  'Copy the directory into a project with JSON module imports enabled. This example assumes the export is in a folder named `'+row.code+'` next to the page. Adjust the import path for your project.',
  '',
  '```tsx',
  "import TextMotion from './"+row.code+"/Component'",
  '',
  'export default function Page() {',
  '  return <TextMotion />',
  '}',
  '```',
  '',
  'Change `settings.json` or pass a stable `options` object to TextMotion. For a live value, set the `progress` prop between zero and one from a client component. Omit it for independent playback.',
  '',
  '## HTML and JavaScript',
  '',
  'Give the host a width and a height. Serve the folder locally and use the following module code.',
  '',
  '~~~js',
  "import { mount } from './replay.mjs'",
  "const preset = await fetch('./settings.json').then(r=>r.json())",
  "const stop = mount(document.querySelector('main'), preset)",
  '// stop.scrub(0.5) holds the midpoint. stop.play() resumes. stop() releases the host.',
  '~~~',
  '',
  'Independent playback waits until a third of the artwork is in view. A tall artwork uses a third of the available window instead. A scrub follows its source even outside the viewport. Keep a paused page, track or video in charge of its own timing.','',
  'Duration uses milliseconds. Tracking uses em. Set font to a CSS family stack and load the face in the host, then call stop.resize() if it arrives later. A newline starts a new row. The variations array holds further phrases when the design cycles between phrases. Provide equivalent HTML heading text if the words are a heading. For purely decorative copies, hide the canvas host from assistive technology.',
  '',
  ...(settings.effect==='bitmap'?[
    '## Place a pixel title on a photograph','',
    'Use fieldOpacity 1 for the complete inverse stencil. Use 0 for a two-colour wave confined to the title. Choose ink and accent with sufficient contrast on the surrounding surface. Set cellScale to the fraction of the type size covered by a single cell, starting at 0.035. Test the narrowest stroke at mobile width. For an entrance effect, hold on the corresponding live HTML heading at the end.',''
  ]:settings.effect==='orbitGap'?[
    '## Place a rotating badge','',
    'Use a single short word on either side of one space. Set badgeSize to a positive multiple of the font size, up to 1.4, and give the heading some extra width. Pass a square alpha image as imageSource. The badge turns to face the reader and rests between the words, including when motion is reduced. Set badgeSize back to zero for a disc moving up and down the rows.',''
  ]:settings.effect==='threadedTitle'?[
    '## Connect the phrases','',
    'Set two short phrases with one line break. Use lineWidth to match a stroke elsewhere in your design as a fraction of the heading width. When animating once, stop near 0.72 to leave the full phrase in place.',''
  ]:settings.effect==='insert'?[
    '## Place an object between words','',
    'Give the title two words. Omit imageSource when you place a real product, video or model in the gap. Set centerSlot to the fraction of the heading width that should remain open (for example 0.38). Set stackBelow to the width where the product drops below the heading. Use stackMedia instead for a CSS media query such as (max-aspect-ratio: 7/6). Move the object with the same breakpoint in CSS. The reduced motion view preserves the gap.',''
  ]:settings.effect==='seamRoll'?[
    '## Use an external photograph','',
    'To let a photograph extend outside the text, set externalSeam to true and background to transparent. Set seamStart and seamEnd to fractions of the heading width. Use onSeam to clip the photograph on that exact line. The key color is used on the left and accent on the right. When stackMedia matches, the seam runs from top to bottom and the callback uses height instead.','',
    '~~~js',
    "const photo = document.querySelector('.photo')",
    'const settings = { ...preset, background: "transparent", externalSeam: true,',
    '  seamStart: .96, seamEnd: .48, stackMedia: "(max-width: 700px)",',
    '  onSeam(at, axis) {',
    '    const pct = at * 100 + "%"',
    '    photo.style.clipPath = axis === "x" ? "inset(0 0 0 " + pct + ")" : "inset(" + pct + " 0 0)"',
    '  }',
    '}',
    '~~~','',
    'The example assumes the same sized layers. If the heading is smaller than the photograph, offset the mask by its left or top edge, then multiply the fraction by the heading width or height. Keep both ink colors legible in the resting frame.',''
  ]:[]),
  '## Reduced motion',
  '',row.reduced,'',
  '## Visual reference',
  '',row.site+' · '+row.source,'',row.recording||row.url,'',
  'The example is an independent interpretation. Website captures are excluded. The code license covers the implementation.',
  '',
  '## Fonts','',
  faces.length?'The local renderer embeds '+faces.map(f=>f.name).join(' and ')+'. Retain the accompanying font notices and confirm redistribution rights when supplying your own face. Set font in options to use another family provided by the host.':'The preview uses fonts installed on your device. Supply custom faces in the host before mounting.'
 ].join('\n')+'\n'
 const files={'Component.tsx':tsx.replace('__CODE__',row.code),'replay.mjs':module,'replay.d.mts':declaration,'settings.json':json+'\n','preview.html':preview,'SKILL.md':guide,'README.md':readme,'LICENSE.txt':license}
 if(cfg.effect==='pool'&&module.includes('export function bindHeading(')){
   files['WaveTitle.tsx']=waveTitle.replace('__CODE__',row.code)
   files['replay.d.mts']+='export type HeadingPlayback = (() => void) & { scrub(progress: number): void, resize(): void }\nexport declare function bindHeading(heading: HTMLElement, options?: { amplitude?: number }): HeadingPlayback\n'
   const doc=[
    '', '## Follow an existing title','',
    'Use WaveTitle.tsx for an h1, h2 or h3 with one plain text child. Supply progress from the action already on screen. Values 0 and 1 keep the original title visible. The same text stays selectable while the wave crosses its letters. The browser handles line wrapping. Set the font, weight, tracking and color in the heading’s CSS.','',
    '~~~tsx','<WaveTitle as="h2" className="track" progress={Math.min(1, beats / 2)}>Underpass</WaveTitle>','~~~','',
    'For HTML, bind the page’s plain text heading. Keep controls and icons outside that element. Here an audio player provides the first two beats. Reversing or seeking updates the same title.','',
    '~~~js',"import { bindHeading } from './replay.mjs'","const title = bindHeading(document.querySelector('h2'), { amplitude: .39 })","const music = document.querySelector('audio')",'const bpm = 120','let frame = 0','function tick() {','  cancelAnimationFrame(frame)','  title.scrub(music.currentTime * bpm / 120)','  if (!music.paused && !music.ended) frame = requestAnimationFrame(tick)','}',"const events = ['playing','seeked','pause','ended']","events.forEach(name => music.addEventListener(name, tick))",'tick()','function dispose() {','  cancelAnimationFrame(frame)','  events.forEach(name => music.removeEventListener(name, tick))','  title()','}','~~~','',
    'On unmount call dispose(). In reduced motion or forced colors the native heading remains unchanged. Keep body copy and the reading order out of the effect. Compare the first frame and the resting title at desktop and phone widths.',''
   ].join('\n')
   if(!files['SKILL.md'].includes(doc.trim().split('\n')[0]))files['SKILL.md']+=doc
   files['README.md']+=doc
 }else if(cfg.effect==='editionStamp'){
   const doc=['','## Keep a chapter heading in place','',
     'For a heading that should remain readable throughout, use the parent heading’s plain text and place the renderer in an absolutely positioned, aria-hidden span over the text. Keep the parent at position relative and set the span to inset 0. Leave the HTML fully visible.','',
     'Pass matchHeading as true, the exact text, font, weight and color of the original heading, and a transparent background. Two to seven rows receive the same moving impression at different times. Set accent and shadowColor to the two inks. Keep both legible on the page. A linked example in the Goldberg Variations uses two staggered passes for the two voices of the canon.','',
     'When the system requests reduced motion, hide the added span. Also hide it at both ends of the passage and call the returned cleanup function when leaving the view. For the independent repeating poster use the original settings.',''].join('\n')
   if(!files['SKILL.md'].includes(doc.trim().split('\n')[0]))files['SKILL.md']+=doc
   files['README.md']+=doc
 }else files['replay.d.mts']=declaration.replace(' matchHeading?: boolean\n','')
 addTitleFiles(files,cfg,row,module)
 for(const f of faces)files[f.notice]=f.terms
 if(row.photo&&!settings.userPhoto)files['PHOTO.txt']=[row.photo.title,row.photo.creator,row.photo.source,row.photo.license,row.photo.licenseUrl,'Replace this example with your own photography when publishing.'].join('\n')+'\n'
 return new Map(Object.entries(files).map(([k,v])=>[k,encode(v)]))
}

// Measured with each shipped image in place. A fallback tint is hidden while a photo covers it.
const accentEffects=["glint","materials","embers","stairs","tumble","reading","stars","glass","quote","void","tickets","ribbon","planes","aperture","lens","platter","register","interference","rebus","filaments","rasterCloud","turnover","terminalColumns","grooves","forkTitle","seamRoll","door","opposedRails","ringSigns","hingeTitle","printHead","scanHighlight","rollSelect","metricWindow","threadedTitle","tiltedCredits","logoSpacer","editionStamp","routeCuts","wordWake","gloss","echoDisc","initialField","closingRail","captionIndex","headlineAside","followingPrint","footnoteWake"]
const amplitudeEffects=["focus","blast","mist","jostle","slant","tumble","cleft","dissolve","register","pool","press","gather","interference","rebus","filaments","rasterCloud","pixelBreak","rollSelect","threadedTitle","tiltedCredits","tuckedLine","logoSpacer","wordCrest","echoDisc","letterSlide","turningStrip","closingRail","cursorPress","updraft","followingPrint","footnoteWake"]
export function motionControls(row){
 const opt=row.settings,e=opt.effect,controls={}
 const has=names=>names.split(' ').includes(e)
 const entry=(id,label,type,attrs={})=>controls[id]={label,type,...attrs}
 const number=(id,label,min,max,step=1,value)=>entry(id,label,'number',{min,max,step,...(value!=null?{value}:{})})
 const str=(id,label,maxLength=140)=>entry(id,label,'string',{maxLength})
 const color=(id,label,value)=>entry(id,label,'color',value?{value}:{})
 str('text','Text',480)
 if(opt.variations)entry('variations',e==='gloss'?'Handwriting':'More phrases','phrases',{maxLength:900})
 str('font','Font family');number('weight','Weight',100,1000)
 number('duration','Length, ms',300,120000)
 if(e==='threadedTitle')number('lineWidth','Stroke width',.0005,.024,.0005,.002)
 if(e==='orbitGap')number('badgeSize','Badge size',0,1.4,.01,0)
 if(e==='metricWindow')number('roundness','Corner radius',0,.5,.01,.24)
 if(e==='nameLanes')entry('laps','Laps per lane','numbers',{min:-8,max:8,whole:true,minItems:1})
 if(e==='monument'){number('aperture','Opening',.26,.9,.01);number('copies','Echoes',0,9)}
 if(e==='cursorPress')number('falloff','Range',.05,.6,.01)
 if(e==='bitmap'){
   number('cellScale','Cell size',.008,.12,.001,.049)
   number('fieldOpacity','Outside the letters',0,1,.01,1)
   color('accent','Inside the letters','#f69b3a')
 }
 if(e==='captionIndex'){
   number('gutter','Gap',.015,.25,.005)
   number('idleOpacity','Inactive labels',0,1,.01)
 }
 if(e==='letterSlide')number('position','Letter index',0,480)
 if(e==='echoDisc')number('copies','Echoes',1,16)
 if(e==='initialField')number('cycles','Cycles',1,9)
 if(has('travelCounter inlineLoader'))number('limit','Count to',1,999999)
 if(e==='wordWake')number('copies','Labels',2,36)
 if(has('wordCrest updraft'))number('origin','Peak',0,1,.01)
 if(e==='routeCuts')entry('profile','Profile · 0 to 1','numbers',{min:0,max:1,whole:false,minItems:2})
 if(e==='gloss')str('secondaryFont','Handwriting')
 if(e==='editionStamp')number('rows','Copies high',3,14)
 if(has('gloss capCompression spindle inlineLoader headlineAside followingPrint footnoteWake turningStrip editionStamp aftertrack'))number('subjectScale','Subject scale',.25,1.3,.01,1)
 if(e==='grooves')number('rings','Rings',12,128)
 if(e==='opposedRails')number('rows','Rows',2,9)
 if(e==='hingeTitle')str('separator','Separator',4)
 if(e==='register')color('shadowColor','Second plate','#467ed2')
 if(e==='filaments')color('shadowColor','Light behind the word','#3975cc')
 if(e==='autograph')str('secondaryFont','Companion font')
 if(has('inlineLoader rebus'))str('replaceGlyph','Replace glyph',4)
 if(e==='rasterCloud')number('bands','Opening bands',1,8,1,3)
 if(e==='printHead')number('panels','Shutters',4,36)
 if(has('scoreboard pixelBreak'))number('columns','Columns',24,168)
 if(has('scoreboard'))entry('stopCentered','Settle on one label','boolean',{value:false})
 if(row.photo||has('insert turnover rebus orbitGap'))entry('imageSource',e==='rebus'?'Brand object':'Surface image','image')
 if(e!=='echoDisc')color('color','Ink')
 color('background','Paper')
 if(accentEffects.includes(e))color('accent','Accent')
 if(amplitudeEffects.includes(e))number('amplitude',e==='logoSpacer'?'Motion · wide':'Motion',0,has('logoSpacer closingRail followingPrint')?1:2.4,.01,1)
 number('lineHeight','Line spacing',.65,2.4,.01,.98)
 number('size','Scale',.25,1.8,.01,1)
 number('tracking','Tracking, em',-.18,.5,.001,/Impact|Courier/.test(opt.font)?-.014:-.038)
 entry('align','Align lines','choice',{choices:['left','center','right']})
 entry('italic','Italic','boolean',{value:false})
 entry('loop','Loop','boolean',{value:true})
 return controls
}

export function checkedValue(key,c,v){
 const invalid=message=>{throw Error(c.label+' '+message)}
 switch(c.type){
   case 'number':
     if(v===null||typeof v==='boolean'||Array.isArray(v)||!String(v).trim()||!Number.isFinite(Number(v))||Number(v)<c.min||Number(v)>c.max||c.step===1&&!Number.isSafeInteger(Number(v)))invalid('must be '+(c.step===1?'an integer ':'')+'between '+c.min+' and '+c.max+'.')
     return Number(v)
   case 'color':
     if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))invalid('needs six hexadecimal digits, such as #AABBCC.')
     return v
   case 'boolean':
     if(![true,false,'true','false'].includes(v))invalid('must be true or false.')
     return String(v)==='true'
   case 'choice':
     if(!c.choices.includes(v))invalid('must be one of '+c.choices.join(', ')+'.')
     return v
   case 'numbers':{
     const arr=Array.isArray(v)?v:String(v).split(/[,\s]+/).filter(Boolean).map(Number)
     if(arr.length<c.minItems||arr.length>500||arr.some(n=>!Number.isFinite(n)||c.whole&&!Number.isInteger(n)||n<c.min||n>c.max))invalid('needs at least '+c.minItems+' '+(c.whole?'whole numbers':'numbers')+' between '+c.min+' and '+c.max+'.')
     return arr
   }
   case 'phrases':{
     if(!Array.isArray(v)||v.some(t=>typeof t!=='string'||!t.trim())||v.join('\n\n').length>c.maxLength)invalid('needs a list of phrases, up to '+c.maxLength+' characters in total.')
     return v
   }
   case 'string':
     if(typeof v!=='string'||(key==='text'||/font$/i.test(key))&&!v.trim()||v.length>c.maxLength)invalid('needs 1–'+c.maxLength+' characters.')
     return v
   default:invalid('needs a local image.')
 }
}
