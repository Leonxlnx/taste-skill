// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#251b18",
  "ink": "#ffeed9",
  "colors": [
    "#ff9659",
    "#ffe0ac"
  ],
  "leftTitle": "Street side",
  "rightTitle": "Inside",
  "first": "0.353,0.613,0.504,0.75,0.449,0.313,0.373,0.192,0.219,0.176,0.134,0.105,0.077,0.164,0.216,0.197,0.22,0.226,0.096,0.106,0.063,0.11,0.066,0.174,0.172,0.231,0.123,0.194,0.241,0.19,0.118,0.074,0.065,0.114,0.033,0.035,0.05,0.11,0.283,0.208,0.232,0.246,0.486,0.383,0.327,0.213,0.291,0.281,0.173,0.22,0.166,0.142,0.342,0.357,0.212,0.277,0.329,0.257,0.169,0.131,0.095,0.131,0.211,0.189,0.283,0.155,0.144,0.082,0.121,0.145,0.135,0.085,0.083,0.103,0.058,0.044,0.062,0.176,0.089,0.239,0.183,0.118,0.106,0.12,0.144,0.112,0.052,0.191,0.089,0.142,0.183,0.282,0.479,0.451,0.31,0.624,0.273,0.413,0.269,0.372,0.206,0.16,0.25,0.373,0.352,0.206,0.177,0.229,0.081,0.228,0.125,0.121,0.155,0.204,0.287,0.423,0.296,0.267,0.273,0.287,0.121,0.018,0.015,0.015,0.015,0.015,0.033,0.073,0.076,0.085,0.266,0.161,0.363,0.299,0.36,0.302,0.3,0.191,0.364,0.451,0.244,0.507,0.177,0.218,0.211,0.149,0.109,0.113,0.163,0.138,0.2,0.254,0.383,0.635,0.305,0.361,0.641,0.515,0.33,0.236,0.142,0.089,0.063,0.025,0.033,0.041,0.045,0.073,0.044,0.102,0.077,0.106,0.2,0.087,0.21,0.248,0.314,0.349,0.18,0.325",
  "second": "0.162,0.34,0.306,0.261,0.211,0.312,0.191,0.193,0.204,0.205,0.279,0.203,0.144,0.129,0.147,0.086,0.103,0.05,0.095,0.113,0.101,0.055,0.087,0.121,0.138,0.127,0.109,0.14,0.153,0.143,0.106,0.208,0.145,0.116,0.11,0.183,0.117,0.082,0.195,0.069,0.152,0.129,0.078,0.085,0.179,0.071,0.102,0.093,0.125,0.142,0.205,0.065,0.146,0.125,0.16,0.19,0.21,0.14,0.219,0.172,0.123,0.163,0.113,0.164,0.085,0.238,0.132,0.146,0.157,0.096,0.066,0.051,0.054,0.04,0.071,0.05,0.038,0.043,0.024,0.021,0.055,0.057,0.095,0.087,0.156,0.146,0.231,0.11,0.111,0.113,0.26,0.152,0.144,0.185,0.145,0.233,0.168,0.143,0.341,0.145,0.263,0.119,0.18,0.066,0.184,0.127,0.06,0.039,0.017,0.011,0.011,0.011,0.011,0.011,0.011,0.011,0.011,0.012,0.059,0.118,0.154,0.137,0.17,0.118,0.305,0.328,0.381,0.39,0.253,0.195,0.371,0.145,0.429,0.133,0.247,0.238,0.304,0.191,0.116,0.066,0.13,0.122,0.03,0.048,0.036,0.014,0.011,0.011,0.011,0.011,0.011,0.026,0.028,0.03,0.065,0.08,0.15,0.095,0.162,0.274,0.191,0.096,0.238,0.337,0.242,0.225,0.135,0.351,0.275,0.205,0.316,0.094,0.253,0.178,0.071,0.188,0.177,0.11,0.087,0.113",
  "active": "First",
  "mode": "rms",
  "period": 10,
  "unit": "s",
  "windowStart": 0.16,
  "windowEnd": 0.84,
  "falloff": 0.2,
  "columns": 162,
  "weight": 0.52,
  "showOther": true,
  "transition": 0.34,
  "fontWeight": 510,
  "showReadout": true,
  "layout": "Overlay",
  "firstLength": 10,
  "secondLength": 9,
  "firstMarks": "2.25 4.7 7.5",
  "secondMarks": "2.46 4.54 6.9",
  "locale": "en-US"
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
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"period":[1,86400,1],"windowStart":[0,0.98,0.01],"windowEnd":[0.02,1,0.01],"falloff":[0,0.45,0.01],"columns":[8,320,1],"weight":[0.13,0.91,0.01],"transition":[0,1,0.01],"fontWeight":[100,900,5],"firstLength":[0.1,86400,0.01],"secondLength":[0.1,86400,0.01]}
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
  const host=element('div',root,'view-a-paired-sound-comparison-on-one-waveform')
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
    const format=(v,d=0)=>{try{return v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})}catch{return v.toFixed(d)}}
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const start=clamp(o.windowStart,0,.98),end=max(start+.02,o.windowEnd)
    const pair=[o.first,o.second].map(s=>{const arr=readSamples(s);return arr.slice(floor(start*arr.length),ceil(end*arr.length))})
    const ratioOf=pair.map(a=>reduceSamples(a,1,o.mode)[0])
    const gain=pair.reduce((s,a)=>a.reduce((r,x)=>max(r,x),s),.000001)
    let target=o.active==='First'?0:1,progress=target
    const labels=[o.leftTitle,o.rightTitle]
    const bold=clamp(num(o.fontWeight,510),100,900)
    let cursor=null
    const select=(i,local)=>{
     if(i!==0&&i!==1)return
     target=i
     buttons.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))
     request()
     if(local)root.dispatchEvent(new win.CustomEvent('waveform:change',{detail:{index:i,label:labels[i]}}))
    }
    on(root,'waveform:select',e=>select(e.detail?.index,false))
    on(root,'waveform:position',e=>{
     const fraction=e.detail?.fraction
     cursor=Number.isFinite(fraction)?clamp(fraction,0,1):null
     request()
    })
    const buttons=labels.map((label,i)=>{
     const b=element('button',host)
     // A host can provide its own HTML labels and controls over the takes.
     if(o.waveOnly && o.layout==='Takes') { b.hidden=true; b.style.display='none' }
     b.type='button';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(i===target))
     on(b,'click',()=>{select(i,true)})
     return b
    })
    description(o.mode.toUpperCase()+', '+labels.map((l,i)=>l+' '+format(ratioOf[i],3)).join('. '))
    return (w,h,t,dt)=>{
     if(reduced||o.transition<=.01)progress=target
     else if(abs(progress-target)>.0005){progress=lerp(progress,target,1-exp(-dt*5.3/o.transition));animate()}else progress=target
     // Two takes on a common time axis. Each row, including its label, is a switch.
     if(o.layout==='Takes'){
       const seconds=[o.firstLength,o.secondLength],longest=max(...seconds)
       const tight=!o.waveOnly&&w<566,row=h*.5
       rect(0,0,w,h,paper)
       const fs=clamp(min(row*.184,w*.037),12,25)
       const inset=max(2,w*.012)
       const textColumn=o.waveOnly||tight?0:clamp(max(...labels.map(x=>width(x,fs,bold)))+fs*2.9,w*.168,w*.334)
       const startX=inset+textColumn,endX=w-inset
       const pigment=clamp(o.weight,.25,.91)
       for(let j=0;j<2;j++){
         const y=j*row,cy=y+row*(tight?.646:.5),radius=row*(tight?.246:.356)
         const glow=j?progress:1-progress
         const power=.42+.58*glow
         const length=(endX-startX)*seconds[j]/longest
         const color=mix(o.ink,c(j),power)
         const baseline=tight?y+fs*1.12:cy-fs*.568
         const fw=tight?endX*.643:textColumn-fs*1.33
         const side=tight?endX:inset+fs*1.12,which=tight?'right':'left'
         const caption=String(o.unit||'').trim()
         if (!o.waveOnly) {
         line(inset,y+.5,endX,y+.5,rgba(o.ink,.31),.9)
         circle(ctx,inset+fs*.32,baseline,fs*.242,color)
         if(j!==target)circle(ctx,inset+fs*.32,baseline,fs*.175,paper)
         txt(labels[j],inset+fs*1.12,baseline,fs,rgba(o.ink,.68+.32*glow),bold,'left',fw)
         txt(format(seconds[j],1)+' '+caption,side,tight?baseline:cy+fs*.71,fs*.83,rgba(o.ink,.78),bold,which,tight?endX*.323:textColumn-fs*1.33,smallFace)
         }
         line(startX,cy,startX+length,cy,rgba(color,.52),.82)
         const envelope=reduceSamples(pair[j],min(o.columns,max(2,floor(length))),o.mode)
         const r=envelope.map((v,i)=>[startX+length*i/(envelope.length-1||1),max(.44,v/gain*radius)])
         ctx.save()
         ctx.beginPath()
         for(let q=0;q<2;q++){
           for(let i=0;i<r.length;i++){
              const [x,b]=r[q?r.length-1-i:i],v=cy+(q?b:-b)
              if(!i&&!q)ctx.moveTo(x,v);else ctx.lineTo(x,v)
           }
         }
         ctx.closePath()
         ctx.fillStyle=stops(ctx.createLinearGradient(0,cy-radius,0,cy+radius),[rgba(color,.91*power),rgba(color,pigment*power),rgba(color,.19*power)])
         ctx.fill()
         ctx.strokeStyle=rgba(color,power)
         ctx.lineWidth=.68+pigment*.37
         ctx.stroke();ctx.restore()
         const points=String(j?o.secondMarks:o.firstMarks).trim().split(/[\s,]+/).map(Number)
         for(const m of points.slice(0,32)){
           if(!Number.isFinite(m)||m<=0||m>=seconds[j])continue
           const x=startX+length*m/seconds[j]
           line(x,cy-radius,x,cy+radius,rgba(o.ink,.36),.94)
           line(x,cy-radius,x,cy-radius+min(5,radius*.14),o.ink,1)
         }
         if(j===target&&cursor!=null){
           const x=startX+length*cursor
           line(x,cy-radius,x,cy+radius,o.ink,1.56)
           circle(ctx,x,cy-radius,3.8,o.ink)
         }
         if(!buttons[j].dataset.row){
           buttons[j].dataset.row='1'
           Object.assign(buttons[j].style,{left:'0',top:(j*50)+'%',width:'100%',height:'50%','outlineOffset':'-3px'})
           buttons[j].setAttribute('aria-label',labels[j]+' · '+format(seconds[j],1)+' '+caption)
         }
       }
       line(inset,h-.5,endX,h-.5,rgba(o.ink,.31),.9)
       return
     }
     const a=o.mode==='rms'?'RMS':'Peak',value=ratioOf[1]>0?format(ratioOf[0]/ratioOf[1],1)+'×':'—'
     const count=min(o.columns,ceil(w/4)),bands=pair.map(s=>reduceSamples(s,count,o.mode))
     const size=clamp(min(h*.056,w*.033),12,21)
     rect(0,0,w,h,stops(ctx.createLinearGradient(0,0,0,h),[paper,mix(paper,c(0),.087),paper]))
     const X=w*.065,endX=w-X,d=(endX-X)/count,cy=h*(o.showReadout ? .491:.39)
     if(o.showReadout)txt(a+' ratio   '+value,X,h*.133,size*1.19,o.ink,bold,'left',w*.45)
     if(o.showReadout)cap(format(start*o.period,1)+' – '+format(end*o.period,1)+' '+o.unit,endX,h*.133,size*.814,o.ink,'right',w*.385)
     const tone=mix(c(0),c(1),progress)
     for(let i=0;i<count;i++){
        const u=(i+.5)/count,x=X+u*(endX-X)
        const k=o.falloff?lerp(.14,1,smooth(0,o.falloff,min(u,1-u))):1
        const a=lerp(bands[0][i],bands[1][i],progress)
        const H=h*(o.showReadout ? .249:.292)*k/gain,amp=max(1,H*a)
        if(o.showOther){
          const size=H*max(bands[0][i],bands[1][i])
          line(x,cy-size,x,cy+size,rgba(o.ink,.14),d*o.weight)
        }
        line(x,cy-amp,x,cy+amp,mix(tone,o.ink,a/gain*.4),d*o.weight)
     }
     if(cursor!=null){
       const x=X+cursor*(endX-X),h1=h*(o.showReadout ? .29:.335)
       line(x,cy-h1,x,cy+h1,o.ink,1.7)
       circle(ctx,x,cy-h1,3.8,o.ink)
     }
     for(let i=0;i<2;i++){
       const X=w*(.5+(i-.5)*.417),Y=h*.848,W=w*.39,H=clamp(h*.136,min(h*.24,44),57)
       const ink=i===target?paper:o.ink
       rect(X-W*.5,Y-H*.5,W,H,i===target?o.ink:rgba(o.ink,.096),H*.21)
       const n=size*.29,sw=width(labels[i],size,bold,face)
       const half=min(W*.33,sw*.5)
       circle(ctx,X-half-n*1.7,Y,n,i===target?c(i):ink)
       txt(labels[i],X+n*.88,Y,size,ink,bold,'center',W*.665)
       Object.assign(buttons[i].style,{left:X-W*.5+'px',top:Y-H*.5+'px',width:W+'px',height:H+'px'})
     }
    }
  }
}
