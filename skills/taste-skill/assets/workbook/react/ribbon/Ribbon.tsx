"use client"

import {useEffect, useMemo, useRef, useState, useId} from "react"
import type {CSSProperties, KeyboardEvent, PointerEvent} from "react"
import "./ribbon.css"

export type Dot = readonly [number,number]
export type Trace = readonly [Dot,Dot,Dot]
export type Palette = {
  source: string
  path: Trace
  colors: readonly string[]
  points: readonly Dot[]
  css: string
}
export type RibbonProps = {
  src: string
  alt: string
  value: Trace
  onChange: (path:Trace)=>void
  onSample?: (result:Palette|null)=>void
  /** Surface position in image coordinates, from 0 to 1. */
  focus?: Dot
  lifted?: boolean
  onLift?: (next:boolean)=>void
  className?: string
  style?: CSSProperties
}

type Source = {src:string,image:ImageData}
type Size = {w:number,h:number}
type Box = {x:number,y:number,w:number,h:number}
type Drag = {id:number,index:number,x:number,y:number,offset:Dot,start:Trace,dirty:boolean}
const bound=(n:number,lo=0,hi=1)=>Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):lo
const ease=(n:number)=>{const a=bound(n);return a*a*(3-2*a)}
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
const clampPoint=([x,y]:Dot):Dot=>[bound(x),bound(y)]
const middle:Dot=[.5,.5]
const axis=['Start','Middle','End']
const allowed=(s:string)=>{
  if(typeof window==='undefined'||!s.trim())return false
  try {
    const u=new URL(s,document.baseURI)
    return u.origin===location.origin && (['https:','http:','blob:'].includes(u.protocol)||
      (u.protocol==='file:'&&location.protocol==='file:'))
  } catch {return false}
}

// Interpolate separately in x and y. A monotone Hermite tangent prevents
// the line from travelling outside a bend or beyond the original photograph.
function through(a:number,b:number,c:number,t:number){
  const u=b-a,v=c-b
  const p=u*v<=0?0:2*u*v/(u+v)
  const half=t<.5,z=half?t*2:t*2-1
  const start=half?a:b,change=half?u:v
  return start+change*ease(z)+z*(1-z)*((1-z)*(half?u:p)-z*(half?p:v))
}
function at([a,b,c]:Trace,t:number):Dot{
  return [through(a[0],b[0],c[0],t),through(a[1],b[1],c[1],t)]
}
function move(line:Trace,i:number,v:Dot):Trace{
  return [i===0?v:line[0],i===1?v:line[1],i===2?v:line[2]]
}
function hex(bytes:number[]){
  return '#'+bytes.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')
}
function sample(photo:ImageData,p:Dot){
  const {width:w,height:h,data}=photo
  const radius=Math.max(1,Math.round(Math.min(w,h)*.006))
  const cx=Math.round((w-1)*p[0]),cy=Math.round((h-1)*p[1])
  let r=0,g=0,b=0,sum=0
  for(let y=Math.max(0,cy-radius);y<=Math.min(h-1,cy+radius);y++){
    for(let x=Math.max(0,cx-radius);x<=Math.min(w-1,cx+radius);x++){
      const i=4*(y*w+x)
      const k=1+radius*radius-((cx-x)**2+(cy-y)**2)
      if(k<=0)continue
      const a=data[i+3]/255
      r+=k*lerp(255,data[i],a)
      g+=k*lerp(255,data[i+1],a)
      b+=k*lerp(255,data[i+2],a)
      sum+=k
    }
  }
  return hex([r/sum,g/sum,b/sum])
}
export function ribbonCSS(stops:readonly string[],angle=90){
  if(stops.length<2||!stops.every(c=>/^#[0-9a-f]{6}$/i.test(c))||!Number.isFinite(angle))
    throw Error('Use two or more RGB colours and a finite angle')
  return 'linear-gradient('+angle+'deg, '+stops.join(', ')+')'
}
export function ribbonSample(image:ImageData,line:Trace,src=''):Palette{
  const path:Trace=[clampPoint(line[0]),clampPoint(line[1]),clampPoint(line[2])]
  const points=Array.from({length:9},(_,i)=>at(path,i/8))
  const colors=points.map(p=>sample(image,p))
  return {source:src,path,points,colors,css:ribbonCSS(colors)}
}

function sourceFrame({w,h}:Size,aspect:number,pins:Trace,focus:Dot):Box{
  const xs=pins.map(p=>p[0]),ys=pins.map(p=>p[1])
  const pad=Math.min(26,w/5,h/5)
  const s=Math.min(Math.max(w/aspect,h),
    (w-2*pad)/(Math.max(.03,Math.max(...xs)-Math.min(...xs))*aspect),
    (h-2*pad)/Math.max(.03,Math.max(...ys)-Math.min(...ys)))
  const width=aspect*s,height=s
  const offset=(full:number,size:number,points:number[],f:number)=>{
    const a=pad-Math.min(...points)*size,b=full-pad-Math.max(...points)*size
    const l=Math.max(a,Math.min(full-size,0)),r=Math.min(b,Math.max(full-size,0))
    return l<=r?bound(full/2-f*size,l,r):bound(full/2-f*size,a,b)
  }
  return {x:offset(w,width,xs,focus[0]),y:offset(h,height,ys,focus[1]),w:width,h:height}
}
const position=(box:Box,p:Dot):Dot=>[box.x+p[0]*box.w,box.y+p[1]*box.h]
function colorBetween(list:readonly string[],t:number){
  const n=bound(t)*(list.length-1)
  const k=Math.min(list.length-2,Math.floor(n))
  return [1,3,5].map(i=>lerp(parseInt(list[k].slice(i,i+2),16),parseInt(list[k+1].slice(i,i+2),16),n-k))
}

// Sweep a ruled strip from the actual measured curve onto the colour proof.
// The long edges use the projected normal of the centreline. A changing roll
// turns one edge towards the light while the far side is still on the image.
function lay(canvas:HTMLCanvasElement,size:Size,box:Box,palette:Palette,progress:number){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const {w,h}=size,dpr=bound(devicePixelRatio,1,1.8)
  const width=Math.round(w*dpr),height=Math.round(h*dpr)
  if(canvas.width!==width||canvas.height!==height){
    canvas.width=width;canvas.height=height
  }
  const tau=Math.PI*2
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,w,h)
  if(progress<.002)return
  const extent=Math.min(h*.28,w*.17)
  const axis=(u:number):[number,number,number,number]=>{
    const [x,y]=position(box,at(palette.path,u))
    const a=ease((progress-.32*u)/.68)
    const b=Math.sin(a*Math.PI)
    const roll=b*(.38*Math.PI)*Math.cos(1.43*tau*u-a*1.35)
    return [lerp(x,(.065+u*.87)*w,a),lerp(y,h*.52,a)-b*h*(.13+.095*Math.sin(1.22*tau*u)),a,roll]
  }
  const steps=Math.round(bound(w/3,94,560))
  const edges=Array.from({length:steps+1},(_,i)=>{
    const u=i/steps,[x,y,k,roll]=axis(u)
    const prev=axis(Math.max(0,u-.002)),next=axis(Math.min(1,u+.002))
    const heading=Math.atan2(next[1]-prev[1],next[0]-prev[0])
    const mag=(extent/2)*ease(k*2)*Math.cos(roll)
    const dx=Math.sin(heading)*mag,dy=Math.cos(heading)*mag
    return {x,y,a:x-dx,b:y+dy,c:x+dx,d:y-dy,k,roll}
  })
  const paper=new Path2D()
  for(let pt of edges)paper.lineTo(pt.a,pt.b)
  for(let i=steps;i>=0;i--)paper.lineTo(edges[i].c,edges[i].d)
  paper.closePath()
  ctx.save()
  ctx.shadowColor='rgba(0,0,0,.37)'
  ctx.shadowBlur=Math.min(34,h*.065)*progress*dpr
  ctx.shadowOffsetY=progress*extent*.2*dpr
  const bed=ctx.createLinearGradient(w*.065,0,w*.935,0)
  palette.colors.forEach((v,i)=>bed.addColorStop(i/8,v))
  ctx.fillStyle=bed
  ctx.fill(paper)
  ctx.restore()
  if(progress>.999)return
  for(let i=0;i<steps;i++){
    const p=edges[i],q=edges[i+1]
    if(Math.max(p.k,q.k)===0)continue
    const colors=colorBetween(palette.colors,(i+.5)/steps)
    const light=Math.sin(p.roll)
    const reflect=Math.max(0,light)**3
    ctx.fillStyle=hex(colors.map(c=>c*(1+light*.23)+80*reflect))
    ctx.beginPath()
    ctx.moveTo(p.a,p.b)
    ctx.lineTo(q.a+(q.a-p.a)*.15,q.b+(q.b-p.b)*.15)
    ctx.lineTo(q.c+(q.c-p.c)*.15,q.d+(q.d-p.d)*.15)
    ctx.lineTo(p.c,p.d)
    ctx.closePath();ctx.fill()
  }
}

export function Ribbon({src,alt,value,onChange,onSample,focus=middle,lifted,onLift,className='',style}:RibbonProps){
  const help=useId()
  const wrap=useRef<HTMLDivElement>(null)
  const strip=useRef<HTMLCanvasElement>(null)
  const [size,measure]=useState<Size>({w:0,h:0})
  const [read,capture]=useState<Source>()
  const [problem,failed]=useState('')
  const [mode,show]=useState(false)
  const [selected,choose]=useState<number>()
  const [retry,again]=useState(0)
  const active=lifted??mode
  const unfold=(next:boolean)=>{show(next);onLift?.(next)}
  const emit=useRef(onSample)
  const fingers=useRef<Drag|undefined>(undefined)
  const progress=useRef(0)
  const snapshot=useRef<{size:Size,box:Box,palette:Palette|null}|undefined>(undefined)
  const activePhoto=read?.src===src?read.image:null
  const [x0,y0]=value[0],[x1,y1]=value[1],[x2,y2]=value[2]
  const line=useMemo<Trace>(()=>[clampPoint([x0,y0]),clampPoint([x1,y1]),clampPoint([x2,y2])],[x0,y0,x1,y1,x2,y2])
  const result=useMemo(()=>activePhoto?ribbonSample(activePhoto,line,src):null,[activePhoto,line,src])
  const ratio=activePhoto?activePhoto.width/activePhoto.height:1
  const box=sourceFrame({w:Math.max(30,size.w),h:Math.max(30,size.h)},ratio,line,focus)
  const ready=result!==null&&size.w>48&&size.h>48
  useEffect(()=>{emit.current=onSample},[onSample])
  useEffect(()=>{emit.current?.(result)},[result])
  useEffect(()=>{
    const host=wrap.current!
    const ro=new ResizeObserver(([entry])=>{
      const {width:w,height:h}=entry.contentRect
      measure(s=>s.w===w&&s.h===h?s:{w,h})
    })
    ro.observe(host)
    return ()=>ro.disconnect()
  },[])
  useEffect(()=>{
    let live=true
    const pic=new Image()
    pic.decoding='async'
    failed('');capture(undefined);choose(undefined)
    fingers.current=undefined
    const fail=()=>{if(live)failed('This photo could not be sampled.')}
    if(!allowed(src)){fail();return}
    pic.onerror=fail
    pic.onload=()=>{
      if(!live)return
      try{
        const {naturalWidth:w,naturalHeight:h}=pic
        if(!w||!h||w*h>48000000){fail();return}
        const scale=Math.min(1,1536/Math.max(w,h))
        const c=document.createElement('canvas')
        c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))
        const g=c.getContext('2d',{willReadFrequently:true})
        if(!g){fail();return}
        g.drawImage(pic,0,0,c.width,c.height)
        capture({src,image:g.getImageData(0,0,c.width,c.height)})
      }catch{fail()}
    }
    pic.src=src
    return ()=>{live=false;pic.onload=null;pic.onerror=null}
  },[src,retry])
  useEffect(()=>{
    snapshot.current={size,box,palette:result}
    if(strip.current&&ready&&result)lay(strip.current,size,box,result,progress.current)
  },[ready,result,size,box.w,box.h,box.x,box.y])
  useEffect(()=>{
    if(!ready)return
    let frame=0
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    const update=(v:number)=>{
      progress.current=v
      const now=snapshot.current
      if(!strip.current||!now?.palette)return
      strip.current.dataset.progress=String(Math.round(v*1000))
      lay(strip.current,now.size,now.box,now.palette,v)
    }
    const start=performance.now(),from=progress.current,to=Number(active)
    const span=1130*Math.sqrt(Math.abs(to-from))
    const finish=()=>{cancelAnimationFrame(frame);update(to)}
    const paint=(t:number)=>{
      if(reduce.matches||!span||t>=start+span){finish();return}
      update(lerp(from,to,bound((t-start)/span)))
      frame=requestAnimationFrame(paint)
    }
    if(reduce.matches||!span){finish();return}
    frame=requestAnimationFrame(paint)
    reduce.addEventListener('change',finish)
    return ()=>{cancelAnimationFrame(frame);reduce.removeEventListener('change',finish)}
  },[active,ready])

  const begin=(e:PointerEvent<HTMLButtonElement>,i:number)=>{
    if(e.button!==0||!e.isPrimary||fingers.current||active)return
    const b=e.currentTarget.getBoundingClientRect()
    e.currentTarget.setPointerCapture(e.pointerId)
    fingers.current={id:e.pointerId,index:i,x:e.clientX,y:e.clientY,
      offset:[e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2],start:line,dirty:false}
    choose(i)
  }
  const track=(e:PointerEvent<HTMLButtonElement>)=>{
    const f=fingers.current
    if(!wrap.current||!f||f.id!==e.pointerId)return
    if(!f.dirty&&Math.hypot(e.clientX-f.x,e.clientY-f.y)<1)return
    f.dirty=true
    const b=wrap.current.getBoundingClientRect()
    const x=bound(e.clientX-b.left-f.offset[0],26,b.width-26)
    const y=bound(e.clientY-b.top-f.offset[1],26,b.height-26)
    onChange(move(line,f.index,clampPoint([(x-box.x)/box.w,(y-box.y)/box.h])))
  }
  const end=(e:PointerEvent<HTMLButtonElement>)=>{
    const f=fingers.current
    if(!f||e.pointerId!==f.id)return
    if(e.type==='pointercancel')onChange(f.start)
    fingers.current=undefined
    choose(undefined)
  }
  const key=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{
    if(e.key==='Escape'){
      if(fingers.current)onChange(fingers.current.start)
      fingers.current=undefined;choose(undefined);return
    }
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
    const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
    if(!dx&&!dy)return
    e.preventDefault()
    const step=e.shiftKey?9:1
    onChange(move(line,i,clampPoint([line[i][0]+step*dx/box.w,line[i][1]+step*dy/box.h])))
    choose(i)
  }
  const chooseClosest=(e:PointerEvent<HTMLDivElement>)=>{
    if(!ready||active||!e.isPrimary||e.button!==0||e.target!==e.currentTarget)return
    const b=e.currentTarget.getBoundingClientRect()
    const px=e.clientX-b.left,py=e.clientY-b.top
    if(px<box.x||py<box.y||px>box.x+box.w||py>box.y+box.h)return
    if(e.pointerType!=='mouse'){
      const input=e.currentTarget.dataset.down?.split(' ').map(Number)
      if(!input||Math.hypot(e.clientX-input[0],e.clientY-input[1])>9)return
    }
    const ds=line.map(p=>{const [x,y]=position(box,p);return Math.hypot(px-x,py-y)})
    onChange(move(line,ds.indexOf(Math.min(...ds)),clampPoint([(px-box.x)/box.w,(py-box.y)/box.h])))
  }
  const coords=Array.from({length:65},(_,i)=>position(box,at(line,i/64)))
  const string=coords.map(p=>p.map(x=>+x.toFixed(2)).join(',')).join(' ')
  const point=selected==null?null:position(box,line[selected])
  const magnify=point&&selected!=null?{
    left:bound(point[0],62,size.w-62),top:point[1]>126?point[1]-73:point[1]+73
  }:null
  return <div className={'rbn '+className} style={style} data-lifted={active} data-loaded={ready}>
    <div className="rbn-window" ref={wrap}
      onPointerDown={e=>{if(e.target===e.currentTarget)e.currentTarget.dataset.down=e.clientX+' '+e.clientY}}
      onPointerUp={chooseClosest}>
      {ready&&<img className="rbn-scene" draggable="false" alt={alt} src={src}
        style={{left:box.x,top:box.y,width:box.w,height:box.h}}/>}
      {problem?<div className="rbn-error" role="alert">{problem}
        <button type="button" onClick={()=>again(v=>v+1)}>Try again</button>
      </div>:!ready?<div className="rbn-pending" role="status">Opening photo…</div>:null}
      <div className="rbn-shield" aria-hidden/>
      {ready&&<svg className="rbn-line" aria-hidden="true">
        <polyline stroke="rgba(0,0,0,.4)" strokeWidth="3" points={string}/>
        <polyline stroke="white" strokeWidth="1.5" points={string}/>
        {result.points.map((p,i)=>{
          const [cx,cy]=position(box,p)
          return i%4?<circle key={i} cx={cx} cy={cy} r="5.25" fill={result.colors[i]} stroke="white" strokeWidth="1.5"/>:null
        })}
      </svg>}
      <canvas className="rbn-band" ref={strip} aria-hidden="true"/>
      <span className="rbn-help" id={help}>Drag or press the arrow keys to move this point. Hold Shift to move faster.</span>
      {ready&&line.map((p,i)=>{
        const [left,top]=position(box,p)
        const tone=result.colors[i*4]
        return <button type="button" key={i} className="rbn-pin" aria-label={axis[i]+' point, '+tone}
          aria-describedby={help} data-pin={i} disabled={active}
          onPointerDown={e=>begin(e,i)} onPointerMove={track}
          onPointerUp={end} onLostPointerCapture={end} onPointerCancel={end}
          onKeyDown={e=>key(e,i)} onBlur={()=>choose(undefined)}
          onClick={e=>{if(e.detail===0)choose(v=>v===i?undefined:i)}}
          style={{left,top,'--rbn-color':tone} as CSSProperties}>
            <span/>
        </button>
      })}
      {ready&&selected!=null&&magnify&&!active&&<div className="rbn-lens" aria-hidden style={magnify}>
        <img alt="" src={src} style={{width:box.w*2.7,height:box.h*2.7,left:46-line[selected][0]*box.w*2.7,top:46-line[selected][1]*box.h*2.7}}/>
        <span style={{background:result.colors[selected*4]}}/><b>{result.colors[selected*4]}</b>
      </div>}
    </div>
    <div className="rbn-result">
      <div className="rbn-ramp" role="img" aria-label={result?'Gradient '+result.colors.join(' to '):'No gradient yet'} style={{background:result?.css}}/>
      <button className="rbn-switch" type="button" aria-pressed={active} disabled={!ready} onClick={()=>{choose(undefined);unfold(!active)}}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 19h18M4 13c6-11 10 5 16-6M15 6l5 1-1 5"/>
        </svg>
        {active?'Edit path':'Lift colors'}
      </button>
    </div>
  </div>
}
