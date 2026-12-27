'use client'

import {useState, useEffect, useRef} from "react"
import type {Exposure} from "./Transect"
import {Transect} from "./Transect"

// Use your own registered photographs, with the oldest first.
const photographs: Exposure[] = [
  {src:"./1986.jpg",label:"28 Jul 1986",alt:"One broad stream of ice reaches down the middle of the valley."},
  {src:"./2009.jpg",label:"4 Jul 2009",alt:"Floating ice collects below the narrowed glacier."},
  {src:"./2011.jpg",label:"30 May 2011",alt:"Open water divides the two arms."},
  {src:"./2013.jpg",label:"22 Jul 2013",alt:"A new inlet reaches up the western arm."},
  {src:"./2019.jpg",label:"21 Jun 2019",alt:"The main arm reaches the rocky peninsula."},
  {src:"./2024.jpg",label:"5 Aug 2024",alt:"Water fills the gap between the main arm and the peninsula."}
]

export default function Example() {
  const [picked,setPicked]=useState({index:photographs.length-1,cut:.74})
  const [open,setOpen]=useState(false)
  const [pose,setPose]=useState(0)
  const current=useRef(0)
  useEffect(()=>{
    const target=open?1:0
    const from=current.current
    if(from===target)return
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      current.current=target
      setPose(target)
      return
    }
    const start=performance.now()
    const frame=(now:number)=>{
      const t=Math.max(0,Math.min(1,(now-start)/820))
      const q=t*t*t*(t*(t*6-15)+10)
      current.current=from+(target-from)*q
      setPose(current.current)
      if(t<1)id=requestAnimationFrame(frame)
    }
    let id=requestAnimationFrame(frame)
    return ()=>cancelAnimationFrame(id)
  },[open])
  return <section aria-label="Columbia Glacier" style={{maxWidth:1040,margin:"auto",padding:"1rem"}}>
    <h1 style={{fontWeight:640,letterSpacing:"-.02em",fontSize:"clamp(2rem,4vw,4.2rem)",textAlign:"center",margin:"0"}}>Columbia Glacier</h1>
    <Transect frames={photographs} value={picked} onChange={setPicked} unfold={pose}/>
    <p><strong>{photographs[picked.index].label}. </strong>{photographs[picked.index].alt}</p>
    <p>The six bands below the photograph show the same line across the valley on each date, newest first.</p>
    <button type="button" aria-pressed={open} onClick={()=>setOpen(!open)}
      style={{minHeight:44,color:"inherit",background:"transparent",padding:"0 1.1em",border:"1px solid",borderRadius:"2rem",font:"inherit",cursor:"pointer"}}>
      {open?"Tilt the view":"View from the front"}
    </button>
    <p>Images by Jesse Allen and Robert Simmon for <a href="https://science.nasa.gov/earth/earth-observatory/world-of-change/columbia-glacier/">NASA Earth Observatory</a> using USGS Landsat data.</p>
  </section>
}
