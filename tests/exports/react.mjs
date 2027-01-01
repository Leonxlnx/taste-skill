// Bundle each React export independently. Unmount its StrictMode owner after
// a keyed remount and check for observers, pending animation frames and DOM.
import path from 'node:path'
import { require, batch, filesFor, setup, launch, wait, open } from './harness.mjs'
const {build}=require('esbuild')
const {rows:pool,engine,save}=batch('react','N28,M13,R196,L05,T052,V001,R292,T017,T068,N47,R267,N30,N34,A01,M04,C24,R304,R381')
const rows=[],errors=[],now=Date.now()
const lib=await build({stdin:{contents:'import * as jsx from "react/jsx-runtime";import * as React from "react";import {createRoot} from "react-dom/client";window.bridge={React,jsx,createRoot};',resolveDir:path.dirname(require.resolve('react'))},bundle:true,define:{'process.env.NODE_ENV':'"development"'},target:'es2022',write:false,logLevel:'silent'})
const renderer=lib.outputFiles[0].contents
const main=String.raw`
import Item from './Component.tsx'
const {React,createRoot}=window.bridge,box=document.querySelector('main'),root=createRoot(box)
window.refresh=(number)=>{
 const props={className:'scene',style:{maxWidth:'750px',margin:'0 auto'},...(number?{options:{},progress:.48}:{})}
 root.render(<React.StrictMode><Item key={number} {...props}/></React.StrictMode>)
}
window.clean=()=>root.unmount()
window.refresh(0)`
const html='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><link href="app.css" rel="stylesheet"><style>*{box-sizing:border-box}body{margin:0}</style><main></main><script src="react.js"></script><script type=module src="app.js"></script>'
const stub={
 'react':'module.exports=window.bridge.React',
 'react/jsx-runtime':'module.exports=window.bridge.jsx'
}
function observe(){
 let raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window)
 const callbacks=new Set(),ro=new Map()
 window.requestAnimationFrame=fn=>{let id=raf(t=>{callbacks.delete(id);fn(t)});callbacks.add(id);return id}
 window.cancelAnimationFrame=id=>{callbacks.delete(id);return caf(id)}
 for(const k of ['ResizeObserver','IntersectionObserver','MutationObserver']){
  const Constructor=window[k]
  window[k]=class extends Constructor{
   observe(t,...args){if(!ro.has(this))ro.set(this,Object.assign(new Set(),{key:k,origin:String(new Error().stack).split("\n").slice(1,4).join(" ").slice(0,320)}));ro.get(this).add(t);return super.observe(t,...args)}
   disconnect(){ro.delete(this);return super.disconnect()}
   unobserve(t){ro.get(this)?.delete(t);if(!ro.get(this)?.size)ro.delete(this);return super.unobserve(t)}
  }
 }
 window.__observers=()=>[...ro.values()].filter(s=>!s.origin.includes("InjectedScript._setupGlobalListenersRemovalDetection")).map(s=>[s.key,s.origin]);window.running=()=>[callbacks.size,window.__observers().length,document.querySelector('main').childElementCount]
}
const bopts={write:false,outfile:'app.js',bundle:true,jsx:'automatic',format:'esm',target:'es2022',logLevel:'silent',loader:{'.woff2':'dataurl'}}
let b
try{
 for(let k=0;k<pool.length;k++){
  const row=pool[k],id=row.code,issues=[]
  const evidence={id,issues}
  try{
   if(!b||k%55===0||!b.isConnected()){await b?.close().catch(()=>{});b=await launch(engine)}
   const src=await filesFor(id)
   const result=await build({...bopts,stdin:{contents:main,loader:'tsx'},plugins:[{name:'selected',setup(build){
    build.onResolve({filter:/.*/},a=>{
     if(Object.hasOwn(stub,a.path))return {path:a.path,namespace:'react'}
     const name=path.posix.normalize(path.posix.join(path.posix.dirname(a.importer),a.path))
     for(const key of [name,name+'.ts',name+'.tsx',name+'.mjs'])if(src.has(key))return {path:key,namespace:'part'}
     throw Error('missing '+name)
    })
    build.onLoad({filter:/.*/,namespace:'react'},a=>({contents:stub[a.path],loader:'js'}))
    build.onLoad({filter:/.*/,namespace:'part'},a=>{
     const ext=path.extname(a.path).slice(1)
     return {contents:Buffer.from(src.get(a.path)),loader:ext==='mjs'?'js':['tsx','ts','js','json','css'].includes(ext)?ext:'dataurl'}
    })
   }}]})
   if(result.warnings?.length)issues.push(...result.warnings.map(x=>x.text.slice(0,120)))
   const extra=new Map([['index.html',html],['react.js',renderer],['app.css','']])
   for(const f of result.outputFiles)extra.set(path.basename(f.path),f.contents)
   const p=await setup(b,k%2?1220:390,k%2?810:844,k%3===0,issues,id)
   try{
    await p.addInitScript(observe)
    await open(p,src,issues,'index.html',extra)
    await p.waitForFunction(()=>document.querySelector('.scene')?.childElementCount>0,null,{timeout:12500})
    await p.evaluate(async()=>{await document.fonts.ready})
    await wait(125)
    const result=await p.evaluate(()=>{const el=document.querySelector('.scene');const a=[el.childElementCount,el.querySelectorAll('canvas').length,el.clientHeight];window.previous=el;window.refresh(1);return a})
    evidence.initial=result
    await p.waitForFunction(()=>document.querySelector('.scene')!==window.previous&&document.querySelector('.scene')?.childElementCount>0,null,{timeout:12500})
    await wait(145)
    evidence.after=await p.evaluate(()=>{const el=document.querySelector('.scene');return [el.childElementCount,el.querySelectorAll('canvas').length,el.clientHeight]})
    if(!result[2]||!evidence.after[2])issues.push('Empty host')
    await p.evaluate(()=>window.clean())
    await wait(75)
    evidence.rest=await p.evaluate(()=>window.running())
    if(evidence.rest[1])evidence.notes=await p.evaluate(()=>window.__observers())
    if(evidence.rest.some(Boolean))issues.push('Remaining callbacks, observers, children: '+evidence.rest)
   }finally{await p.context().close().catch(()=>{})}
  }catch(e){issues.push(String(e).slice(0,270))}
  rows.push(evidence)
  if(issues.length)errors.push([id,issues.slice(0,2)])
  if(k%50===0||k===pool.length-1){console.log(k+1+'/'+pool.length,Math.round((Date.now()-now)/1000)+'s',errors.length+' flagged')}
 }
}finally{await b?.close();save(rows)}
if(errors.length){console.error(errors.slice(0,6));process.exitCode=1}
