// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Steer the pointillist current",
  "paper": "#09090c",
  "colors": [
    "#fff8e6",
    "#ccadff"
  ],
  "centerX": 0.715,
  "centerY": 0.386,
  "inlet": 0.627,
  "spread": 0.392,
  "radius": 0.385,
  "eye": 0.061,
  "turns": 3.83,
  "strands": 55,
  "pitch": 2.48,
  "shape": "Squares",
  "weight": 1.31,
  "contrast": 0.904,
  "scatter": 0.836,
  "roughness": 0.81,
  "reverse": false,
  "speed": 0.47,
  "seed": 83531
}
const { PI, sin, cos, tan, asin, atan2, pow, exp, floor, ceil, round, abs, min, max, sqrt, hypot, log } = Math
const tau=2*PI, rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const lerp=(a,b,t)=>a+(b-a)*t
const fract=x=>x-floor(x)
const mod=(n,d)=>(n%d+d)%d
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function random(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const rgb=hex=>[1,3,5].map(i=>parseInt(String(hex).slice(i,i+2),16)||0)
const hex=v=>'#'+v.map(x=>round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mix=(from,to,n)=>{
  const a=rgb(from),b=rgb(to)
  return hex(a.map((x,i)=>lerp(x,b[i],clamp(n))))
}
const rgba=(color,alpha)=>'rgba('+rgb(color).join(',')+','+clamp(alpha)+')'
function colors(o,defaults){
  const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
  const pal=Array.isArray(o.colors)?o.colors.filter(valid):[]
  const seq=pal.length?pal:defaults.colors
  return i=>seq[mod(i,seq.length)]
}
function stops(paint,list){
  for(let i=0;i<list.length;i++){
    const a=list[i]
    if(typeof a==='string')paint.addColorStop(i/max(list.length-1,1),a)
    else paint.addColorStop(clamp(a[0]),a[1])
  }
  return paint
}
function circle(ctx,x,y,r,fill){
  if(!(r>0))return
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"centerX":[0.39,0.82,0.001],"centerY":[0.255,0.715,0.001],"inlet":[0.18,0.87,0.001],"spread":[0.12,0.64,0.005],"radius":[0.16,0.54,0.001],"eye":[0.044,0.36,0.001],"turns":[0.96,4.7,0.01],"strands":[17,131,1],"pitch":[1.25,5.6,0.01],"weight":[0.17,1.71,0.01],"contrast":[0.5,2,0.005],"scatter":[0,1.53,0.005],"roughness":[0,1.4,0.005]}
  for(const [key,[lo,hi,step]] of Object.entries(limits)){
    let n=Number(o[key])
    if(!Number.isFinite(n))n=defaults[key]
    o[key]=clamp(step===1?round(n):n,lo,hi)
  }
  const element=(tag,parent,name)=>{
    const node=doc.createElement(tag)
    if(name)node.className=name
    if(parent)parent.append(node)
    return node
  }
  const host=element('div',root,'view-a-stream-of-stipples-rolling-into-a-vortex')
  const canvas=element('canvas',host),ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const off=[],dispose=fn=>off.push(fn)
  const on=(node,type,fn,opts)=>{node.addEventListener(type,fn,opts);dispose(()=>node.removeEventListener(type,fn,opts))}
  const query=win.matchMedia('(prefers-reduced-motion: reduce)')
  const description=s=>{if(s){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',s);canvas.removeAttribute('aria-hidden')}}
  const point=ev=>{
    const box=host.getBoundingClientRect()
    return [(ev.clientX-box.left)*w/max(box.width,.01),(ev.clientY-box.top)*h/max(box.height,.01)]
  }
  let w=1,h=1,ratio=1,reduced=query.matches,alive=true,visible=true,frame=0,last=0,wall=0,t=0
  let dirty=true,again=false,drawing=false
  const speed=()=>reduced?0:clamp(Number(o.speed)||0,0,6)
  // A decoded image or font can arrive after the host leaves the viewport.
  // Allow one static repaint. Never drive animation from an offscreen draw.
  const schedule=()=>{if(alive&&(visible||dirty&&!drawing)&&!doc.hidden&&!frame)frame=win.requestAnimationFrame(update)}
  const request=()=>{dirty=true;schedule()}
  const animate=()=>{if(!reduced){again=true;schedule()}else request()}
  function update(now){
    frame=0
    if(!alive||doc.hidden)return
    if(!visible){if(dirty)paint(0);return}
    if(!dirty&&!again&&!speed())return
    const dt=last?clamp((now-last)/1000,0,.06):0
    if(last&&!dirty&&!again&&dt<1/54){schedule();return}
    t+=dt*speed();wall+=dt;last=now
    paint(dt)
    if(speed()||again||dirty)schedule()
  }
  function paint(dt){
    again=false;dirty=false
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    drawing=true
    try{draw(w,h,t,dt,ratio)}finally{drawing=false;ctx.restore()}
  }
  const draw=initialize()
  const resize=()=>{
    if(!alive)return
    const x=max(1,host.clientWidth),y=max(1,host.clientHeight)
    const r=min(2,win.devicePixelRatio||1,sqrt(4800000/(x*y)))
    if(x===w&&y===h&&r===ratio&&canvas.width===round(w*r))return
    w=x;h=y;ratio=r
    canvas.width=max(1,round(w*r));canvas.height=max(1,round(h*r))
    paint(0)
    if(speed()||again)schedule()
  }
  const observer=new win.ResizeObserver(resize)
  observer.observe(host)
  if(win.IntersectionObserver){
    const io=new win.IntersectionObserver(entries=>{
      visible=entries.at(-1)?.isIntersecting??true
      last=0
      if(visible&&(dirty||again||speed()))schedule()
    })
    io.observe(host)
    dispose(()=>io.disconnect())
  }
  on(query,'change',()=>{reduced=query.matches;last=0;request()})
  on(doc,'visibilitychange',()=>{last=0;if(!doc.hidden&&(dirty||again||speed()))schedule()})
  resize()
  return ()=>{
    if(!alive)return
    alive=false
    if(frame)win.cancelAnimationFrame(frame)
    observer.disconnect()
    for(const fn of off.reverse())fn()
    host.remove()
    canvas.width=canvas.height=1
  }
  function initialize(){
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)

      let mesh=null
      const buffer=element('canvas'),g=buffer.getContext('2d')
      const rgbA=rgb(c(0)),rgbB=rgb(c(1))
      const roundPoint=o.shape==='Round',bar=o.shape==='Bars'
      dispose(()=>{buffer.width=buffer.height=1;mesh=null})
      function build(w,h){
        const W=min(w,h*2.35),H=min(h,w*.897)
        const left=(w-W)*.5,top=(h-H)*.5
        const px=max(1.38,o.pitch*clamp(W/988,.69,1.55),sqrt(w*h/431000))
        const cols=max(1,ceil(w/px)),rows=max(1,ceil(h/px))
        const unit=3
        buffer.width=cols*unit
        buffer.height=rows*unit
        const bitmap=g.createImageData(buffer.width,buffer.height)
        const X=left+W*o.centerX,Y=top+H*o.centerY
        const radius=min(H*o.radius,(w-X)*.912,Y*.899,(h-Y)*.895)
        const inner=radius*o.eye
        const hand=o.reverse?-1:1
        const rng=random(o.seed)
        const records=[]
        // Each run has its own pitch, downstream phase and edge diffusion.
        for(let i=0;i<o.strands;i++){
          const v=(i+rng())/o.strands
          const lane=v-.5,phase=tau*rng()
          const a0=hand*(1.231+.216*lane+.087*sin(i))
          const first=inner+radius*(.012+.154*v)
          const reach=radius*(.586+.402*v+.046*sin(phase))
          const turns=o.turns*(.712+.303*v+.042*cos(phase))
          const seam=[X+first*cos(a0),Y+first*sin(a0)]
          const feed=top+H*o.inlet
          const bow=(.09+.13*rng())*W
          const control=[seam[0]-bow*sin(a0)*hand,seam[1]+bow*cos(a0)*hand]
          const tint=rng()
          const brightness=.46+.64*rng()
          let prev=null,dist=0,next=rng()*px
          const append=(x,y,f,blur,power)=>{
            if(prev){
              const dx=x-prev[0],dy=y-prev[1],step=hypot(dx,dy)
              while(next<dist+step){
                const r=(next-dist)/max(step,1e-6)
                const a=tau*rng(),rr=blur*px*rng()**2
                const px0=prev[0]+dx*r+rr*cos(a),py0=prev[1]+dy*r+rr*sin(a)
                const rift=.51+.27*sin(next*.091+phase)+.22*cos(next*.043+phase*2)
                if(rng()<.54+.42*rift){
                  records.push(px0,py0,f,power*brightness*(.53+.67*rng())*(.63+.42*rift),next/px*.177+phase,tint)
                }
                if(rng()<.084*o.scatter){
                  const d=px*(2+37*(1-f)+6*blur)*rng()**2
                  records.push(px0+d*cos(a),py0+d*sin(a),f,power*(.19+.57*rng()),next/px*.13+phase,tint)
                }
                next+=px*(.685+.954*rng())
              }
              dist+=step
            }
            prev=[x,y]
          }
          const startX=-px*3,sy=feed+lane*o.spread*H
          const middleX=left+W*(.18+.115*sin(phase))
          const middleY=feed+(Y<feed?1:-1)*H*(.184+.144*cos(i*.39))+lane*H*o.spread*.38
          for(let j=0;j<=137;j++){
            const s=j/137,q=1-s
            const wave=H*o.roughness*q*q
            const x=startX*q**3+3*middleX*q*q*s+3*control[0]*q*s*s+seam[0]*s**3
              +wave*(.101*cos(22*s+phase)+.063*sin(38*s-phase))
            const y=sy*q**3+3*middleY*q*q*s+3*control[1]*q*s*s+seam[1]*s**3
              +wave*(.13*sin(14*s+phase)+.059*sin(44*s-2*phase))
            const weight=(.79+.216*s)*(1-.38*abs(lane))
            append(x,y,s*s*(3-2*s),(.59+q*q*4.77)*o.scatter,weight)
          }
          // A shared angular derivative joins the curl to the last inlet tangent.
          for(let j=1;j<=399;j++){
            const s=j/399,a=a0-hand*turns*tau*s
            const ring=lerp(first,reach,s**1.204)
            const drift=o.roughness*min(s*6,1)
            const r=ring+radius*drift*(.026*sin(3*a+phase*.18)+.017*cos(5*a+.03*i)+.007*sin(17*a+phase))
            const x=X+r*cos(a)*(1+.018*sin(phase))
            const y=Y+r*sin(a)*.941
            const weight=(.99-.161*s)*(.522+.478*smooth(.018,.122,s))*(1-smooth(.849,1,s))
            append(x,y,1,(.386+1.068*s**4)*o.scatter,weight)
          }
        }
        const swatches=range(16,i=>rgbA.map((v,k)=>round(lerp(v,rgbB[k],(i/15)**3*.82))))
        return {w,h,W,H,X,Y,radius,inner,cols,rows,bitmap,records:new Float32Array(records),
          light:new Float32Array(cols*rows),tint:new Uint8Array(cols*rows),swatches}
      }
      return(w,h,t,dt)=>{
        const [u,v]=follow(dt)
        if(!mesh||mesh.w!==w||mesh.h!==h)mesh=build(w,h)
        rect(0,0,w,h,paper)
        const {W,H,X,Y,radius,inner,cols,rows,bitmap,records,light,tint,swatches}=mesh
        light.fill(0)
        const dx=clamp((u-.5)*W*.282,-X+radius*1.04,w-X-radius*1.04)
        const dy=clamp((v-.5)*H*.348,-Y+radius*1.04,h-Y-radius*1.04)
        const xx=X+dx,yy=Y+dy
        const kx=cols/w,ky=rows/h
        const mask=inner**2
        for(let j=0;j<records.length;j+=6){
          const blend=records[j+2]
          const pt=records[j+4]
          const wave=sin(pt-t*3.71)
          const x=records[j]+blend*dx,y=records[j+1]+blend*dy
          if(x<0||y<0||x>=w||y>=h||(x-xx)**2+(y-yy)**2<mask)continue
          const p=floor(x*kx)+cols*floor(y*ky)
          const amp=records[j+3]*(.781+.352*wave+.143*sin(pt*1.73-t*6.418))
          if(amp>light[p]){
            light[p]=amp
            tint[p]=floor(15.999*records[j+5])
          }
        }
        const data=bitmap.data,bw=bitmap.width
        data.fill(0)
        const stamp=(p,r,g,b,a)=>{data[p]=r;data[p+1]=g;data[p+2]=b;data[p+3]=a}
        for(let k=0;k<light.length;k++){
          if(light[k]<.021)continue
          const a=255*clamp(o.weight*light[k]**o.contrast)
          const [r,g,b]=swatches[tint[k]]
          const p=12*((k%cols)+floor(k/cols)*bw)
          if(roundPoint){
            const m=p+4*(bw+1)
            stamp(m,r,g,b,a)
            for(const q of [-1,1,-bw,bw])stamp(m+q*4,r,g,b,.659*a)
          }else if(bar){
            for(let q=0;q<3;q++)stamp(p+4*(bw+q),r,g,b,a)
          }else{
            stamp(p,r,g,b,a);stamp(p+4,r,g,b,a)
            stamp(p+4*bw,r,g,b,a);stamp(p+4*(bw+1),r,g,b,a)
          }
        }
        g.putImageData(bitmap,0,0)
        ctx.imageSmoothingEnabled=true
        ctx.imageSmoothingQuality='medium'
        ctx.drawImage(buffer,0,0,w,h)
      }
  }
}
