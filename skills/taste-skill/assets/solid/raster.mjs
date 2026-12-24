// Geometric projection and covered-pixel test shared by the artwork
// previews, software fallback and high-resolution still export.
import {booth,pigment} from './booth.mjs'
const {cos,sin,PI,floor,ceil,max,min,sqrt}=Math
const rad=x=>x*PI/180
export function camera({lift=-12,turn=20,lean=-7,depth=1,light=0}={},ratio){
  const u=rad(turn),v=rad(lift),s=rad(lean)
  const a=cos(u),b=sin(u),c=cos(v),d=sin(v),e=cos(s),f=sin(s)
  const axes=[e*a-f*d*b,-f*c,e*b+f*d*a,f*a+e*d*b,e*c,f*b-e*d*a,-c*b,d,c*a]
  return {axes,depth,ca:cos(rad(light)),sa:sin(rad(light)),eye:8+ratio*2.7}
}
// Let the material advance through the mark itself, including when
// the camera moves. Keep both ends exact for a still or a reverse scroll.
const bounds=new WeakMap()
function guide(mesh,h,p){
  const progress=p.reveal??0
  if(!p.wire||progress>=1)return
  const linear=pigment(p.wire)
  if(!linear)return
  const bright=.2126*linear[0]+.7152*linear[1]+.0722*linear[2]>.235
  const stroke=p.wire.slice(1).match(/../g).map(x=>parseInt(x,16)/255)
  let extent=bounds.get(mesh)
  if(!extent){
    let lo=Infinity,hi=-Infinity
    for(let i=0;i<mesh.coord.length;i+=3){
      lo=min(lo,mesh.coord[i]);hi=max(hi,mesh.coord[i])
    }
    bounds.set(mesh,extent=[lo,hi])
  }
  const [lo,hi]=extent
  return {stroke,bright,stop:progress>0?lo+(hi-lo)*progress:lo-.01,thick:min(1.6,max(.66,h/900)),freq:8.5}
}
export function fit(mesh,w,h,p={}){
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>8192||h>8192||w*h>16777216)
    throw Error('Use a canvas of up to 16 megapixels and 8192 pixels per side.')
  const cam=camera(p,mesh.ratio)
  const {eye,axes:a,depth}=cam
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  const xy=mesh.coord
  if(p.lock){
    right=mesh.ratio;left=-right;bottom=1;top=-1
  }else{
    for(let i=0;i<xy.length;i+=3){
      const x=xy[i],y=xy[i+1],z=xy[i+2]*depth
      const k=eye/(eye-a[6]*x-a[7]*y-a[8]*z)
      const u=(a[0]*x+a[1]*y+a[2]*z)*k
      const v=(a[3]*x+a[4]*y+a[5]*z)*k
      left=min(left,u);right=max(right,u);top=min(top,v);bottom=max(bottom,v)
    }
  }
  const scale=min(w/(right-left),h/(bottom-top))*(p.size??.965)
  const dx=w*(p.x??.5)-(left+right)*scale*.5
  const dy=h*(p.y??.5)-(top+bottom)*scale*.5
  return {...cam,w,h,dx,dy,scale,guide:guide(mesh,h,p),aspect:(right-left)/(bottom-top)}
}
// Match the footprint of the reflected pixel to its area on the chart.
// Sharp highlights otherwise shimmer along deep curves as the word turns.
const mipmaps=new WeakMap()
function levels(map){
  if(mipmaps.has(map))return mipmaps.get(map)
  const list=[map]
  let {w,pixels:src}=map
  while(w>=6){
    const t=w>>1,dst=new Uint8ClampedArray(t*t*4),k=w*4
    for(let i=0;i<t*t;i++){
      const n=(Math.floor(i/t)*w+(i%t))*8
      for(let j=0;j<3;j++){
        const a=n+j
        dst[4*i+j]=(src[a]+src[a+4]+src[a+k]+src[a+k+4]+2)>>2
      }
    }
    list.push({w:t,pixels:dst})
    w=t
    src=dst
  }
  mipmaps.set(map,list)
  return list
}
// Lines are a section through the physical solid, in object coordinates.
// Use the screen derivative to keep the threads the same width around a bend.
function section(u,step,thick){
  if(step<.00005||step>.41)return 0
  const gap=Math.abs(u-Math.round(u))/step
  const side=Math.min(1,Math.max(0,thick+.5-gap))
  const t=min(1,max(0,(step-.00005)/.00295)),b=min(1,max(0,(step-.13)/.28))
  return side*t*t*(3-2*t)*(1-b*b*(3-2*b))
}
export function render(mesh,w,h,p={},custom){
  if(!(w>0&&h>0&&w*h<=10000000))throw Error('Use an image below 10 megapixels.')
  const {coord:q,normal:n,ao,tri:t}=mesh
  const {axes:m,scale,dx,dy,depth,ca,sa,eye,guide:wire}=fit(mesh,w,h,p)
  const data=new Uint8ClampedArray(w*h*4)
  const zbuffer=new Float32Array(w*h).fill(-Infinity)
  const v=new Float32Array(q.length*2)
  const maps=levels(custom||booth(p.tint||0,p.hq?640:384))
  const span=(maps[0].w-1)*.5
  const freq=wire?.freq,band=freq?new Float64Array(12):null
  const stop=wire?.stop*freq+.17,thick=wire?.thick
  for(let i=0;i<q.length;i+=3){
    const j=i*2,x=q[i],y=q[i+1],z=q[i+2]*depth
    const u=m[0]*x+m[1]*y+m[2]*z,r=m[3]*x+m[4]*y+m[5]*z,l=m[6]*x+m[7]*y+m[8]*z
    const k=eye/(eye-l)
    v[j]=u*k*scale+dx;v[j+1]=r*k*scale+dy;v[j+2]=l
    const a=n[i],b=n[i+1],c=n[i+2]/depth
    const s=m[0]*a+m[1]*b+m[2]*c,f=m[3]*a+m[4]*b+m[5]*c,d=m[6]*a+m[7]*b+m[8]*c
    // Compensate for view ray angle before turning the studio.
    const S=s+u*k*d/eye,F=f+r*k*d/eye
    v[j+3]=ca*S+sa*F;v[j+4]=ca*F-sa*S;v[j+5]=d-(s*u+f*r)*k/eye
  }
  for(let i=0;i<t.length;i+=3){
    const ai=t[i],bi=t[i+1],ci=t[i+2],a=6*ai,b=6*bi,c=6*ci
    const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
    const abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay
    const det=abx*acy-aby*acx
    if(det<=.000001)continue
    const l=max(0,ceil(min(ax,bx,cx)-.501)),r=min(w-1,floor(max(ax,bx,cx)-.499))
    if(l>r)continue
    const top=max(0,ceil(min(ay,by,cy)-.501)),bottom=min(h-1,floor(max(ay,by,cy)-.499))
    if(top>bottom)continue
    const inv=1/det
    const db=acy*inv,dc=-aby*inv
    // Differential of n / length(n) at the face centre in screen space.
    const a1=v[a+3],a2=v[a+4],a3=v[a+5]
    const u1=v[b+3]-a1,u2=v[b+4]-a2,u3=v[b+5]-a3
    const v1=v[c+3]-a1,v2=v[c+4]-a2,v3=v[c+5]-a3
    const mx=a1+(u1+v1)/3,my=a2+(u2+v2)/3,mz=a3+(u3+v3)/3
    const n2=1/max(.0001,mx*mx+my*my+mz*mz)
    const bdot=(mx*u1+my*u2+mz*u3)*n2,cdot=(mx*v1+my*v2+mz*v3)*n2
    const b1=u1-mx*bdot,b2=u2-my*bdot,c1=v1-mx*cdot,c2=v2-my*cdot
    const ux=b1*db+c1*dc,uy=b2*db+c2*dc
    const vx=(abx*c1-acx*b1)*inv,vy=(abx*c2-acx*b2)*inv
    const area=max(ux*ux+uy*uy,vx*vx+vy*vy)*n2*span*span
    const level=min(maps.length-1,max(0,Math.round(.5*Math.log2(area))))
    const {w:tw,pixels:tex}=maps[level]
    const bound=tw-1,center=tw/2-.5,reach=tw*(.5-.5/maps[0].w)
    if(freq){
      for(let j=0;j<3;j++){
        const s=j===2?depth*freq:freq, k=4*j
        const base=q[ai*3+j],v=(q[bi*3+j]-base)*s,d=(q[ci*3+j]-base)*s
        band[k]=base*s+(j===0?.17:j===1?.48:.12)
        band[k+1]=v;band[k+2]=d
        band[k+3]=Math.hypot(v*db+d*dc,(abx*d-acx*v)*inv)
      }
    }
    for(let y=top;y<=bottom;y++){
      let beta=((l+.5-ax)*acy-(y+.5-ay)*acx)*inv
      let gamma=((y+.5-ay)*abx-(l+.5-ax)*aby)*inv
      for(let x=l,index=y*w+l;x<=r;x++,index++,beta+=db,gamma+=dc){
        const alpha=1-beta-gamma
        if(min(alpha,beta,gamma)<-.00015)continue
        const z=alpha*v[a+2]+beta*v[b+2]+gamma*v[c+2]
        if(z<zbuffer[index])continue
        zbuffer[index]=z
        const nx=alpha*v[a+3]+beta*v[b+3]+gamma*v[c+3]
        const ny=alpha*v[a+4]+beta*v[b+4]+gamma*v[c+4]
        const nz=alpha*v[a+5]+beta*v[b+5]+gamma*v[c+5]
        if(freq&&band[0]+beta*band[1]+gamma*band[2]>=stop){
          const x=section(band[0]+beta*band[1]+gamma*band[2],band[3],thick)
          const y=section(band[4]+beta*band[5]+gamma*band[6],band[7],thick)
          const zline=section(band[8]+beta*band[9]+gamma*band[10],band[11],thick)
          const unit=1/sqrt(max(.0000001,nx*nx+ny*ny+nz*nz))
          const edge=(1-min(1,max(0,nz*unit)))**3
          const f=.5-(.39*ny+.2*nx)*unit
          const light=min(1,max(x,y,zline*.87,edge)*(.55+f*.79))
          const occlusion=255*(alpha*ao[ai]+beta*ao[bi]+gamma*ao[ci])
          const base=4*index,shade=wire.bright?.036+.12*f:.63+.37*f
          for(let id=0;id<3;id++)data[base+id]=(shade*(1-light)+wire.stroke[id]*light)*occlusion
          data[base+3]=255
          continue
        }
        const scale=reach/sqrt(max(.0000001,nx*nx+ny*ny+nz*nz))
        const j=min(bound-.00001,max(0,center+nx*scale)),k=min(bound-.00001,max(0,center+ny*scale))
        const ix=floor(j),iy=floor(k),u=j-ix,uu=1-u,yv=k-iy,yy=1-yv
        const adr=(iy*tw+ix)*4,later=adr+tw*4
        const occlusion=alpha*ao[ai]+beta*ao[bi]+gamma*ao[ci]
        const base=4*index
        for(let id=0;id<3;id++){
          data[base+id]=((tex[adr+id]*uu+tex[adr+4+id]*u)*yy+(tex[later+id]*uu+tex[later+4+id]*u)*yv)*occlusion
        }
        data[base+3]=255
      }
    }
  }
  return {w,h,data}
}
