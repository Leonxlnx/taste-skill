// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "METEO",
      "unit": "08",
      "mode": 0,
      "reading": 8,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "TEMP",
      "unit": "C",
      "mode": 1,
      "reading": 21,
      "min": -10,
      "max": 40,
      "missing": false
    },
    {
      "name": "WIND",
      "unit": "KM/H",
      "mode": 2,
      "reading": 27,
      "min": 0,
      "max": 85,
      "missing": false
    },
    {
      "name": "HUMID",
      "unit": "%",
      "mode": 3,
      "reading": 82,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "RAIN",
      "unit": "MM",
      "mode": 4,
      "reading": 7,
      "min": 0,
      "max": 20,
      "missing": false
    },
    {
      "name": "DAWN",
      "unit": "AM",
      "mode": 5,
      "reading": 5.45,
      "min": 0,
      "max": 24,
      "missing": false
    },
    {
      "name": "RADAR",
      "unit": "KM",
      "mode": 6,
      "reading": 25,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "LIGHT",
      "unit": "UV",
      "mode": 7,
      "reading": 7,
      "min": 0,
      "max": 11,
      "missing": false
    },
    {
      "name": "BARO",
      "unit": "HPA",
      "mode": 8,
      "reading": 1016,
      "min": 940,
      "max": 1060,
      "missing": false
    },
    {
      "name": "ALERT",
      "unit": "",
      "mode": 9,
      "reading": 4,
      "min": 0,
      "max": 5,
      "missing": false
    },
    {
      "name": "TIDE",
      "unit": "CM",
      "mode": 10,
      "reading": 57,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "GUST",
      "unit": "M/S",
      "mode": 11,
      "reading": 18,
      "min": 0,
      "max": 45,
      "missing": false
    },
    {
      "name": "MOON",
      "unit": "%",
      "mode": 12,
      "reading": 64,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "SUNSET",
      "unit": "PM",
      "mode": 5,
      "reading": 18.05,
      "min": 0,
      "max": 24,
      "missing": false
    },
    {
      "name": "DEW",
      "unit": "C",
      "mode": 13,
      "reading": 17,
      "min": -20,
      "max": 40,
      "missing": false
    },
    {
      "name": "CLOUD",
      "unit": "%",
      "mode": 14,
      "reading": 52,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "FIELD",
      "unit": "V/M",
      "mode": 15,
      "reading": 43,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "AQI",
      "unit": "PPM",
      "mode": 16,
      "reading": 41,
      "min": 0,
      "max": 150,
      "missing": false
    },
    {
      "name": "STORM",
      "unit": "KM",
      "mode": 17,
      "reading": 12,
      "min": 0,
      "max": 60,
      "missing": false
    },
    {
      "name": "PEAK",
      "unit": "M",
      "mode": 18,
      "reading": 862,
      "min": 0,
      "max": 1550,
      "missing": false
    },
    {
      "name": "FLOW",
      "unit": "L/S",
      "mode": 19,
      "reading": 19,
      "min": 0,
      "max": 25,
      "missing": false
    },
    {
      "name": "SEA",
      "unit": "C",
      "mode": 10,
      "reading": 21,
      "min": 0,
      "max": 35,
      "missing": false
    },
    {
      "name": "RANGE",
      "unit": "KM",
      "mode": 20,
      "reading": 8,
      "min": 0,
      "max": 20,
      "missing": false
    },
    {
      "name": "SOLAR",
      "unit": "W",
      "mode": 21,
      "reading": 467,
      "min": 0,
      "max": 800,
      "missing": false
    },
    {
      "name": "DUST",
      "unit": "PPM",
      "mode": 22,
      "reading": 28,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "FLASH",
      "unit": "HZ",
      "mode": 23,
      "reading": 72,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "MAG",
      "unit": "N",
      "mode": 24,
      "reading": 328,
      "min": 0,
      "max": 360,
      "missing": false
    },
    {
      "name": "DEPTH",
      "unit": "M",
      "mode": 25,
      "reading": 44,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "DRIFT",
      "unit": "M/S",
      "mode": 26,
      "reading": 18,
      "min": 0,
      "max": 40,
      "missing": false
    },
    {
      "name": "SNOW",
      "unit": "CM",
      "mode": 27,
      "reading": 55,
      "min": 0,
      "max": 90,
      "missing": false
    },
    {
      "name": "LEVEL",
      "unit": "DB",
      "mode": 28,
      "reading": 42,
      "min": 0,
      "max": 105,
      "missing": false
    },
    {
      "name": "PULSE",
      "unit": "HZ",
      "mode": 29,
      "reading": 28,
      "min": 0,
      "max": 54,
      "missing": false
    },
    {
      "name": "LIGHT",
      "unit": "LX",
      "mode": 30,
      "reading": 46,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "HEAT",
      "unit": "C",
      "mode": 13,
      "reading": 32,
      "min": 0,
      "max": 50,
      "missing": false
    },
    {
      "name": "LINK",
      "unit": "DB",
      "mode": 31,
      "reading": 75,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "CHARGE",
      "unit": "%",
      "mode": 32,
      "reading": 67,
      "min": 0,
      "max": 100,
      "missing": false
    },
    {
      "name": "HOURS",
      "unit": "H",
      "mode": 33,
      "reading": 12,
      "min": 0,
      "max": 24,
      "missing": false
    },
    {
      "name": "SENSOR",
      "unit": "CH",
      "mode": 34,
      "reading": 7,
      "min": 0,
      "max": 8,
      "missing": false
    },
    {
      "name": "DATA",
      "unit": "MB",
      "mode": 35,
      "reading": 26,
      "min": 0,
      "max": 32,
      "missing": false
    },
    {
      "name": "CLOCK",
      "unit": "UTC",
      "mode": 36,
      "reading": 10.25,
      "min": 0,
      "max": 24,
      "missing": false
    }
  ],
  "paper": "#e4e6e5",
  "colors": [
    "#17181b",
    "#fafbf9"
  ],
  "columns": 10,
  "spacing": 0.145,
  "radius": 0.061,
  "selected": 0,
  "speed": 0.28,
  "seed": 572,
  "history": [
    {
      "value": 0.36
    },
    {
      "value": 0.5
    },
    {
      "value": 0.12
    },
    {
      "value": 0.19
    },
    {
      "value": 0.81
    },
    {
      "value": 0.94
    },
    {
      "value": 0.24
    },
    {
      "value": 0.31
    },
    {
      "value": 0.52
    },
    {
      "value": 0.62
    },
    {
      "value": 0.77
    },
    {
      "value": 0.71
    },
    {
      "value": 0.93
    },
    {
      "value": 0.84
    },
    {
      "value": 0.56
    },
    {
      "value": 0.52
    },
    {
      "value": 0.44
    },
    {
      "value": 0.28
    },
    {
      "value": 0.36
    },
    {
      "value": 0.19
    },
    {
      "value": 0.22
    },
    {
      "value": 0.33
    },
    {
      "value": 0.15
    },
    {
      "value": 0.41
    },
    {
      "value": 0.62
    },
    {
      "value": 0.76
    },
    {
      "value": 0.58
    },
    {
      "value": 0.5
    },
    {
      "value": 0.23
    },
    {
      "value": 0.47
    },
    {
      "value": 0.72
    },
    {
      "value": 0.84
    }
  ]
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
  const limits={"speed":[0,1.3,0.01],"seed":[0,4294967295,1],"columns":[3,14,1],"spacing":[0.045,0.24,0.005],"radius":[0,0.13,0.001],"selected":[0,39,1]}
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
  const host=element('div',root,'view-a-family-of-miniature-instrument-readouts')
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
    const items=values('items',40)
    const series=values('history',256).map(p=>clamp(num(p.value,.5)))
    const set=element('canvas');set.width=240;set.height=200
    const g=set.getContext('2d')
    const font={
     A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57555',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',
     0:'75557',1:'26227',2:'71247',3:'71217',4:'55711',5:'74617',6:'34757',7:'71122',8:'75757',9:'75716',
     '-':'00700','.':'00002','/':'11244','×':'05250','%':'51245','+':'02720',':':'02020',' ':'00000','?':'71202'
    }
    const bigDigits={
     0:'0e111111111111110e',1:'040c1404040404041f',2:'0e110101020408101f',
     3:'1e0101010e0101011e',4:'02060a12121f020202',5:'1f1010101e0101011e',
     6:'0e1010101e1111110e',7:'1f0101020204040808',8:'0e1111110e1111110e',9:'0e1111110f0101010e','-':'000000001f00000000'
    }
    let cells=[],enlarged=false
    const find=(x,y)=>cells.findIndex(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)
    const get=cursor(items.length,o.selected,(x,y)=>enlarged?-1:find(x,y),i=>{
     const p=items[i]
     return p.name+' '+(p.missing?'unavailable':p.reading+' '+p.unit)
    },{name:'Inspect a miniature environmental monitor'})
    function expand(value){enlarged=value;request()}
    on(host,'pointerdown',e=>{if(e.button===0&&(enlarged||find(...point(e))>=0))expand(!enlarged)})
    on(host,'keydown',e=>{
     if(e.key==='Escape')expand(false)
     if(e.key==='Enter'||e.key===' '){e.preventDefault();expand(!enlarged)}
    })
    function faceAt(item,index,tick,reverse){
     g.save();g.translate(index%8*30,floor(index/8)*40)
     g.beginPath();g.rect(0,0,30,40);g.clip()
     const fg=c(reverse?1:0),bg=c(reverse?0:1)
     const box=(x,y,w=1,h=1,color=fg)=>{g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))}
     const dot=(x,y,clr=fg)=>box(x,y,1,1,clr)
     const rim=(x,y,w,h,clr=fg)=>{
       box(x,y,w,1,clr);box(x,y+h-1,w,1,clr);box(x,y,1,h,clr);box(x+w-1,y,1,h,clr)
     }
     const join=(x,y,a,b,color=fg)=>{
       const n=max(1,ceil(max(abs(x-a),abs(y-b))))
       for(let j=0;j<=n;j++)dot(lerp(x,a,j/n),lerp(y,b,j/n),color)
     }
     const ring=(x,y,r,a=0,b=tau,clr=fg)=>{
        const n=max(2,round(r*(b-a)*2))
        for(let i=0;i<=n;i++)dot(x+r*cos(lerp(a,b,i/n)),y+r*sin(lerp(a,b,i/n)),clr)
     }
     const bits=(s,x,y,clr=fg,scale=1)=>{
       const value=String(s).toUpperCase().slice(0,6)
       const left=round(x-(value.length*4-1)*scale/2)
       for(let i=0;i<value.length;i++){
        const glyph=font[value[i]]||font['?']
        for(let j=0;j<5;j++)for(let k=0;k<3;k++)if(Number(glyph[j])&(4>>k))box(left+(i*4+k)*scale,y+j*scale,scale,scale,clr)
       }
     }
     const digits=(s,x=14,y=15,scale=1,clr=fg)=>{
       const v=String(s)
       if(v.length>4)return bits(v,x,y+2,clr)
       const x0=round(x-(v.length*6-1)*scale/2)
       for(let i=0;i<v.length;i++){
        const glyph=bigDigits[v[i]]||bigDigits['-']
        for(let j=0;j<9;j++){
          const row=parseInt(glyph.slice(2*j,2*j+2),16)
          for(let k=0;k<5;k++)if(row&(16>>k))box(x0+(i*6+k)*scale,y+j*scale,scale,scale,clr)
        }
       }
     }
     const mode=clamp(round(num(item.mode)),0,36)
     const value=num(item.reading),minV=num(item.min),maxV=num(item.max,100)
     const level=clamp((value-minV)/max(.001,maxV-minV))
     const lo=String(round(value)),unit=String(item.unit||'')
     const title=(inverse=true)=>{
       if(inverse)box(2,2,26,9)
       bits(item.name,14.5,inverse?4:3,inverse?bg:fg)
     }
     const sample=(n,move=0)=>series[mod(index*7+n+move,series.length)]
     const checksum=random(o.seed+53*index)
     const pair=(x,y,n=4)=>{for(let i=0;i<n;i++)box(x+i*3,y-(i*2),2,2+i*2)}
     const scale=(x,y,w,h)=>{
       for(let i=0;i<w;i+=3)for(let j=0;j<h;j+=3)dot(x+i,y+j)
     }
     const stripe=(x,y,w,h,color=fg)=>{
       for(let j=0;j<h;j++)for(let i=j%2;i<w;i+=2)dot(x+i,y+j,color)
     }
     const foot=(s=lo+' '+unit)=>bits(s,14.5,32)
     const trace=(fn,y=14,height=14,fill=false)=>{
       let py
       for(let i=0;i<26;i++){
         const v=y+height-round(clamp(fn(i))*height)
         if(fill)stripe(2+i,v,1,1+y+height-v)
         if(i!==0)join(1+i,py,2+i,v)
         py=v
       }
     }
     const sun=(x,y,r=4)=>{
       ring(x,y,r)
       for(let i=0;i<8;i++){
         const a=i*PI/4
         join(x+(r+2)*cos(a),y+(r+2)*sin(a),x+(r+4)*cos(a),y+(r+4)*sin(a))
       }
     }
     const heading=(a,large=true)=>{
        const cy=large?18:21,r=large?11:8
        ring(14,cy,r)
        for(let j=0;j<16;j++){
         const s=tau*j/16
         dot(14+(r-2)*cos(s),cy+(r-2)*sin(s))
        }
        const p=(a,r)=>[14+cos(a)*r,cy+sin(a)*r]
        join(...p(a,r-2),...p(a+PI,r-4))
        for(const sign of [-1,1])join(...p(a,r-2),...p(a+sign*.78,3))
     }
     const clock=()=>{
        const hh=mod(floor(value),24),mm=clamp(round(fract(value)*100),0,59)
        digits(String(hh).padStart(2,'0'),7.5,14)
        digits(String(mm).padStart(2,'0'),21.5,14)
        dot(14,17);dot(14,20)
     }
     box(0,0,30,40,bg)
     if(item.missing){title();digits('--');foot('N/A');g.restore();return}
     switch(mode){
      case 0:
        bits(item.name,14.5,5)
        digits(unit,14.5,14,2)
        for(let i=0;i<8;i++)box(3+i*3,35,2,1)
        break
      case 1:
        rim(3,3,7,4);box(10,4,1,2);box(4,4,4,2)
        bits('C',17,3)
        digits(lo,10,16)
        for(let i=0;i<2;i++)for(let j=0;j<16;j++)box(21+4*i,36-2*j,2,j<level*(14+i*4)?2:1)
        bits(item.name,10,31)
        break
      case 2:
        heading((level*.73+.47)*tau,false)
        bits(item.name,14.5,3);foot()
        break
      case 3:
        title();digits(lo,11,15);bits('%',21,17)
        for(let j=0;j<10;j++)box(5+j*2,28,1,j<level*10?7:2)
        box(4,36,21)
        break
      case 4:
        title(false)
        for(let i=0;i<6;i++){
          const H=2+round(sample(i,0)*15)
          for(let j=0;j<H;j+=2)box(4+4*i,28-j,2,1)
        }
        foot()
        break
      case 5:
        title(false);box(3,20,24)
        ring(14,19,6,PI,tau);box(5,22,19);box(8,24,13)
        for(let i=0;i<7;i++)dot(14+cos(i*PI/6)*9,19-sin(i*PI/6)*9)
        bits(String(value.toFixed(2)).replace('.',':'),14,31)
        break
      case 6:
        ring(14,16,12);ring(14,16,7);ring(14,16,3)
        box(14,3,1,27);box(1,16,27)
        for(let j=0;j<16;j++){const a=tick*.08-.9+j*.056;for(let r=1;r<12;r++)if(j>13||(j+r)%3===0)dot(14+cos(a)*r,16+sin(a)*r)}
        box(18,9,2,2);box(9,21,2,2);foot(item.name)
        break
      case 7:
        title();sun(14,20);foot()
        break
      case 8:
        title(false);digits(lo,14,12)
        box(2,24,26)
        trace(i=>.5+.25*sin(i*.36)+.18*sample(i),27,10)
        break
      case 9:
        for(let j=0;j<4;j++)box(2,4+j*9,2,4)
        for(let j=0;j<4;j++){
          const k=3+j*9
          const on=j<level*4-.25
          if(on)box(6,k,22,7)
          bits(['WIND','RAIN','HEAT','SMOG'][j],16,k+1,on?bg:fg)
        }
        break
      case 10:
        title()
        for(let j=0;j<4;j++)trace(i=>.5+.45*sin(i*.54+tick*.24+j*.45),12+j*4,4)
        foot()
        break
      case 11:
        title(false)
        for(let j=0;j<3;j++){
          const x=5+round(sample(j)*10),y=12+j*7
          box(x-3,y,13)
          join(x+6,y-3,x+10,y);join(x+6,y+3,x+10,y)
        }
        foot()
        break
      case 12:
        for(let j=-10;j<=10;j++){
          const dx=round(sqrt(100-j*j))
          for(let u=-dx;u<=dx;u++)if(u<=-dx+2*dx*level||mod(u+j,3)===0)dot(14+u,14+j)
        }
        ring(14,14,10);bits(item.name,14,27);bits(lo+'%',14,34)
        break
      case 13:
        title(false)
        rim(5,11,5,21)
        const ht=max(1,round(16*level))
        box(7,29-ht,1,ht);ring(7,32,3);box(6,31,3,3)
        for(let i=0;i<5;i++)box(10,12+4*i,2,1)
        digits(lo,20,14);bits(unit,20,27)
        break
      case 14:
        title();ring(9,23,4,PI*.41,PI*1.6);ring(14,19,6,PI*1.02,PI*1.96);ring(21,23,4,PI*1.39,PI*2.5)
        box(8,27,14);stripe(8,22,14,5);foot()
        break
      case 15:
        title()
        scale(2,13,26,17)
        trace(i=>.46+.33*sin(i*.42)+sample(i)*.19,14,15);foot()
        break
      case 16:
        title(false)
        ring(14,23,11,PI,tau)
        for(let j=0;j<13;j++){
         const a=PI+j*PI/12
         dot(14+9*cos(a),23+9*sin(a))
        }
        join(14,23,14-cos(level*PI)*9,23-sin(level*PI)*9)
        box(13,22,3,2);digits(lo,14,27)
        break
      case 17:
        for(let i=0;i<11;i++){box(13-floor(i*.47),4+i,6+i*.24);box(14-floor(i*.48),15+i,8-i*.66)}
        bits(item.name,14,26);bits(lo+' '+unit,14,33)
        break
      case 18:
        title();trace(i=>max(.84-abs(i-9)*.082,.55-abs(i-19)*.088)+sample(i)*.14,12,16,true)
        box(2,29,26);foot()
        break
      case 19:
        title(false)
        for(let j=0;j<14;j++){
          const a=j*PI/7,L=3+round(sample(j)*6)
          join(14+4*cos(a),19+4*sin(a),14+L*cos(a),19+L*sin(a))
        }
        ring(14,19,3);foot()
        break
      case 20:
        title()
        for(let j=0;j<4;j++)ring(14,28,4+j*4,-PI*.86,-PI*.14)
        box(13,27,3,3);foot()
        break
      case 21:
        title(false)
        trace(i=>.9*sin(PI*i/25),12,16,true)
        box(2+round(24*level),11,1,19);foot()
        break
      case 22:
        title()
        for(let i=0;i<round(120*level);i++)dot(3+checksum()*23,13+checksum()*16)
        foot()
        break
      case 23:
        title();let p=0
        for(let i=0;i<26;i++){
           const y=mod(i+tick,6)<3?14:28
           dot(i+2,y)
           if(i&&p!==y)box(i+2,14,1,15)
           p=y
        }
        foot()
        break
      case 24:
        heading(level*tau-PI/2);bits('N',14,1);foot()
        break
      case 25:
        title(false);box(14,10,1,28)
        for(let j=0;j<7;j++)box(j%2?11:9,10+j*4,j%2?4:6)
        box(15,9+level*21,13,7);bits(lo,21,10+level*21,bg)
        break
      case 26:
        title()
        for(let j=0;j<6;j++){
          const y=14+j*3
          box(3,y,24,1);box(4+round(sample(j)*21),y-1,2,3)
        }
        foot()
        break
      case 27:
        title(false)
        for(let i=0;i<6;i++){
          const a=i*PI/3-PI/2
          join(14,20,14+9*cos(a),20+9*sin(a))
          for(const q of [-1,1])join(14+5*cos(a),20+5*sin(a),14+8*cos(a+.36*q),20+8*sin(a+.36*q))
        }
        foot()
        break
      case 28:
        title()
        for(let j=0;j<6;j++){
          for(let k=0;k<8;k++)box(4+j*4,28-k*2,2,k<sample(j)*8?2:1)
          if(j===round(level*5))box(3+j*4,32,4,6)
          bits(String(j+1),4.5+j*4,33,j===round(level*5)?bg:fg)
        }
        break
      case 29:
        title()
        for(let i=0;i<26;i++){
          const u=round(8*abs(sin((i+tick)*.96))*sin(i*.125))
          box(i+2,21-u,1,1+u*2)
        }
        foot()
        break
      case 30:
        title(false);digits(lo,14,11,2);foot(unit);break
      case 31:
        for(let i=0;i<4;i++)pair(3+i*6,7+4*i,2)
        box(3,22,24);bits(item.name,14,24);foot();break
      case 32:
        title(false)
        rim(4,13,21,11);box(25,16,2,5)
        for(let j=0;j<5;j++)if(j<level*5)box(6+3.5*j,15,2,7)
        foot()
        break
      case 33:
        title()
        for(let i=0;i<24;i++){
          const u=i%6,v=floor(i/6)
          if(i<value)box(3+4*u,13+4*v,3,3)
          else rim(3+4*u,13+4*v,3,3)
        }
        foot()
        break
      case 34:
        title(false)
        for(let i=0;i<8;i++){const x=3+(i%4)*6,y=12+10*floor(i/4);rim(x,y,5,8);if(i+1<=value)box(x+1,y+1,3,6)}
        foot();break
      case 35:
        title()
        stripe(2,13,26,14);box(2,13,26*level,14)
        foot();break
      case 36:
        title();clock();foot(unit);break
     }
     g.restore()
    }
    let old=''
    return(w,h,t,dt,ratio)=>{
     const active=get(),tick=floor(t*12)
     const key=tick+'_'+active
     if(old!==key){
      for(let i=0;i<items.length;i++){
        const m=num(items[i].mode)
        if(!old||i===active||i===Number(old.split('_')[1])||[6,10,23,29].includes(m))faceAt(items[i],i,tick,i===active)
      }
      old=key
     }
     rect(0,0,w,h,paper)
     const count=items.length
     let best=0,n=1,rows=1
     for(let k=1;k<=min(o.columns,count);k++){
      const r=ceil(count/k),q=min(w/(k+(k+1)*o.spacing),h/(r*4/3+(r+1)*o.spacing))
      if(q>best){best=q;n=k;rows=r}
     }
     const gap=best*o.spacing
     const drawTile=(i,x,y,b,d)=>{
        ctx.save();ctx.imageSmoothingEnabled=false
        ctx.beginPath();ctx.roundRect(x,y,b,d,b*o.radius);ctx.clip()
        const u=min(b/30,d/40)*ratio
        const scale=u<.99?u/ratio:max(1,floor(u+.015))/ratio
        const offsetX=round((x+(b-30*scale)/2)*ratio)/ratio
        const offsetY=round((y+(d-40*scale)/2)*ratio)/ratio
        rect(x,y,b,d,c(i===active?0:1))
        ctx.drawImage(set,i%8*30,floor(i/8)*40,30,40,offsetX,offsetY,30*scale,40*scale)
        ctx.restore()
     }
     cells=[]
     for(let i=0;i<count;i++){
       const k=i%n,j=floor(i/n),numInRow=min(n,count-j*n)
       const r=(v)=>round(v*ratio)/ratio
       const x=r(w/2+(k-(numInRow-1)/2)*(best+gap)-best*.5),y=r(h/2+(j-(rows-1)/2)*(best*4/3+gap)-best*2/3)
       const b=max(1,r(best)),d=max(1,r(best*4/3))
       cells.push({x,y,w:b,h:d})
       drawTile(i,x,y,b,d)
     }
     if(enlarged){
        rect(0,0,w,h,rgba(c(0),.48))
        const s=max(.04,min(w*.86/30,h*.89/40))
        const k=s>=1?floor(s):s
        drawTile(active,round(w/2-15*k),round(h/2-20*k),30*k,40*k)
     }
    }
  }
}
