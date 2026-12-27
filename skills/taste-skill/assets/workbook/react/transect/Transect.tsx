'use client'

import { useEffect, useRef, useState } from "react"
import type { PointerEvent as ReactPointerEvent, CSSProperties } from "react"
import "./transect.css"

export type Exposure = {
  /** Oldest to newest. Supply local, aligned frames with the same aspect ratio. */
  src: string
  label: string
  alt: string
}

export type Position = {
  /** The selected observation. A frame index, never an interpolated date. */
  index: number
  /** Sampling position measured from the top of the original. */
  cut: number
}

export type TransectProps = {
  frames: readonly Exposure[]
  value: Position
  onChange: (selection: Position) => void
  /** 0 is an oblique view. At 1, all the observation rows face the reader. */
  unfold?: number
  className?: string
  /** The parent may supply its own equivalent date and slice controls. */
  controls?: boolean
  /** Marks the current observation along the edge without covering the data. */
  guide?: boolean
  onLoad?: (result: { available: number, failed: number }) => void
}
type Vec = [number, number]
type Ctx = CanvasRenderingContext2D
type Plane = { origin: Vec, across: Vec, down: Vec }
type Volume = { surface: Plane, time: Plane, edge: Plane }
type Layer = HTMLImageElement | "missing" | undefined
const minCut = .23
const maxCut = 1
const clamp = (x: number, lo=0, hi=1) => Math.max(lo, Math.min(hi, Number.isFinite(x) ? x : lo))
const plus = (a: Vec,b: Vec): Vec => [a[0]+b[0], a[1]+b[1]]
const times = (a: Vec,k: number): Vec => [a[0]*k,a[1]*k]
const at = (p: Plane, x: number, y: number) => plus(plus(p.origin,times(p.across,x)),times(p.down,y))
function invert(p: Plane, pt: Vec): Vec {
  const x = pt[0]-p.origin[0], y = pt[1]-p.origin[1]
  const [a,b]=p.across,[c,d]=p.down
  const det=a*d-b*c
  return Math.abs(det)<.01 ? [-1,-1] : [(d*x-c*y)/det,(a*y-b*x)/det]
}
function planes(width: number, height: number, y: number, t: number): Volume {
  // A parallel projection lets a column at any date be read against exactly
  // the same column at the top. Only the camera moves between the two views.
  const w = width * .926, h = height * .906
  const turn = 1 - t
  const across: Vec=[w*(1-.198*turn),-h*.21*turn]
  const down: Vec=[w*.198*turn*y,h*(.488+.072*turn)*y]
  const depth: Vec=[0,h*(.512-.282*turn)]
  const anchor: Vec=[width*.5,height*(.474+.012*t)]
  const origin: Vec=[
    anchor[0]-(across[0]+down[0])*.5,
    anchor[1]-(across[1]+down[1]+depth[1])*.5
  ]
  const surface={origin,across,down}
  const time={origin:plus(origin,down),across,down:depth}
  const edge={origin,across:down,down:depth}
  return {surface,time,edge}
}
function setPlane(c: Ctx, plane: Plane, w=1,h=1) {
  const {across:[a,b],down:[d,e],origin:[f,g]}=plane
  c.transform(a/w,b/w,d/h,e/h,f,g)
}
const loaded=(im: Layer): im is HTMLImageElement => !!im && im!=="missing"
function polygon(c:Ctx, pts:Vec[]) {
  c.beginPath()
  c.moveTo(...pts[0])
  for(const p of pts.slice(1))c.lineTo(...p)
  c.closePath()
}
function shadow(c:Ctx,vol:Volume,h:number,t:number) {
  const {time,edge}=vol
  const tip=at(edge,0,1)
  c.save()
  const back=plus(tip,time.across)
  polygon(c,[tip,at(time,0,1),at(time,1,1),back])
  c.shadowColor="rgba(1,32,49,"+(.31-.13*t)+")"
  c.shadowBlur=h*.034
  c.shadowOffsetY=h*.032
  c.shadowOffsetX=-h*.009
  c.fillStyle="#183a50"
  if(t<.995)c.fill()
  c.restore()
}
const makeLayer = () => document.createElement('canvas')
type Strips = {
  edge: HTMLCanvasElement
  face: HTMLCanvasElement
  cut: number
  version: number
  sideVersion: number
}
// The last row included in the upper photo must be exactly the row sampled
// from that frame, regardless of decode order or differing pixel resolutions.
const extent = (h:number,cut:number)=>clamp(Math.round(h*cut),1,h)
function strips(cache: Strips, frames:Layer[], cut: number, version:number, size:[number,number]){
  // One source pixel per observation. The final display scales each row
  // equally, including when there are years between two exposures.
  if(cache.version===version && cache.cut===cut)return
  const [width,height]=size
  const n=frames.length
  const front=cache.face, side=cache.edge
  if(front.width!==width||front.height!==n){front.width=width; front.height=n}
  if(side.width!==height||side.height!==n){side.width=height; side.height=n}
  const g=front.getContext('2d'), q=side.getContext('2d')
  if(!g||!q)return
  g.imageSmoothingEnabled=false
  g.fillStyle="#e1eaec"
  g.fillRect(0,0,width,n)
  const updateEdge=cache.sideVersion!==version
  if(updateEdge){
    q.imageSmoothingEnabled=false
    q.fillStyle="#d6e5e9"
    q.fillRect(0,0,height,n)
  }
  frames.forEach((frame,i)=>{
    const y=n-1-i
    if(loaded(frame)){
      const w=frame.naturalWidth,h=frame.naturalHeight
      const sy=extent(h,cut)-1
      g.drawImage(frame,0,sy,w,1,0,y,width,1)
      if(updateEdge) {
        q.save()
        q.transform(0,1,1,0,0,y)
        q.drawImage(frame,0,0,1,h,0,0,1,height)
        q.restore()
      }
    }else if(frame==="missing"){
      g.fillStyle="#c7d2d7"
      g.fillRect(0,y,width,1)
      for(let x=0;x<width;x+=9){g.fillStyle="#fff";g.fillRect(x, y, 3, 1)}
    }
  })
  cache.cut=cut
  cache.version=version
  cache.sideVersion=version
}

type DrawOptions = {
  volume: Volume, frames:Layer[], index:number, unfold:number, cut:number
  cache:Strips, guide:boolean, adjusting:boolean, size:[number,number], version:number
}
function render(c:Ctx,o:DrawOptions) {
  const {volume,frames,index,cache,unfold,cut,version,size}=o
  const {surface,time,edge}=volume
  const page=frames[index],n=frames.length
  const w=c.canvas.width,h=c.canvas.height
  const px=clamp(w/1024, .9, 2.4)
  c.clearRect(0,0,w,h)
  shadow(c,volume,h,unfold)
  strips(cache,frames,cut,version,size)
  if(unfold<.999) {
    c.save()
    setPlane(c,edge,1,n)
    c.imageSmoothingEnabled=false
    c.drawImage(cache.edge,0,0,cache.edge.width*cut,n,0,0,1,n)
    c.fillStyle='rgba(0,19,39,.32)'
    c.fillRect(0,0,1,n)
    c.restore()
  }
  c.save()
  setPlane(c,time,size[0],n)
  c.imageSmoothingEnabled=false
  c.drawImage(cache.face,0,0)
  c.restore()
  c.save()
  setPlane(c,surface)
  if(loaded(page)){
    c.imageSmoothingQuality='high'
    c.drawImage(page,0,0,page.naturalWidth,extent(page.naturalHeight,cut),0,0,1,1)
  }else{
    c.fillStyle='#cee0e6'
    c.fillRect(0,0,1,1)
  }
  c.restore()
  c.save()
  // Light separates the cut from the observation above it. Avoid changing
  // the hue of either the sampled line or the source photograph.
  const rule=(a:Vec,b:Vec,color:string,weight:number)=>{
    c.beginPath()
    c.strokeStyle=color
    c.lineWidth=weight*px
    c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  const left=at(time,0,0), right=at(time,1,0)
  rule(left,right,o.adjusting?'#ffffff':'rgba(255,255,255,.55)',o.adjusting?2:1.2)
  if(unfold<.999)rule(at(edge,0,0),left,'rgba(233,255,255,.62)',.9)
  if(o.guide){
    const y=(n-.5-index)/n
    const here=at(time,1,y)
    const s=clamp(w/88,7,23)
    c.beginPath()
    c.arc(here[0]+s*.8,here[1],s*.34,0,Math.PI*2)
    c.fillStyle='#0a1e2c'
    c.fill()
    if(unfold>.4||o.adjusting){
      c.globalAlpha=o.adjusting?1:clamp((unfold-.4)/.6)
      const ox=Math.min(.037,46/w)
      // Keep every sample under its own hit target throughout the tilt.
      const top=(n-1-index)/n
      const bottom=top+1/n
      const bracket=(y1:number)=>{
        const a=at(time,0,y1),b=at(time,1,y1)
        rule(a,b,"rgba(4,27,42,.69)",2.45)
        rule(a,b,"rgba(255,255,255,.92)",1.15)
      }
      // Never obscure thin rows in a long series or a very small canvas.
      if(time.down[1]/n>4.5*px){
        bracket(top)
        bracket(bottom)
      }
      for(const edge of [0,1]){
        const end=edge===0?ox:1-ox
        for(const y1 of [top,bottom]){
          rule(at(time,edge,y1),at(time,end,y1),'rgba(0,20,45,.8)',3)
          rule(at(time,edge,y1),at(time,end,y1),'#fff',1.8)
        }
      }
    }
  }
  c.restore()
}

type Batch={ frames:Layer[], size:[number,number] | null, revision:number, failures:number }
type Drag = {id:number, panel:"cut"|"time", plane:Plane, startY:number, startCut:number}
type Shape = {w:number,h:number}
const percent=(n:number)=>Math.round(n*100)
const labelSort=(ix:number,n:number)=>{
  const order=[ix,0,n-1]
  for(let offset=1;offset<n;offset++)order.push(ix-offset,ix+offset)
  return Array.from(new Set(order.filter(i=>i>=0 && i<n)))
}

export function Transect(props:TransectProps) {
  const [attempt,retry]=useState(0)
  const family=JSON.stringify(props.frames.map(f=>f.src))
  // A new collection owns its own pixels, pointer captures and readiness.
  // Even if all replacements fail the old image cannot be relabelled.
  return <Projection key={family+"#"+attempt} {...props} family={family}
     reload={()=>retry(i=>i+1)} />
}

function Projection({frames, value, onChange, unfold=0, controls=true, guide=true, className="",onLoad, family, reload}:
  TransectProps & {family:string,reload:()=>void}) {
  const count=frames.length
  const index=Math.round(clamp(value.index,0,count-1))
  const t=clamp(unfold)
  const cut=clamp(value.cut,minCut,maxCut)
  const top=frames[index]
  const surface=useRef<HTMLCanvasElement>(null)
  const origin=useRef<Batch|null>(null)
  const cache=useRef<Strips|null>(null)
  const current=useRef<Drag|null>(null)
  const [pressed,dragging]=useState(false)
  const [revision,update]=useState(0)
  const [box,setBox]=useState<Shape>({w:0,h:0})
  const [complete,setComplete]=useState(false)
  const observer=useRef(onLoad)
  const priority=useRef(index)

  useEffect(()=>{observer.current=onLoad},[onLoad])
  useEffect(()=>{priority.current=index},[index])
  useEffect(()=>{
    const canvas=surface.current
    if(!canvas)return
    const resize=()=>{
      const b=canvas.getBoundingClientRect()
      if(!b.width||!b.height)return
      const d=Math.min(2,window.devicePixelRatio || 1,2560/b.width,1700/b.height)
      const w=Math.max(1,Math.round(b.width*d)),h=Math.max(1,Math.round(b.height*d))
      setBox(last=>last.w===w&&last.h===h ? last : {w,h})
    }
    const listener = new ResizeObserver(resize)
    listener.observe(canvas)
    window.addEventListener("resize",resize)
    resize()
    return ()=>{listener.disconnect();window.removeEventListener("resize",resize)}
  },[count>0])
  useEffect(()=>{
    if(count<1)return
    const urls=JSON.parse(family) as string[]
    const data:Batch={frames:Array<Layer>(count).fill(undefined),size:null,revision:0,failures:0}
    origin.current=data
    cache.current={edge:makeLayer(),face:makeLayer(),cut:-1,version:-1,sideVersion:-1}
    setComplete(false)
    let off=false,notify=0
    const queue=labelSort(priority.current,count)
    const pick=async()=>{
      while(!off && queue.length){
        // A new selection takes priority over background decoding.
        const position=Math.max(0,queue.indexOf(priority.current))
        const i=queue.splice(position,1)[0]
        const img=new Image()
        img.decoding="async"
        let good=true
        try{
          if(!urls[i])throw Error('Missing exposure')
          img.src=urls[i]
          await img.decode()
        }catch{good=false}
        if(off)return
        const w=img.naturalWidth,h=img.naturalHeight
        if(good&&w>0&&h>0&&!data.size){
          const scale=Math.min(1,3840/Math.max(w,h))
          data.size=[Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))]
        }
        // Never stack misregistered shapes merely to fill a row.
        if(!good||!w||!h||!data.size||Math.abs(w/h-data.size[0]/data.size[1])>.005){
          data.frames[i]="missing";data.failures++
        }else data.frames[i]=img
        data.revision++
        if(!notify)notify=requestAnimationFrame(()=>{notify=0;if(!off)update(v=>v+1)})
      }
    }
    void Promise.all([pick(),pick(),pick()]).then(()=>{
      if(off)return
      setComplete(true)
      observer.current?.({available:count-data.failures,failed:data.failures})
    })
    return ()=>{
      off=true
      cancelAnimationFrame(notify)
      origin.current=null
      cache.current=null
    }
  },[family,count])
  useEffect(()=>{
    const canvas=surface.current
    const data=origin.current
    if(!canvas||!cache.current||!data?.size||!box.w||!box.h)return
    const c=canvas.getContext("2d")
    if(!c)return
    if(canvas.width!==box.w)canvas.width=box.w
    if(canvas.height!==box.h)canvas.height=box.h
    const volume=planes(box.w,box.h,cut,t)
    render(c,{volume,frames:data.frames,index,cut,unfold:t,cache:cache.current,
      guide,adjusting:pressed,size:data.size,version:data.revision})
  },[box,revision,index,t,cut,guide,pressed,complete,family])

  function getPoint(e:ReactPointerEvent<HTMLCanvasElement>):Vec{
    const b=e.currentTarget.getBoundingClientRect()
    return [(e.clientX-b.x)/b.width*box.w,(e.clientY-b.y)/b.height*box.h]
  }
  function selectTime(y:number) {
    const next=clamp(count-1-Math.floor(y*count),0,count-1)
    if(next!==index)onChange({index:next,cut})
  }
  function start(e:ReactPointerEvent<HTMLCanvasElement>) {
    if(!e.isPrimary||e.button!==0||!box.w)return
    const point=getPoint(e)
    const volume=planes(box.w,box.h,cut,t)
    const [sx,sy]=invert(volume.surface,point)
    const [x,y]=invert(volume.time,point)
    if(x>=0&&x<=1&&y>=0&&y<=1){
      current.current={id:e.pointerId,panel:"time",plane:volume.time,startY:y,startCut:cut}
      selectTime(y)
    }else if(sx>=0&&sx<=1&&sy>=0&&sy<=1) {
      current.current={id:e.pointerId,panel:"cut",plane:volume.surface,startY:sy,startCut:cut}
    }else return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragging(true)
  }
  function move(e:ReactPointerEvent<HTMLCanvasElement>){
    const drag=current.current
    if(!drag||drag.id!==e.pointerId)return
    const [,dy]=invert(drag.plane,getPoint(e))
    if(drag.panel==="time")selectTime(dy)
    else {
      const row=clamp(drag.startCut*(1+2*(dy-drag.startY)),minCut,maxCut)
      const steps=origin.current?.size?.[1]??1000
      onChange({index,cut:clamp(Math.round(row*steps)/steps,minCut,maxCut)})
    }
  }
  function end(e:ReactPointerEvent<HTMLCanvasElement>){
    if(current.current?.id!==e.pointerId)return
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
    dragging(false)
    current.current=null
  }

  if(!top)return <p>No observations available.</p>
  const data=origin.current
  const page=data?.frames[index]
  const working=loaded(page)&&box.w>0
  const failures=data?.failures??0
  const detail=top.label+". "+top.alt+" The rows below sample the same line, "+percent(cut)+"% down each image. Newest at the top."
  const controlsStyle={"--tr-now":(100*index/Math.max(1,count-1))+"%","--tr-cut":(100*(cut-minCut)/(maxCut-minCut))+"%"} as CSSProperties
  return <div className={"tr-volume "+className} style={controlsStyle} data-ready={complete&&working} data-selected={index}
     data-failures={failures} data-line={percent(cut)}>
    <div className="tr-projection" data-held={pressed}>
      <canvas role="img" aria-label={detail} className="tr-exposure" ref={surface}
        onPointerDown={start} onPointerMove={move}
        onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} />
      {!working && page!=="missing" && <img className="tr-poster" src={top.src} alt="" draggable={false}/>}
      {complete && failures>0 && <div role="status" className="tr-notice">
        <span>{page==="missing"?"This image is unavailable.":"Striped rows indicate missing images."}</span>
        <button type="button" onClick={reload}>Retry</button>
      </div>}
    </div>
    {controls&&<div className="tr-tools">
      <label><span>Observation</span><strong>{top.label}</strong>
        <input aria-label="Observation" type="range" min={0} max={count-1} step={1} value={index}
           aria-valuetext={top.label} onChange={e=>onChange({index:e.currentTarget.valueAsNumber,cut})} /></label>
      <label><span>Cut position</span><strong>{percent(cut)}%</strong>
        <input aria-label="Cut position" type="range" min={minCut} max={1} step={.0025} value={cut}
           aria-valuetext={percent(cut)+" percent from top"}
           onChange={e=>onChange({index,cut:e.currentTarget.valueAsNumber})}/></label>
    </div>}
  </div>
}
