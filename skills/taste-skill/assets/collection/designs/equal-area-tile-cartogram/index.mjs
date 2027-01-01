// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f9f8f2",
  "ink": "#152922",
  "colors": [
    "#d8eeee",
    "#73c3b0",
    "#2f967e",
    "#185848",
    "#102e29"
  ],
  "noData": "#e6e5df",
  "regions": [
    {
      "code": "AK",
      "name": "Alaska",
      "x": 0,
      "y": 0,
      "value": ""
    },
    {
      "code": "ME",
      "name": "Maine",
      "x": 11,
      "y": 0,
      "value": "38"
    },
    {
      "code": "WI",
      "name": "Wisconsin",
      "x": 6,
      "y": 1,
      "value": "22"
    },
    {
      "code": "VT",
      "name": "Vermont",
      "x": 9,
      "y": 1,
      "value": "22"
    },
    {
      "code": "NH",
      "name": "New Hampshire",
      "x": 10,
      "y": 1,
      "value": "49"
    },
    {
      "code": "WA",
      "name": "Washington",
      "x": 0,
      "y": 2,
      "value": "41"
    },
    {
      "code": "ID",
      "name": "Idaho",
      "x": 1,
      "y": 2,
      "value": "33"
    },
    {
      "code": "MT",
      "name": "Montana",
      "x": 2,
      "y": 2,
      "value": "47"
    },
    {
      "code": "ND",
      "name": "North Dakota",
      "x": 3,
      "y": 2,
      "value": "0"
    },
    {
      "code": "MN",
      "name": "Minnesota",
      "x": 4,
      "y": 2,
      "value": "49"
    },
    {
      "code": "IL",
      "name": "Illinois",
      "x": 5,
      "y": 2,
      "value": "31"
    },
    {
      "code": "MI",
      "name": "Michigan",
      "x": 6,
      "y": 2,
      "value": "44"
    },
    {
      "code": "NY",
      "name": "New York",
      "x": 8,
      "y": 2,
      "value": "48"
    },
    {
      "code": "MA",
      "name": "Massachusetts",
      "x": 9,
      "y": 2,
      "value": "93"
    },
    {
      "code": "RI",
      "name": "Rhode Island",
      "x": 10,
      "y": 2,
      "value": "62"
    },
    {
      "code": "OR",
      "name": "Oregon",
      "x": 0,
      "y": 3,
      "value": "22"
    },
    {
      "code": "NV",
      "name": "Nevada",
      "x": 1,
      "y": 3,
      "value": "77"
    },
    {
      "code": "WY",
      "name": "Wyoming",
      "x": 2,
      "y": 3,
      "value": "67"
    },
    {
      "code": "SD",
      "name": "South Dakota",
      "x": 3,
      "y": 3,
      "value": ""
    },
    {
      "code": "IA",
      "name": "Iowa",
      "x": 4,
      "y": 3,
      "value": "94"
    },
    {
      "code": "IN",
      "name": "Indiana",
      "x": 5,
      "y": 3,
      "value": "37"
    },
    {
      "code": "OH",
      "name": "Ohio",
      "x": 6,
      "y": 3,
      "value": "64"
    },
    {
      "code": "PA",
      "name": "Pennsylvania",
      "x": 7,
      "y": 3,
      "value": "35"
    },
    {
      "code": "NJ",
      "name": "New Jersey",
      "x": 8,
      "y": 3,
      "value": "12"
    },
    {
      "code": "CT",
      "name": "Connecticut",
      "x": 9,
      "y": 3,
      "value": "49"
    },
    {
      "code": "CA",
      "name": "California",
      "x": 0,
      "y": 4,
      "value": "37"
    },
    {
      "code": "UT",
      "name": "Utah",
      "x": 1,
      "y": 4,
      "value": "64"
    },
    {
      "code": "CO",
      "name": "Colorado",
      "x": 2,
      "y": 4,
      "value": "7"
    },
    {
      "code": "NE",
      "name": "Nebraska",
      "x": 3,
      "y": 4,
      "value": "36"
    },
    {
      "code": "MO",
      "name": "Missouri",
      "x": 4,
      "y": 4,
      "value": "32"
    },
    {
      "code": "KY",
      "name": "Kentucky",
      "x": 5,
      "y": 4,
      "value": "19"
    },
    {
      "code": "WV",
      "name": "West Virginia",
      "x": 6,
      "y": 4,
      "value": "74"
    },
    {
      "code": "VA",
      "name": "Virginia",
      "x": 7,
      "y": 4,
      "value": "42"
    },
    {
      "code": "MD",
      "name": "Maryland",
      "x": 8,
      "y": 4,
      "value": "81"
    },
    {
      "code": "DE",
      "name": "Delaware",
      "x": 9,
      "y": 4,
      "value": "81"
    },
    {
      "code": "AZ",
      "name": "Arizona",
      "x": 1,
      "y": 5,
      "value": "67"
    },
    {
      "code": "NM",
      "name": "New Mexico",
      "x": 2,
      "y": 5,
      "value": "48"
    },
    {
      "code": "KS",
      "name": "Kansas",
      "x": 3,
      "y": 5,
      "value": "99"
    },
    {
      "code": "AR",
      "name": "Arkansas",
      "x": 4,
      "y": 5,
      "value": "54"
    },
    {
      "code": "TN",
      "name": "Tennessee",
      "x": 5,
      "y": 5,
      "value": "68"
    },
    {
      "code": "NC",
      "name": "North Carolina",
      "x": 6,
      "y": 5,
      "value": "61"
    },
    {
      "code": "SC",
      "name": "South Carolina",
      "x": 7,
      "y": 5,
      "value": "15"
    },
    {
      "code": "DC",
      "name": "District of Columbia",
      "x": 8,
      "y": 5,
      "value": "52"
    },
    {
      "code": "OK",
      "name": "Oklahoma",
      "x": 3,
      "y": 6,
      "value": "40"
    },
    {
      "code": "LA",
      "name": "Louisiana",
      "x": 4,
      "y": 6,
      "value": "3"
    },
    {
      "code": "MS",
      "name": "Mississippi",
      "x": 5,
      "y": 6,
      "value": "58"
    },
    {
      "code": "AL",
      "name": "Alabama",
      "x": 6,
      "y": 6,
      "value": "35"
    },
    {
      "code": "GA",
      "name": "Georgia",
      "x": 7,
      "y": 6,
      "value": "58"
    },
    {
      "code": "HI",
      "name": "Hawaii",
      "x": 0,
      "y": 7,
      "value": "61"
    },
    {
      "code": "TX",
      "name": "Texas",
      "x": 3,
      "y": 7,
      "value": "66"
    },
    {
      "code": "FL",
      "name": "Florida",
      "x": 7,
      "y": 7,
      "value": "58"
    }
  ],
  "unit": " sites",
  "missing": "No count",
  "low": 0,
  "high": 100,
  "gutter": 0.069,
  "radius": 0.073,
  "focus": 25,
  "legend": true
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
  const limits={"low":[-100,100,1],"high":[1,300,1],"gutter":[0,0.316,0.001],"radius":[0,0.5,0.005],"focus":[1,120,1]}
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
  const host=element('div',root,'view-equal-area-tile-cartogram')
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
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    const tiles=values('regions',155).map(d=>({...d,x:round(num(d.x)),y:round(num(d.y)),missing:!String(d.value??'').trim()||!Number.isFinite(+d.value)}))
    const used=new Set()
    for(let d of tiles){
     while(used.has(d.x+'_'+d.y))d.x++
     used.add(d.x+'_'+d.y)
    }
    const bounds=k=>[min(...tiles.map(t=>t[k])),max(...tiles.map(t=>t[k]))]
    const [x0,x1]=bounds('x'),[y0,y1]=bounds('y')
    const nx=x1-x0+1,ny=y1-y0+1,lo=min(o.low,o.high),hi=max(o.low,o.high)
    const ramp=q=>{const n=clamp(q)*4;return mix(c(floor(n)),c(min(4,ceil(n))),fract(n))}
    const name=i=>tiles[i].name+'    '+(tiles[i].missing?o.missing:tiles[i].value+o.unit)
    let hits=[]
    const selected=cursor(tiles.length,o.focus-1,(x,y)=>hits.findIndex(p=>abs(p.x-x)<p.r&&abs(p.y-y)<p.r),name,{name:'Region'})
    return (w,h)=>{
     const active=selected(),height=o.legend?.782:.84
     const pitch=min(w*.916/nx,h*height/ny),W=nx*pitch,H=ny*pitch,R=pitch*(1-o.gutter)*.5
     const tx=(w-W)*.5,ty=h*(o.legend?.513:.549)-H*.5
     const fs=min(w*.039,h*.043)
     rect(0,0,w,h,paper);hits=[]
     txt(name(active),w*.5,h*.071,fs,o.ink,554,'center',w*.87)
     for(let i=0;i<tiles.length;i++){
       const d=tiles[i],x=tx+(d.x-x0+.5)*pitch,y=ty+(d.y-y0+.5)*pitch
       const value=(num(d.value)-lo)/max(.0001,hi-lo)
       const tone=d.missing?o.noData:ramp(value),v=rgb(tone)
       const fg=.2126*v[0]+.7152*v[1]+.0722*v[2]<144?'#ffffff':'#102423'
       rect(x-R,y-R,2*R,2*R,tone,2*R*o.radius)
       if(d.missing)line(x-R*.813,y+R*.813,x+R*.813,y-R*.813,rgba(fg,.205),.927)
       txt(d.code,x,y,w<360?min(R*.934,10.5):R*.698,fg,active===i?729:536,'center',1.578*R)
       if(active===i){
          rect(x-R,y-R,2*R,2*R,'',2*R*o.radius,o.ink,max(1.359,pitch*.052))
          line(x-R*.29,y+R*.567,x+R*.29,y+R*.567,fg,max(1,R*.066))
       }
       hits.push({x,y,r:pitch*.5})
     }
     if(o.legend){
        const L=min(w*.299,h*.474)
        const g=ctx.createLinearGradient(w*.5-L*.5,0,w*.5+L*.5,0)
        stops(g,range(5,c))
        rect(w*.5-L*.5,h*.943,L,h*.015,g,h*.004)
        cap(lo,(w-L)*.5-fs*.51,h*.949,fs*.678,o.ink,'right',w*.14)
        cap(hi,(w+L)*.5+fs*.51,h*.949,fs*.678,o.ink,'left',w*.14)
     }
    }
  }
}
