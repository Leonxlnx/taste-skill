'use client'

import {useEffect, useRef, useState} from 'react'
import type {PointerEvent} from 'react'
import './landmark.css'

export interface Plate {
  src: string
  alt: string
  title: string
  /** One shared landmark in normalized coordinates, measured on the full frame. */
  at: readonly [number, number]
  /** A length in fractions of the unscaled width. Use the same feature twice. */
  span: number
}

export type Alignment = {
  aligned: boolean
  /** Fraction of the radius of the viewing aperture, from 0 to 1. */
  reveal: number
}
export interface LandmarkProps {
  pair: readonly [Plate, Plate]
  value: Alignment
  onChange: (choice: Alignment)=>void
  label?: string
  alignLabel?: string
  apartLabel?: string
  className?: string
}

type Point = [number, number]
type Surface = {w:number,h:number}
type Photo = {size:Surface,focal:Point,span:number}
type Pose = {cx:number,cy:number,width:number,angle:number}
const clamp=(x:number,min=0,max=1)=>Number.isFinite(x)?Math.max(min,Math.min(x,max)):min
const mix=(a:number,b:number,q:number)=>a+(b-a)*q
function smooth(t:number) {
  const x=clamp(t)
  return x*x*x*(x*(x*6-15)+10)
}
const distance=(p:Point,q:Point)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function metric(a:Plate,img:HTMLImageElement):Photo{
  return {size:{w:img.naturalWidth,h:img.naturalHeight},
    focal:[clamp(a.at[0],0.01,.99),clamp(a.at[1],0.01,.99)],span:clamp(a.span,.005,1)}
}
const heightRatio=(plate:Photo)=>plate.size.h/plate.size.w

// Fit each print on its own sheet. The contact point is measured after
// rotation. Reversing the camera therefore returns to the exact full frame.
function openPlate(photo:Photo, frame:Surface, side:0|1):Pose{
  const {w,h}=frame
  const portrait=w/h<1.17
  const direction=2*side-1
  const angle=(portrait ? 2.45 : 3.2)*direction
  const r=heightRatio(photo)
  const width=Math.min(w*(portrait ? .888 : .47),h*(portrait ? .452 : .88)/r)
  const center:Point=portrait?[w*(.5-direction*.031),h*(.5+direction*.239)]
    :[w*(.5+direction*.242),h*(.495+direction*.027)]
  const x=(photo.focal[0]-.5)*width,y=(photo.focal[1]-.5)*width*r
  const radians=angle*Math.PI/180
  return {
    cx:center[0]+x*Math.cos(radians)-y*Math.sin(radians),
    cy:center[1]+y*Math.cos(radians)+x*Math.sin(radians),width,angle
  }
}
// The same measured length should subtend the same visual angle. The
// stronger minimum of the two prints prevents empty corners after matching.
function registration(a:Photo,b:Photo,view:Surface) {
  const {w,h}=view
  const margins=(m:Photo)=>{
    const [x,y]=m.focal, r=heightRatio(m)
    return [x,1-x,y*r,(1-y)*r].map(t=>t/m.span)
  }
  const left=margins(a), right=margins(b)
  const [l,r,t,d]=left.map((n,i)=>Math.min(n,right[i]))
  const unit=Math.max(.31*Math.min(w,h),1.004*w/(l+r),1.004*h/(t+d),
    .21*w/l,.21*w/r,.23*h/t,.23*h/d)
  const x=clamp(w/2,w-r*unit+1,l*unit-1)
  const y=clamp(h*.43,h-d*unit+1,t*unit-1)
  return {x,y,unit}
}
function radius(m:Point,s:Surface){
  return Math.hypot(Math.max(m[0],s.w-m[0]),Math.max(m[1],s.h-m[1]))+4
}
function pose(p:Pose,dest:Point,w:number,q:number,side:number):Pose{
  const lift=4*q*(1-q)
  // Follow two shallow opposing curves. Multiplicative zoom keeps a small
  // distant detail moving at the same perceived speed as a foreground one.
  return {cx:mix(p.cx,dest[0],q),cy:mix(p.cy,dest[1],q)+side*lift*.055*p.width,
    width:p.width*Math.pow(w/p.width,q),angle:p.angle*(1-q)-side*lift*1.35}
}
function place(img:HTMLImageElement, dot:HTMLElement, m:Photo, p:Pose, q:number){
  const [ax,ay]=m.focal
  // Keep the painted layer near viewport size. Zoom by a transform so a
  // high magnification never requests a giant layout or an oversized bitmap.
  const base=Math.min(m.size.w,2460)
  const ratio=heightRatio(m)
  img.style.width=base+'px'
  img.style.height=ratio*base+'px'
  img.style.transformOrigin=(ax*100)+'% '+(ay*100)+'%'
  img.style.transform='translate3d('+(p.cx-ax*base)+'px,'+(p.cy-ay*ratio*base)+'px,0) rotate('+p.angle+'deg) scale('+(p.width/base)+')'
  dot.style.transform='translate3d('+p.cx+'px,'+p.cy+'px,0) translate(-50%,-50%) scale('+(1-.38*q)+')'
  dot.style.opacity=String(1-smooth(q*1.15))
}

export function Landmark(props:LandmarkProps){
  const key=JSON.stringify(props.pair.map(x=>x.src))
  return <Reader {...props} key={key} />
}

function Reader({pair,value,onChange,label='Compare views',alignLabel='Align details',apartLabel='Separate views',className=''}:LandmarkProps){
  const anchor=useRef<HTMLDivElement>(null)
  const a=useRef<HTMLImageElement>(null),b=useRef<HTMLImageElement>(null)
  const first=useRef<HTMLSpanElement>(null),second=useRef<HTMLSpanElement>(null)
  const face=useRef<HTMLDivElement>(null),aperture=useRef<HTMLDivElement>(null)
  const origin=useRef<{xy:Point,max:number}>({xy:[0,0],max:1})
  const state=useRef(value.aligned?1:0)
  const requested=useRef(value.aligned)
  const amount=useRef(clamp(value.reveal))
  const plates=useRef(pair)
  const refresh=useRef<()=>void>(()=>{})
  const toggle=useRef<()=>void>(()=>{})
  const held=useRef<number|null>(null)
  const [missing,setMissing]=useState(false)
  const [ready,setReady]=useState(false)
  const [attempt,setAttempt]=useState(0)
  const [moving,setMoving]=useState(false)
  const [dragging,setDragging]=useState(false)
  const aligned=value.aligned&&!missing

  useEffect(()=>{
    plates.current=pair
    amount.current=clamp(value.reveal)
    refresh.current()
  },[pair,value.reveal])

  useEffect(()=>{
    const root=anchor.current, back=a.current, top=b.current, l=first.current, r=second.current
    const front=face.current, mask=aperture.current
    if(!root||!back||!top||!l||!r||!front||!mask||missing)return
    let disposed=false,frame=0,loaded=false
    let box:Surface={w:0,h:0}
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    const render=()=>{
      if(!loaded||disposed||box.w<=0||box.h<=0)return
      const u=metric(plates.current[0],back),v=metric(plates.current[1],top)
      const homeA=openPlate(u,box,0),homeB=openPlate(v,box,1)
      const {x,y,unit}=registration(u,v,box)
      const at:Point=[x,y]
      const max=radius(at,box)
      origin.current={xy:at,max}
      const q=state.current
      const left=pose(homeA,at,unit/u.span,smooth(q*1.12),-1)
      const right=pose(homeB,at,unit/v.span,smooth((q-.10)/.9),1)
      place(back,l,u,left,q)
      place(top,r,v,right,q)
      // The second sheet docks as a movable inspection aperture. The first
      // is already filling the view before the mask exposes it.
      const f=smooth((q-.45)/.55)
      const center:Point=[mix(right.cx,x,f),mix(right.cy,y,f)]
      const length=mix(radius(center,box),amount.current*max,f)
      const circle='circle('+length+'px at '+center[0]+'px '+center[1]+'px)'
      mask.style.clipPath=q===0?'none':circle
      const glow=smooth((q-.56)/.44)
      front.style.width=front.style.height=(length*2)+'px'
      front.style.transform='translate3d('+(center[0]-length)+'px,'+(center[1]-length)+'px,0)'
      front.style.opacity=String(amount.current>0&&amount.current<1?glow:0)
      root.dataset.position=String(Math.round(q*100))
    }
    const measure=()=>{
      box={w:root.clientWidth,h:root.clientHeight}
      render()
    }
    function finish(target:number){
      cancelAnimationFrame(frame)
      state.current=target
      setMoving(false)
      render()
    }
    function move(){
      const target=requested.current?1:0
      cancelAnimationFrame(frame)
      if(!loaded||reduced.matches||state.current===target){finish(target);return}
      const start=performance.now(),from=state.current
      // A reversal starts at the displayed pose, including when still
      // loading a large file or the parent changes state on a slow device.
      const duration=1040*Math.abs(from-target)
      setMoving(true)
      function step(now:number){
        if(disposed)return
        const elapsed=Math.max(0,now-start)
        if(elapsed>=duration){finish(target);return}
        state.current=mix(from,target,elapsed/duration)
        render()
        frame=requestAnimationFrame(step)
      }
      frame=requestAnimationFrame(step)
    }
    const settle=()=>{if(reduced.matches)finish(requested.current?1:0)}
    reduced.addEventListener('change',settle)
    const size=new ResizeObserver(measure)
    size.observe(root)
    refresh.current=render
    toggle.current=move
    Promise.all([back.decode(),top.decode()]).then(()=>{
      if(disposed)return
      if(!back.naturalWidth||!top.naturalWidth)throw Error('Missing print')
      loaded=true
      measure()
      setReady(true)
    }).catch(()=>{if(!disposed)setMissing(true)})
    return ()=>{
      disposed=true
      size.disconnect()
      reduced.removeEventListener('change',settle)
      cancelAnimationFrame(frame)
      refresh.current=()=>{}
      toggle.current=()=>{}
    }
  },[attempt,missing])
  useEffect(()=>{
    if(requested.current===aligned)return
    requested.current=aligned
    held.current=null
    setDragging(false)
    toggle.current()
  },[aligned])

  function adjust(reveal:number){
    onChange({aligned:true,reveal:Math.round(clamp(reveal)*100)/100})
  }
  function changeAt(e:PointerEvent<HTMLDivElement>){
    const bounds=e.currentTarget.getBoundingClientRect()
    const {xy,max}=origin.current
    const point:Point=[e.clientX-bounds.left,e.clientY-bounds.top]
    adjust(distance(point,xy)/max)
  }
  function start(e:PointerEvent<HTMLDivElement>){
    if(!aligned||!ready||moving||!e.isPrimary||e.button!==0)return
    held.current=e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    changeAt(e)
  }
  function stop(e:PointerEvent<HTMLDivElement>){
    if(held.current!==e.pointerId)return
    held.current=null
    setDragging(false)
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
  }
  const percent=Math.round(clamp(value.reveal)*100)
  const stateLabel=percent===0?pair[0].title:percent===100?pair[1].title:pair[1].title+' inside, '+pair[0].title+' outside'
  return <div className={'lm-reader '+className} role="group" aria-label={label}
    data-aligned={aligned} data-ready={ready} data-moving={moving} data-dragging={dragging}>
    {missing?<div className="lm-retry" role="status">
      <p>One of the images could not load.</p>
      <button type="button" onClick={()=>{setAttempt(n=>n+1);setReady(false);setMissing(false)}}>Try again</button>
    </div>:<div className="lm-field" ref={anchor} onPointerDown={start}
       onPointerMove={e=>{if(held.current===e.pointerId)changeAt(e)}}
       onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
      <img className="lm-plate" ref={a} alt={pair[0].alt} src={pair[0].src} decoding="async" draggable={false} />
      <div className="lm-window" ref={aperture}>
        <img className="lm-plate" ref={b} alt={pair[1].alt} src={pair[1].src} decoding="async" draggable={false} />
      </div>
      <span className="lm-point" ref={first} aria-hidden="true"/>
      <span className="lm-point" ref={second} aria-hidden="true"/>
      <div className="lm-edge" ref={face} aria-hidden="true"/>
    </div>}
    {!missing&&<div className="lm-controls">
      <button type="button" className="lm-align" aria-pressed={aligned} disabled={!ready}
        onClick={()=>onChange({aligned:!aligned,reveal:percent>0&&percent<100?percent/100:.37})}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          <circle className="lm-ring" cx="8" cy="12" r="6"/>
          <circle className="lm-ring" cx="16" cy="12" r="6"/>
        </svg>
        {aligned?apartLabel:alignLabel}
      </button>
      {aligned?<div className="lm-slider">
        <button type="button" aria-pressed={percent===0} onClick={()=>adjust(0)}>{pair[0].title}</button>
        <input type="range" min="0" max="100" step="1" value={percent}
          aria-label="Reveal the second view" aria-valuetext={stateLabel+' ('+percent+'%)'}
          onChange={event=>adjust(event.currentTarget.valueAsNumber/100)} />
        <button type="button" aria-pressed={percent===100} onClick={()=>adjust(1)}>{pair[1].title}</button>
      </div>:<div className="lm-titles">
        <span>{pair[0].title}</span>
        <span>{pair[1].title}</span>
      </div>}
    </div>}
  </div>
}
