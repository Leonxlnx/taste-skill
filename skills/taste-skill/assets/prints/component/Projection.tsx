'use client'

import {useEffect,useRef} from 'react'
import {attach,height,width} from './decal.mjs'

type Props={
  poster:string
  scene:string
  art:string
  alt:string
  progress?:number
  className?:string
}

export default function Projection({poster,scene,art,alt,progress=1,className}:Props){
  const photo=useRef<HTMLImageElement>(null)
  const base=useRef<HTMLImageElement>(null)
  const layer=useRef<HTMLCanvasElement>(null)
  const driver=useRef<ReturnType<typeof attach>|null>(null)
  useEffect(()=>{
    if(!photo.current||!base.current||!layer.current)return
    const current=attach(photo.current,base.current,layer.current,art)
    driver.current=current
    return ()=>{current.destroy();driver.current=null}
  },[poster,scene,art])
  useEffect(()=>{driver.current?.set(progress)},[poster,scene,art,progress])
  const over={position:'absolute',inset:0,width:'100%',height:'100%',visibility:'hidden',pointerEvents:'none'} as const
  return <span className={className} style={{display:'block',position:'relative',isolation:'isolate'}}>
    <img ref={photo} src={poster} alt={alt} width={width} height={height}
      style={{width:'100%',height:'auto',display:'block'}}/>
    <img ref={base} src={scene} alt="" width={width} height={height} loading="lazy" style={over}/>
    <canvas ref={layer} aria-hidden="true" style={over}/>
  </span>
}
