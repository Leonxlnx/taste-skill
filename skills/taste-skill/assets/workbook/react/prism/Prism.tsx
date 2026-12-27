'use client'

import { useEffect, useLayoutEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import './prism.css'

type Position = { x: number; y: number }
export type View = Position & { zoom: number }
type Rect = { x:number; y:number; width:number; height:number }
export interface Frame extends View {
  /** Pixel coordinates in the photograph at the time of capture. */
  source: Rect
}
export interface PrismProps {
  src: string
  alt: string
  /** Normalized focal point. Tapping the picture picks another. */
  focus?: Position
  /** Normalized position of the principal subject at rest. */
  center?: Position
  /** Two short words placed on either side of the subject. */
  title?: readonly [string, string]
  /** Unitless SVG path in original photograph coordinates. */
  outline?: string
  /** Mirror a narrow strip at a plain boundary for a full-height composition. */
  matte?: boolean
  credit?: { author: string; label?: string; href: string }
  name?: string
  onCapture?: (shot: Frame) => void
  /** Choose one of two proofs. The selection can continue the story below. */
  onSelect?: (shot: Frame) => void
  /** Optional links beside the camera name on the first frame. */
  tools?: ReactNode
  titleLevel?: 'h1' | 'h2'
  className?: string
}

const lo = 1, hi = 5
const marks = [1,1.5,2,2.5,3,3.5,4,4.5,5]
const pin = (v:number,a:number,b:number) => Math.min(b,Math.max(a,v))
const unit = (v:number) => pin(Number.isFinite(v) ? v : .5,0,1)
const mix = (x:number,y:number,t:number) => x + (y-x)*t
const defaultPoint = { x:.5,y:.5 }
const round = (z:number) => Math.round(pin(z,lo,hi)*20)/20
const number = (n:number) => Number(n.toFixed(2)).toString()+'×'
const fraction = (z:number) => (z-lo)/(hi-lo)
const PI = Math.PI
const arc = 116
const all = Array.from({length:145},(_,n)=>({i:n-32,a:(n-32)*arc/80}))
const ticks = all.map(({i,a})=>{
  const mid=i%10===0,quarter=i%5===0, line=mid?24:quarter?17:10
  return <line key={i} x1={0} x2={0} y1={-320} y2={line-320} strokeWidth={mid?2.45:1.55} strokeLinecap="round" opacity={i<0||i>80?.12:mid?1:.6} transform={'rotate('+a+')'} />
})
const steps=marks.map(z=>(
  <text key={z} x={0} y={-264} transform={'rotate('+fraction(z)*arc+')'} textAnchor="middle">{z}</text>
))

/** Reproject from image space on every layout change, preserving focal point.
 * At 1x an editorial matte can extend the sky and snow into the bleed.
 * Above 1x the crop is always contained in the photograph if it can fill.
 */
function project(img:HTMLImageElement, w:number,h:number, view:View, center:Position, matte:boolean){
  const iw=img.naturalWidth,ih=img.naturalHeight
  const portrait=w/h<.85
  const base=matte ? h*(portrait?.78:.998)/ih : Math.max(w/iw,h/ih)
  const scale=base*view.zoom
  const bw=iw*scale,bh=ih*scale
  const take=unit((view.zoom-1)*1.12)
  const xRef=mix(center.x,view.x,take)
  const yRef=mix(center.y,view.y,take)
  // A slightly lower rest leaves space for the title on a tall screen.
  const x=w*.5-bw*xRef
  const y=h*mix(portrait?.57:.47,.47,take)-bh*yRef
  const edge=(pos:number,box:number,image:number)=>{
    if(image<box)return pin(pos,0,box-image)
    return pin(pos,box-image,0)
  }
  const left=edge(x,w,bw),top=edge(y,h,bh)
  const cut={x:Math.max(-left/scale,0),y:Math.max(-top/scale,0),width:Math.min(w/scale,iw),height:Math.min(h/scale,ih)}
  return {left,top,bw,bh,scale,cut}
}

function drawPhoto(ctx:CanvasRenderingContext2D,img:HTMLImageElement,w:number,h:number,box:ReturnType<typeof project>){
  const {left,top,bw,bh}=box,iw=img.naturalWidth,ih=img.naturalHeight
  // Reflect a short strip at quiet photo edges, only where the matte is visible.
  // The actual crop is exclusively made from original photograph pixels.
  const stretch=(start:number,size:number,full:number,source:number)=>{
    const spans=[[0,source,start,size,1]]
    const strip=(length:number)=>Math.min(.135*source,Math.max(1,length*source/size))
    // Negative coords are in the reflected context. Overlap the edge by
    // half a CSS pixel to suppress cracks after rounding a fractional DPR.
    if(start>.01)spans.push([0,strip(start),-start-.5,start+.5,-1])
    const rem=full-(start+size)
    if(rem>.01)spans.push([source-strip(rem),strip(rem),-full,rem+.5,-1])
    return spans
  }
  const horizontal=stretch(left,bw,w,iw),vertical=stretch(top,bh,h,ih)
  for(const [sx,sw,dx,dw,fx] of horizontal)
    for(const [sy,sh,dy,dh,fy] of vertical){
      if(fx===1&&fy===1){
        ctx.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh)
      }else{
        ctx.save()
        ctx.scale(fx,fy)
        ctx.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh)
        ctx.restore()
      }
    }
}

function headline(ctx:CanvasRenderingContext2D,w:number,h:number,box:ReturnType<typeof project>,img:HTMLImageElement,
                  view:View,center:Position,title:readonly [string,string],outline:Path2D|null){
  const alpha=1-unit((view.zoom-1)/.42)
  if(!alpha)return
  const compact=w/h<.85, mark=box.left+box.bw*center.x
  const [before,after]=title
  const face='InkPress, Instrument, "Helvetica Neue", Arial, sans-serif'
  ctx.save()
  const t=ctx as CanvasRenderingContext2D & {letterSpacing?:string}
  if('letterSpacing' in ctx)t.letterSpacing='-5px'
  ctx.font='795 100px '+face
  const spacing=compact?.019*w:Math.min(.066*w,.102*h)
  const gap=compact?spacing:spacing*(outline?1.26:1.55)
  const a=ctx.measureText(before).width,b=ctx.measureText(after).width
  const size=Math.max(1,Math.min(compact?.206*w:.32*h,100*(Math.min(w-mark,mark)-gap-.045*w)/Math.max(a,b,1)))
  const baseline=(compact?Math.max(h*.198,box.top+box.bh*.176):h*.46)-(1-alpha)*h*.06
  ctx.globalAlpha=alpha
  ctx.font='795 '+size+'px '+face
  if('letterSpacing' in ctx)t.letterSpacing=(-size*.05)+'px'
  ctx.fillStyle=getComputedStyle(ctx.canvas).color
  ctx.textAlign='right'
  ctx.fillText(before,mark-gap,baseline)
  ctx.textAlign='left'
  ctx.fillText(after,mark+gap,baseline)
  if(outline){
    ctx.globalAlpha=1
    ctx.translate(box.left,box.top)
    ctx.scale(box.scale,box.scale)
    ctx.clip(outline)
    ctx.drawImage(img,0,0)
  }
  ctx.restore()
}

// An actual iris. Nine curved leaves close around the optical centre.
// The radius follows a quick close and a slower recovery.
function shutters(ctx:CanvasRenderingContext2D,w:number,h:number,u:number){
  const count=9,step=2*PI/count, radius=Math.hypot(w*.5,h*.5)+1
  const open=u<.37?1-Math.pow(u/.37,1.65):1-Math.pow(1-unit((u-.39)/.61),1.85)
  const r=radius*open
  ctx.save()
  ctx.translate(w*.5,h*.5)
  ctx.rotate(open*.64)
  for(let i=0;i<count;i++){
    ctx.rotate(step)
    const wedge = step+.003
    const px=Math.cos(wedge)*r,py=Math.sin(wedge)*r
    const out=radius*1.65
    const ux=(r+.7*out)*.5,uy=radius*.335
    ctx.beginPath()
    ctx.moveTo(r,0)
    ctx.bezierCurveTo(r, r*step/3,px+py*.24,py-px*.24,px,py)
    ctx.quadraticCurveTo(ux*Math.cos(wedge)-uy*Math.sin(wedge),ux*Math.sin(wedge)+uy*Math.cos(wedge),out*Math.cos(wedge),out*Math.sin(wedge))
    ctx.lineTo(out,0)
    ctx.quadraticCurveTo(ux,uy,r,0)
    ctx.closePath()
    const shade=ctx.createLinearGradient(0,0,out*.32,radius*.27)
    shade.addColorStop(0,'#0e1114')
    shade.addColorStop(.64,'#25272a')
    shade.addColorStop(1,'#0c1012')
    ctx.fillStyle=shade
    ctx.strokeStyle='#17191c'
    ctx.lineWidth=1.5
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

function Icon({shape}:{shape:'revert'|'close'|'compare'|'logo'|'right'|'info'|'left'|'saved'}){
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" width="21" height="21" aria-hidden="true">
    {shape==='logo'?<g stroke="var(--fg-paper)" strokeWidth="1.15" fill="currentColor">{Array.from({length:6},(_,i)=>
      <path key={i} d="M2.21 7.12A10.95 10.95 0 0 1 14.54 1.33L18.21 7.68H1.95Z" transform={'rotate('+i*60+' 12 12)'} />)}</g>:
     shape==='revert'?<path d="M4 10a8 8 0 1 1 2.3 7.5M4 4v6h6"/>:
     shape==='info'?<><circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.3"/></>:
     shape==='close'?<path d="m6 6 12 12M6 18 18 6"/>:
     shape==='saved'?<path d="m4 12 5 5L20 6"/>:
     shape==='compare'?<path d="M9 5H3v14h6m6 0h6V5h-6m-3-3v20"/>:
     shape==='left'?<path d="m14 5-7 7 7 7"/>:<path d="m10 5 7 7-7 7"/>}
  </svg>
}

function Sheet({shot,img,index,choose}:{shot:Frame;img:HTMLImageElement;index:number;choose:()=>void}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current
    if(!canvas)return
    const {x,y,width,height}=shot.source
    const ratio=Math.min(1,1250/Math.max(width,height))
    canvas.width=Math.max(1,Math.round(width*ratio))
    canvas.height=Math.max(1,Math.round(height*ratio))
    canvas.getContext('2d')?.drawImage(img,x,y,width,height,0,0,canvas.width,canvas.height)
  },[shot,img])
  return <button type="button" className="fg-sheet" onClick={choose}>
    <canvas ref={ref} aria-hidden="true" />
    <span><span>{number(shot.zoom)}</span><span>Use frame {index+1} <Icon shape="right"/></span></span>
  </button>
}

type Runtime = {
  draw:(next:View,snap?:boolean)=>void
  expose:()=>Frame|undefined
  point:(clientX:number,clientY:number)=>View
  clean:()=>void
}
type Result = 'compose'|'compare'
const ease = (x:number) => (1-Math.pow(1-unit(x),3))

function camera(canvas:HTMLCanvasElement,dial:SVGGElement,head:HTMLElement,img:HTMLImageElement,
                render:{center:Position;matte:boolean;title?:readonly [string,string];outline?:string},initial:View):Runtime {
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)throw Error('Use the native photograph')
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const {center,title,matte}=render
  const outline=render.outline?new Path2D(render.outline):null
  let start=initial,now=initial,dest=initial
  let t0=0,arrival=0,shutter=-Infinity
  let w=1,h=1,ratio=1,job=0
  let removed=false
  function move(t:number){
    const elapsed=t-t0
    const dt=arrival-t0
    if(reduced.matches||t>=arrival||dt<=0){
      now=dest
      return
    }
    const p=ease(elapsed/dt)
    now={x:mix(start.x,dest.x,p),y:mix(start.y,dest.y,p),zoom:mix(start.zoom,dest.zoom,p)}
  }
  function paint(time:number){
    job=0
    move(time)
    const b=project(img,w,h,now,center,matte)
    drawPhoto(ctx!,img,w,h,b)
    if(title)headline(ctx!,w,h,b,img,now,center,title,outline)
    dial.setAttribute('transform','rotate('+(-fraction(now.zoom)*arc)+')')
    const passage=(time-shutter)/405
    if(!reduced.matches&&passage>=0&&passage<1)shutters(ctx!,w,h,passage)
    // Keep the focus brackets aligned with the same detail across zoom levels.
    const fp={x:b.left+b.bw*now.x,y:b.top+b.bh*now.y}
    const px=pin(fp.x,40,w-40),py=pin(fp.y,64,h-64)
    head.style.setProperty('--pos-x',px+'px')
    head.style.setProperty('--pos-y',py+'px')
    if(now!==dest||(!reduced.matches&&passage>=0&&passage<1))schedule()
  }
  function schedule(){
    if(!removed&&!job&&!document.hidden)job=requestAnimationFrame(paint)
  }
  function resize(){
    const a=canvas.getBoundingClientRect()
    if(!a.width||!a.height)return
    w=a.width;h=a.height
    ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2950000/(w*h)))
    const width=Math.round(w*ratio),height=Math.round(h*ratio)
    if(width!==canvas.width||height!==canvas.height){
      canvas.width=width;canvas.height=height
      ctx!.setTransform(ratio,0,0,ratio,0,0)
      ctx!.imageSmoothingEnabled=true
      ctx!.imageSmoothingQuality='medium'
    }
    schedule()
  }
  const ro=new ResizeObserver(resize)
  const onVisible=()=>{if(document.hidden){cancelAnimationFrame(job);job=0}else resize()}
  resize()
  ro.observe(canvas)
  void document.fonts.ready.then(schedule)
  if(title)void document.fonts.load('795 100px InkPress',title.join(' ')).then(schedule).catch(()=>{})
  reduced.addEventListener('change',schedule)
  document.addEventListener('visibilitychange',onVisible)
  function draw(view:View,instant=false){
    if(removed)return
    const t=performance.now()
    move(t)
    start=now;dest=view
    t0=t
    arrival=t+(instant||reduced.matches?0:Math.min(860,310+Math.abs(now.zoom-view.zoom)*174))
    schedule()
  }
  function expose(){
    if(!w||!h||removed)return
    // Freeze the selected framing. Always record the target rather than
    // whatever intermediate frame happened to be visible on a slow device.
    draw(dest,true)
    shutter=performance.now()
    return {...dest,source:project(img,w,h,dest,center,matte).cut}
  }
  function point(clientX:number,clientY:number){
    const {x,y}=canvas.getBoundingClientRect()
    const {left,top,bw,bh}=project(img,w,h,now,center,matte)
    return {x:unit((clientX-x-left)/bw),y:unit((clientY-y-top)/bh),zoom:Math.max(2,dest.zoom)}
  }
  function clean(){
    removed=true;cancelAnimationFrame(job);ro.disconnect()
    reduced.removeEventListener('change',schedule)
    document.removeEventListener('visibilitychange',onVisible)
  }
  return {draw,expose,point,clean}
}

function cameraView(initial:Position,z=1):View{
  return {x:unit(initial.x),y:unit(initial.y),zoom:round(z)}
}
const cannotRead = 'This photograph is unavailable.'

export function Prism(props:PrismProps){
  // A new photograph starts its own session. Other updates retain the shots.
  return <Photograph {...props} key={props.src}/>
}

function Photograph({src,alt,focus=defaultPoint,center=defaultPoint,title,outline,credit,matte=false,name='Fieldglass',onCapture,onSelect,tools,titleLevel:Heading='h2',className=''}:PrismProps){
  const [aim,setAim]=useState<View>(()=>cameraView(focus))
  const [stage,setStage]=useState<Result>('compose')
  const [held,setHeld]=useState<Frame[]>([])
  const [ready,setReady]=useState(false)
  const [issue,setIssue]=useState('')
  const [frame,setFrame]=useState(0)
  const [info,setInfo]=useState(false)
  const [status,setStatus]=useState('')
  const [tooClose,setTooClose]=useState(false)
  const p=useId()
  const real=useRef<HTMLImageElement>(null)
  const photo=useRef<HTMLCanvasElement>(null)
  const zero=useRef<SVGGElement>(null)
  const head=useRef<HTMLDivElement>(null)
  const dial=useRef<HTMLDivElement>(null)
  const shot=useRef<HTMLButtonElement>(null)
  const dismiss=useRef<HTMLButtonElement>(null)
  const details=useRef<HTMLButtonElement>(null)
  const timer=useRef(0)
  const runtime=useRef<Runtime|null>(null)
  const position=useRef<View>(aim)
  const anchor=useRef<{id:number;x:number;y:number;z:number;factor:number}|null>(null)
  const lastFrame=useRef(0)
  const frameCount=held.length
  const origin=aim.zoom===1
  const mode=stage==='compose'
  const firstWord=title?.[0],lastWord=title?.[1]
  useEffect(()=>{
    const img=real.current
    if(!img||!head.current||!photo.current||!zero.current)return
    let removed=false
    const ready=()=>{
      if(removed||!photo.current||!head.current||!zero.current||runtime.current)return
      try{
        runtime.current=camera(photo.current,zero.current,head.current,img,{
          title:firstWord&&lastWord?[firstWord,lastWord]:undefined,center:{x:unit(center.x),y:unit(center.y)},outline,matte
        },position.current)
        setReady(true);setIssue('')
      }catch{setReady(false);setIssue('The interactive view needs a browser with canvas support.')}
    }
    const error=()=>{if(!removed){setIssue(cannotRead);setReady(false)}}
    if(img.complete){if(img.naturalWidth)ready();else error()}
    img.addEventListener('load',ready)
    img.addEventListener('error',error)
    return ()=>{
      removed=true
      img.removeEventListener('load',ready)
      img.removeEventListener('error',error)
      runtime.current?.clean()
      runtime.current=null
      clearTimeout(timer.current)
    }
  },[src,center.x,center.y,firstWord,lastWord,outline,matte])
  function choose(view:View,instant=false){
    const next=cameraView(view,view.zoom)
    position.current=next
    setTooClose(false)
    runtime.current?.draw(next,instant)
    setAim(next)
  }
  function zoom(z:number,instant=false){
    choose(z<=1?cameraView(focus):{...position.current,zoom:z},instant)
  }
  // Focus the new controls only after React has attached the print or removed inert.
  const previousStage=useRef(stage)
  useLayoutEffect(()=>{
    if(stage===previousStage.current)return
    previousStage.current=stage
    const control=stage==='compare'?dismiss:shot
    control.current?.focus({preventScroll:true})
  },[stage])
  function close(){
    setStage('compose')
  }
  function compare(){
    if(held.length<2)return
    clearTimeout(timer.current)
    ++lastFrame.current
    setInfo(false)
    setStage('compare')
  }
  function revealInfo(){
    setInfo(v=>!v)
    details.current?.focus({preventScroll:true})
  }
  function capture(){
    const saved=runtime.current?.expose()
    if(!saved)return
    const last=held.at(-1)?.source
    const same=last&&(['x','y','width','height'] as const).every(k=>Math.abs(last[k]-saved.source[k])<.5)
    if(same){
      setTooClose(true)
      setStatus('Change the zoom or tap a different point before taking the next frame.')
      return
    }
    const next=[...held,saved].slice(-2)
    setTooClose(false)
    setHeld(next)
    setInfo(false)
    setFrame(k=>k+1)
    setStatus(next.length===1?'First frame saved. Change the zoom for the second.':'Two frames ready. Choose either to keep working.')
    clearTimeout(timer.current)
    const stamp=++lastFrame.current
    timer.current=window.setTimeout(()=>{
      if(stamp!==lastFrame.current)return
      if(next.length===2){
        setStage('compare')
      }else if(position.current.zoom===saved.zoom&&saved.zoom===1){
        zoom(2.5)
      }
    },window.matchMedia('(prefers-reduced-motion: reduce)').matches?30:530)
    onCapture?.(saved)
  }
  function begin(e:PointerEvent<HTMLDivElement>){
    if(!ready||e.button!==0||!e.isPrimary||anchor.current)return
    e.currentTarget.setPointerCapture(e.pointerId)
    const box=e.currentTarget.getBoundingClientRect()
    anchor.current={id:e.pointerId,x:e.clientX,y:e.clientY,z:position.current.zoom,factor:Math.max(box.width*.65,150)}
    e.currentTarget.dataset.moving='true'
  }
  function drag(e:PointerEvent<HTMLDivElement>){
    const a=anchor.current
    if(!a||e.pointerId!==a.id)return
    zoom(a.z+(a.x-e.clientX)/a.factor*(hi-lo),true)
  }
  function end(e:PointerEvent<HTMLDivElement>){
    const a=anchor.current
    if(!a||e.pointerId!==a.id)return
    anchor.current=null
    delete e.currentTarget.dataset.moving
    if(e.type==='pointerup'){
      if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<5){
        const {left,width,top}=e.currentTarget.getBoundingClientRect()
        const radius=(e.currentTarget.querySelector("svg")?.getBoundingClientRect().width || width)*320/720
        const radians=Math.atan2(e.clientX-left-width*.5,Math.max(1,top+radius-e.clientY))
        zoom(pin(Math.round((a.z+(hi-lo)*radians*180/PI/arc)*2)/2,lo,hi))
      }else zoom(Math.round(position.current.zoom*10)/10)
    }
  }
  function keys(e:KeyboardEvent<HTMLDivElement>){
    const z=position.current.zoom,delta=e.shiftKey?.1:.5
    const map:Record<string,number>={ArrowRight:z+delta,ArrowUp:z+delta,ArrowLeft:z-delta,ArrowDown:z-delta,Home:1,End:5}
    if(Object.hasOwn(map,e.key)){
      e.preventDefault();zoom(map[e.key])
    }
  }
  function clear(){
    clearTimeout(timer.current)
    ++lastFrame.current
    setHeld([])
    setStatus('Ready for a new pair.')
    choose(cameraView(focus))
    close()
  }
  const label=frameCount===0?'Take a picture':frameCount===1?'Take another picture':'Replace first frame'
  return <section className={'fg '+className} aria-label={name+' crop comparison'} data-zoom={aim.zoom} data-view={stage}
    data-loaded={ready} data-shots={frameCount} onKeyDown={e=>{
      if(e.key==='Escape'){
        if(!mode){e.stopPropagation();close()}
        else if(info){e.stopPropagation();setInfo(false);details.current?.focus()}
      }
    }}>
    <div className="fg-live" inert={!mode} aria-hidden={!mode}>
      <div className="fg-camera" ref={head}>
        <img ref={real} src={src} alt={alt} draggable={false} loading="eager"/>
        <canvas aria-hidden="true" ref={photo}/>
        <button type="button" className="fg-center" disabled={!ready} aria-label="Zoom into the subject"
            onClick={e=>{
              if(e.detail&&runtime.current)choose(runtime.current.point(e.clientX,e.clientY))
              else choose(cameraView(focus,2.5))
            }} />
        <span className="fg-target" key={(aim.x*100).toFixed(2)+'-'+(aim.y*100).toFixed(2)} aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" stroke="white" fill="none" strokeWidth="2">
            <path d="M2 14V2h12M34 2h12v12m0 20v12H34M14 46H2V34"/>
            <path d="M21 24h6M24 21v6"/>
          </svg>
        </span>
      </div>
      <div className="fg-top">
        <Heading className="fg-logo"><Icon shape="logo"/>{name}{title&&<span className="fg-announce">, {title.join(" ")}</span>}</Heading>
        {tools&&origin&&<div className="fg-tools">{tools}</div>}
        <div className="fg-options">
        {frameCount>1&&<button type="button" className="fg-control fg-compare" onClick={compare}><Icon shape="compare"/>Compare</button>}
        {!origin&&<button type="button" className="fg-control fg-home" onClick={()=>choose(cameraView(focus))} aria-label="Reset zoom"><Icon shape="revert"/><span>Reset</span></button>}
        {credit&&<button type="button" ref={details} onClick={revealInfo} className="fg-control fg-info" aria-label="About this photograph" aria-expanded={info} aria-controls={p+'-info'}><Icon shape={info?'close':'info'}/></button>}
        </div>
        {credit&&<div id={p+'-info'} className="fg-credits" hidden={!info}>
          <p>{alt}</p>
          <a target="_blank" rel="noreferrer" href={credit.href}>{credit.label||'Photograph'} by {credit.author} <Icon shape="right"/></a>
          <p>The dial shows digital magnification. You can compare the last two crops here.</p>
        </div>}
      </div>
      <div className="fg-rail" hidden={!ready}>
        <div className="fg-control-panel">
          <div className="fg-work">
            <div className="fg-pair" aria-hidden="true" data-taken={frameCount}>
              {[0,1].map(n=><span key={(held[n]?frame+n:0)+'f'+n}>
                {held[n]&&<img src={src} alt="" draggable={false} style={{
                  objectPosition: (held[n].x*100)+'% '+(held[n].y*100)+'%',
                  transformOrigin:(held[n].x*100)+'% '+(held[n].y*100)+'%',
                  transform:'scale('+held[n].zoom+')'
                }}/>}
              </span>)}
            </div>
            <div className="fg-how">{tooClose?'Choose a different crop':frameCount===0?'Compare two crops':frameCount===1?'Take a second shot':'Keep shooting'}</div>
          </div>
          <div className="fg-focus">
            <div className="fg-value"><output aria-hidden="true">{number(aim.zoom)}</output></div>
            <div className="fg-rotate" ref={dial} role="slider" aria-label="Zoom"
              aria-valuenow={aim.zoom} aria-valuetext={number(aim.zoom)} aria-valuemin={lo} aria-valuemax={hi} aria-orientation="horizontal"
              tabIndex={0} onKeyDown={keys}
              onPointerDown={begin} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
              <svg className="fg-ring" viewBox="-360 -338 720 151" aria-hidden="true">
                <g ref={zero}>{ticks}{steps}</g>
              </svg>
              <span className="fg-pointer"/>
            </div>
            <button type="button" className="fg-control fg-minus" aria-label="Zoom out" disabled={aim.zoom===lo} onClick={()=>zoom(aim.zoom-.5)}><Icon shape="left"/></button>
            <button type="button" className="fg-control fg-plus" aria-label="Zoom in" disabled={aim.zoom===hi} onClick={()=>zoom(aim.zoom+.5)}><Icon shape="right"/></button>
          </div>
          <div className="fg-actions">
            <button type="button" ref={shot} className="fg-take" aria-label={label} title={label} onClick={capture}><span/></button>
          </div>
        </div>
        <span role="status" className="fg-announce">{status}</span>
      </div>
      {issue&&<p className="fg-problem">{issue}</p>}
    </div>
    {!mode&&real.current&&<div className="fg-prints">
      <div className="fg-head">
        <h2>Choose your crop</h2>
        <button type="button" ref={dismiss} className="fg-control fg-back" onClick={close} aria-label="Return to camera"><Icon shape="close"/></button>
      </div>
      <div className="fg-comparison">
        {held.map((s,i)=><Sheet key={i} index={i} shot={s} img={real.current!} choose={()=>{choose(s);close();onSelect?.(s)}}/>)}
      </div>
      <div className="fg-restart">
        <button type="button" className="fg-control" onClick={clear}><Icon shape="revert"/>Start over</button>
      </div>
    </div>}
  </section>
}
