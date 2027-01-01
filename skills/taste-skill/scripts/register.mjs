#!/usr/bin/env node
/*
  Refine rough measurements for the same flat surface in two local stills.
  node scripts/register.mjs BASE SECOND --points "x,y,u,v x,y,u,v ..." [--radius 16]

  Supply 5–32 unique marks. Measure x,y in BASE and u,v in SECOND in
  original pixels, from top left. Use fixed, textured details across one plane.
  The radius is in original pixels of SECOND, 1–64. Local Chrome, no uploads.
  The JSON result is input to assets/layers/paired.mjs. Check the fit visually.
  Use the module directly if the measurements are exact. See assets/layers/paired.md.
*/
import './lib/help.mjs'
import {existsSync,realpathSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {picture,pictureLab} from './lib/style-picture.mjs'
import {registerPair} from '../assets/layers/paired.mjs'

export function options(args){
  const {values,positionals}=parseArgs({args,allowPositionals:true,options:{
    points:{type:'string'},radius:{type:'string',default:'16'}
  }})
  if(positionals.length!==2)throw Error('Supply two local stills. See --help.')
  if(!/^\d{1,2}$/.test(values.radius)||+values.radius<1||+values.radius>64)
    throw Error('Use an integer radius from 1 to 64 pixels.')
  const tuples=values.points?.trim().split(/\s+/)||[]
  if(tuples.length<5||tuples.length>32)throw Error('Give 5 to 32 pairs of marks.')
  const points=tuples.map(t=>{
    const row=t.split(',')
    if(row.length!==4||!row.every(n=>/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(n)&&Number.isFinite(+n)))
      throw Error('Use four pixel coordinates x,y,u,v per mark.')
    return row.map(Number)
  })
  const [base,second]=positionals.map(n=>picture(n).file)
  if(base===second)throw Error('Supply two different stills.')
  return {base,second,points,radius:+values.radius}
}

// Runs in an offline blank tab. Do not send pixels or filenames in the result.
export async function locate({a,b,points,radius}){
  async function sample({src,original}){
    const image=new Image()
    image.src=src
    await image.decode()
    const {naturalWidth:w,naturalHeight:h}=image
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    const c=canvas.getContext('2d',{willReadFrequently:true})
    c.drawImage(image,0,0)
    const raw=c.getImageData(0,0,w,h).data
    const pixels=new Uint8Array(w*h)
    for(let i=0;i<pixels.length;i++){
      const n=4*i
      pixels[i]=(raw[n]+2*raw[n+1]+raw[n+2])/4
    }
    return {pixels,w,h,sx:w/original[0],sy:h/original[1]}
  }
  const left=await sample(a),right=await sample(b)
  const rows=points.map(([x,y,u,v])=>[x*left.sx,y*left.sy,u*right.sx,v*right.sy])
  // Local affine approximation for the small patch around each mark. The
  // final projection is still fitted jointly in the original coordinates.
  function find([x,y,u,v]){
    let xx=0,yy=0,xy=0,ux=0,uy=0,vx=0,vy=0
    for(const [a,b,c,d] of rows){
      const dx=a-x,dy=b-y,weight=1/(1+dx*dx+dy*dy)
      xx+=weight*dx*dx;yy+=weight*dy*dy;xy+=weight*dx*dy
      ux+=weight*(c-u)*dx;uy+=weight*(c-u)*dy
      vx+=weight*(d-v)*dx;vy+=weight*(d-v)*dy
    }
    const det=xx*yy-xy*xy
    if(det<1e-4)return
    const A=(yy*ux-xy*uy)/det,B=(xx*uy-xy*ux)/det
    const C=(yy*vx-xy*vy)/det,D=(xx*vy-xy*vx)/det
    const step=Math.max(1,Math.min(3,Math.round(Math.min(left.w,left.h)/570)))
    const k=step*8
    if(x<k+1||y<k+1||x>=left.w-k-1||y>=left.h-k-1)return
    const sample=[],offset=[],n=17**2
    let s=0,s2=0,l=0,t=0
    for(let j=-k;j<=k;j+=step)for(let i=-k;i<=k;i+=step){
      const p=left.pixels[Math.round(x)+i+(Math.round(y)+j)*left.w]
      const dx=Math.round(A*i+B*j),dy=Math.round(C*i+D*j)
      sample.push(p);offset.push(dx+dy*right.w)
      s+=p;s2+=p*p;l=Math.max(l,Math.abs(dx));t=Math.max(t,Math.abs(dy))
    }
    const variance=n*s2-s*s
    if(variance<n*n*16)return
    function score(i,j){
      if(i<l||j<t||i>=right.w-l||j>=right.h-t)return -1
      let q=0,q2=0,r=0
      const center=i+j*right.w
      for(let m=0;m<n;m++){
        const w=right.pixels[center+offset[m]]
        q+=w;q2+=w*w;r+=sample[m]*w
      }
      const d=n*q2-q*q
      return d<n*n*16?-1:(n*r-s*q)/Math.sqrt(d*variance)
    }
    let peak=-1,cx=0,cy=0
    const rx=radius*right.sx,ry=radius*right.sy,observations=[]
    for(let j=Math.ceil(v-ry);j<=v+ry;j++)for(let i=Math.ceil(u-rx);i<=u+rx;i++){
      const value=score(i,j)
      if(value>.74)observations.push([i,j,value])
      if(value>peak){peak=value;cx=i;cy=j}
    }
    if(peak<.8||observations.some(([i,j,s])=>Math.hypot(i-cx,j-cy)>4&&s>peak-.035))return
    const fine=(l,r)=>Math.max(-.5,Math.min(.5,(l-r)/(2*(l+r-2*peak)||1)))
    const X=cx+fine(score(cx-1,cy),score(cx+1,cy))
    const Y=cy+fine(score(cx,cy-1),score(cx,cy+1))
    if(Math.abs(X-u)>rx||Math.abs(Y-v)>ry)return
    return [X/right.sx,Y/right.sy].map(n=>Number(n.toFixed(2)))
  }
  return rows.map(find)
}

export async function measure(tab,read,{base,second,points,radius}){
  const a=await read(base),b=await read(second)
  const input={base:a.original,second:b.original,points}
  registerPair({...input,limit:.05})
  const matches=await tab.evaluate(locate,{a,b,points,radius})
  const missing=matches.flatMap((p,i)=>p?[]:[i+1])
  if(missing.length)throw Error('Check mark(s) '+missing.join(', ')+'. Use distinctive details away from edges, repeats and moving objects.')
  const result={...input,points:points.map(([x,y],i)=>[x,y,...matches[i]])}
  const {error,errors}=registerPair(result)
  return {...result,error,errors}
}
async function run(){
  const o=options(process.argv.slice(2))
  const result=await pictureLab((tab,read)=>measure(tab,read,o))
  console.log(JSON.stringify(result))
}
if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url))
  run().catch(error=>{
    console.error('register: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check the flags in --help.':error.message))
    process.exitCode=1
  })
