// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "value": "2027",
  "mode": "Number",
  "label": "",
  "target": "2028-01-01T00:00:00Z",
  "zone": "local",
  "showSeconds": true,
  "days": "Days",
  "hours": "Hours",
  "minutes": "Minutes",
  "seconds": "Seconds",
  "font": "\"Archivo\", Arial, sans-serif",
  "layout": "Auto",
  "units": true,
  "labelSize": 1,
  "colors": [
    "#173cba",
    "#ef3c21",
    "#ff9708",
    "#103c2d"
  ],
  "paletteOffset": 0,
  "ink": "#1a2636",
  "paper": "#f6f1dc",
  "transparent": false,
  "stroke": 1.04,
  "spacing": 0.51,
  "seam": 0.01,
  "bands": 2,
  "margin": 0.065,
  "grain": 0.108,
  "seed": 12,
  "duration": 0.51,
  "entrance": true,
  "zoneError": "Choose a time zone such as Europe/Berlin",
  "dateError": "Include the date, time and time zone",
  "valueError": "Enter up to 24 digits and signs"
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

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[1,2000,1],"grain":[0,0.35,0.01],"stroke":[0.58,1.12,0.01],"margin":[0,0.3,0.005],"spacing":[0.09,1,0.01],"seam":[0,0.14,0.001],"bands":[1,3,1],"duration":[0,0.82,0.01],"labelSize":[0.6,2,0.01],"paletteOffset":[0,11,1]}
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
  const host=element('div',root,'view-jointed-numerals')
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
    // Coordinates are multiples of half a turn radius. Consecutive pieces
    // with shared endpoints share a tangent except for a deliberate junction.
    const colors=(Array.isArray(o.colors)?o.colors:[]).filter(c=>typeof c==='string'&&c).slice(0,12)
    if(!colors.length)colors.push(...defaults.colors)
    const ink=i=>colors[mod(i+o.paletteOffset,colors.length)]
    const half=o.stroke/2
    const strip=(x,y,u,v,s=0)=>({x,y,u,v,s,type:3})
    const l=(x,y,u,v,s=0)=>({x,y,u,v,s,type:0})
    const a=(x,y,j,k,s=0,r=1)=>({x,y,j,k,s,r,type:1})
    const dot=(x,y,s=0)=>({x,y,s,type:2})
    const base=(parts,width=3.12)=>({parts,width})
    const top=[a(0,1,2,3,0),a(0,1,3,4,0)]
    const bottom=[a(0,3,0,1,1),a(0,3,1,2,1)]
    const ring=y=>[a(0,y,2,3,0),a(0,y,3,4,3),a(0,y,0,1,3),a(0,y,1,2,2)]
    const glyphs={
     '0':base([...top,l(1,1,1,3,1),...bottom,l(-1,3,-1,1,1)]),
     '1':base([a(.22,1,2,3,2),l(.22,-half,.22,2,1),l(.22,2,.22,4-half,1),l(-.91,4,1.27,4,2)]),
     '2':base([...top,a(0,1,0,1,2),a(0,3,2,3,3),l(-1,3,-1,4-half,3),l(-1-half,4,1+half,4,1)]),
     '3':base([a(0,1,2,3,0),a(0,1,3,4,1),a(0,1,0,1,1),l(-.43,2,0,2,1),a(0,3,3,4,3),...bottom]),
     '4':base([l(-1,-half,-1,1.48,2),a(-.04,1.48,1,2,3,.96),l(-.04,2.44,1.6,2.44,3),l(.65,-half,.65,2.44,0),l(.65,2.44,.65,4+half,1)]),
     '5':base([l(-1-half,0,1.48,0,0),l(-1,half,-1,1.91-half,1),l(-1-half,1.91,0,1.91,1),a(0,2.955,3,4,2,1.045),a(0,2.955,0,1,3,1.045),a(0,2.955,1,2,3,1.045)]),
     '6':base([l(.04,0,1.05,0,0),a(.04,1.04,2,3,2,1.04),l(-1,1.04,-1,3,2),...ring(3)]),
     '7':base([l(-1.5,0,1+half,0,1),strip(1,half,.07,2+half,0),strip(.07,2+half,-.86,4+half,3)]),
     '8':base([...ring(1),...ring(3)]),
     '9':base([...ring(1),l(1,1,1,2.96,2),a(-.04,2.96,0,1,2,1.04),l(-1.05,4,-.04,4,1)]),
     '.':base([dot(0,3.98)],1.08),
     ',':base([dot(0,3.78),a(-.64,3.79,0,1,1,.64)],1.15),
     ':':base([dot(0,1),dot(0,3,2)],1.10),
     '/':base([l(-.9,4.16,0,2,1),l(0,2,.9,-.16,1)],2.58),
     '+':base([l(-1.46,2,1.46,2),l(0,.54,0,3.46,2)]),
     '-':base([l(-1.31,2,0,2,3),l(0,2,1.31,2)],2.62),
     '%':base([a(-.94,.47,0,2,0,.68),a(-.94,.47,2,4,1,.68),l(-1.51,4.16,0,2,2),l(0,2,1.51,-.16,2),a(.94,3.53,0,2,3,.68),a(.94,3.53,2,4,1,.68)],4.34),
     ' ':base([],1.1)
    }
    function tube(part,c,unit){
      const g=ctx,thick=o.stroke,overlap=o.seam/2
      if(part.type===2){
        g.beginPath();g.arc(part.x,part.y,thick*.52,0,tau);g.fillStyle=ink(c+part.s);g.fill();return
      }
      if(part.type===3){
        const cuts=part.s===0?1:o.bands
        for(let i=0;i<cuts;i++){
          const left=-thick*.5+i*thick/cuts,right=left+thick/cuts
          g.fillStyle=ink(c+i);g.beginPath()
          g.moveTo(part.x+left,part.y+overlap);g.lineTo(part.x+right,part.y+overlap)
          g.lineTo(part.u+right,part.v-overlap);g.lineTo(part.u+left,part.v-overlap)
          g.closePath();g.fill()
        }
        return
      }
      const rings=o.bands===1||colors.length===1?1:min(o.bands,1+(part.s===3?2:part.s===1?1:0))
      const radius=part.type===1?part.r:1,sw=min(thick,1.12*radius),cw=sw/rings
      for(let n=0;n<rings;n++){
        const adapt=n===0?0:min(cw*.12,.85/unit)
        const offset=-sw/2+cw*(n+.5)-adapt/2
        g.strokeStyle=ink(c+n)
        g.lineWidth=cw+adapt
        g.beginPath()
        if(part.type===1){
          const theta=min(.09,overlap/radius)
          g.arc(part.x,part.y,radius+offset,PI*.5*part.j+theta,PI*.5*part.k-theta)
        }else{
          const k=max(.001,hypot(part.u-part.x,part.v-part.y))
          const A=(part.u-part.x)/k,B=(part.v-part.y)/k
          g.moveTo(part.x+A*overlap-B*offset,part.y+B*overlap+A*offset)
          g.lineTo(part.u-A*overlap-B*offset,part.v-B*overlap+A*offset)
        }
        g.stroke()
      }
    }
    function digit(letter,key,x,y,u,phase=1,depart=false){
      const g=glyphs[letter]
      if(!g||phase<=0)return
      ctx.save();ctx.translate(x,y);ctx.scale(u,u)
      for(const [j,part] of g.parts.entries()){
        const k=phase===1?1:clamp(phase*1.35-(depart?1-j/g.parts.length:j/g.parts.length)*.35)
        if(k<=0)continue
        ctx.save()
        if(k<1){
          const pivotX=part.type===1?part.x+cos(part.j*PI/2)*part.r:part.x,pivotY=part.type===1?part.y+sin(part.j*PI/2)*part.r:part.y
          const t=1-(1-k)**3
          ctx.translate(pivotX,pivotY)
          ctx.rotate((depart?1:-1)*PI*.5*(1-t))
          ctx.scale(t,t);ctx.translate(-pivotX,-pivotY)
          ctx.globalAlpha=clamp(k*2.7)
        }
        tube(part,2*key+(j%4)+floor(j/4),u)
        ctx.restore()
      }
      ctx.restore()
    }
    let current,previous,start=0,timer=0,ended=false,formatter,grain
    const two=n=>String(n).padStart(2,'0')
    const stop=()=>{if(timer)win.clearTimeout(timer);timer=0}
    dispose(stop)
    const clean=(value)=>String(value??'').trim().replace(/[−–]/g,'-').replace(/\s/g,' ')
    function validDate(v){
      const parts=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.exec(v)
      if(!parts)return false
      const [,y,m,d,h,b,s]=parts
      return +m>=1&&+m<=12&&+d>=1&&+d<=new Date(Date.UTC(+y,+m,0)).getUTCDate()&&+h<24&&+b<60&&+(s||0)<60&&Number.isFinite(Date.parse(v))
    }
    function timeValue(){
      const now=Date.now(),label=String(o.label||'').trim()
      if(o.mode==='Clock'){
        try{
          const opt={numberingSystem:'latn',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}
          if(o.zone&&o.zone!=='local')opt.timeZone=o.zone
          if(!formatter)formatter=new Intl.DateTimeFormat('en-GB',opt)
          const parts=Object.fromEntries(formatter.formatToParts(now).map(t=>[t.type,t.value]))
          const text=[parts.hour,parts.minute,...(o.showSeconds?[parts.second]:[])].join(':')
          return {text,spoken:[label,o.zone||'',text].join(' ').trim(),period:o.showSeconds?1000:60000}
        }catch{return {error:o.zoneError}}
      }
      if(o.mode==='Countdown'){
        if(!validDate(o.target))return {error:o.dateError}
        const diff=max(0,Date.parse(o.target)-now),period=o.showSeconds?1000:60000
        const n=ceil(diff/period)*(period/1000)
        const groups=[
          [two(floor(n/86400)),o.days],
          [two(floor(n/3600)%24),o.hours],
          [two(floor(n/60)%60),o.minutes]
        ]
        if(o.showSeconds)groups.push([two(n%60),o.seconds])
        const spoken=groups.map(([v,u])=>v+' '+u).join(', ')
        return {text:groups.map(a=>a[0]).join(':'),spoken:[label,spoken].filter(Boolean).join(' '),groups,done:diff<=0,period:diff>0?period:0,diff}
      }
      const text=clean(o.value)
      if(!text||text.length>24||![...text].every(t=>Object.hasOwn(glyphs,t)))return {error:o.valueError}
      return {text,spoken:[label,text].filter(Boolean).join(' ')}
    }
    function tick(){
      stop()
      const next=timeValue()
      if(next.text!==current?.text||next.error!==current?.error||next.spoken!==current?.spoken||!current){
        previous=current
        current=next
        start=!reduced&&visible&&!doc.hidden&&o.duration>0&&(previous||o.entrance)?win.performance.now():0
        description(current.error||current.spoken)
        if(current.period||current.done){
          canvas.setAttribute('role','timer')
          canvas.setAttribute('aria-live','off')
        }else canvas.removeAttribute('aria-live')
        request()
      }
      if(next.period&&!doc.hidden){
        const delay=next.diff!=null?(next.diff%next.period||next.period):next.period-Date.now()%next.period
        timer=win.setTimeout(tick,delay+5)
      }
      if(next.done&&!ended){
        ended=true
        host.dispatchEvent(new win.CustomEvent('timerend',{bubbles:true,detail:{target:o.target}}))
      }
    }
    on(doc,'visibilitychange',()=>{if(doc.hidden)stop();else{tick();start=0;request()}})
    on(root,'counterset',e=>{
      const v=e.detail||{}
      if(['Clock','Countdown','Number'].includes(v.mode))o.mode=v.mode
      if('value' in v)o.value=String(v.value)
      if('label' in v)o.label=String(v.label)
      if('target' in v&&o.target!==String(v.target)){o.target=String(v.target);ended=false}
      if('zone' in v){o.zone=String(v.zone);formatter=null}
      tick()
      if(v.replay&&!reduced){start=win.performance.now();previous=null;request()}
    })
    tick()
    if(doc.fonts&&doc.fonts.ready)doc.fonts.ready.then(()=>{if(alive)request()})
    const wordWidth=v=>[...v].reduce((s,t)=>s+glyphs[t].width+o.spacing,-o.spacing)
    function line(v,old,key,cx,cy,unit,progress){
      let x=cx-wordWidth(v)*unit/2
      for(const [i,t] of [...v].entries()){
        const width=glyphs[t].width*unit
        const before=old?.length===v.length?old[i]:null
        if(progress===1||before===t){
          digit(t,key+i,x+width/2,cy-2*unit,unit)
        }else if(!before){
          digit(t,key+i,x+width/2,cy-2*unit,unit,clamp(progress*1.38-.38*i/max(1,v.length-1)))
        }else{
          const part=clamp((progress-.25)/.75)
          digit(before,key+i,x+width/2,cy-2*unit,unit,clamp(1-progress/.48),true)
          digit(t,key+i,x+width/2,cy-2*unit,unit,part)
        }
        x+=width+o.spacing*unit
      }
    }
    function caption(text,cx,cy,px,mw){
      ctx.fillStyle=o.ink;ctx.font='600 '+px+'px '+o.font
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText(text,cx,cy,mw)
    }
    function groupLayout(groups,iw,ih,progress){
      const widths=groups.map(([v])=>wordWidth(v))
      const n=groups.length,columns=o.layout==='Stacked'||(o.layout==='Auto'&&iw/ih<2.1&&n===4)?ceil(n/2):n
      const rows=ceil(n/columns),H=ih/rows
      const prev=previous?.groups
      const step=1.28+o.spacing,units=range(rows,i=>{
        const row=widths.slice(i*columns,(i+1)*columns)
        return iw/(row.reduce((s,v)=>s+v,0)+step*(row.length-1))
      })
      const r=min(...units,H/(o.units?7.68:6.16))
      const label=o.units?clamp(.65*r*o.labelSize,min(10,H*.19),H*.2):0
      for(let i=0;i<rows;i++){
        const row=widths.slice(i*columns,(i+1)*columns)
        let x=w/2-(row.reduce((s,v)=>s+v,0)+step*(row.length-1))*r/2
        const center=h/2+(i-(rows-1)/2)*H
        for(const [q,wide] of row.entries()){
          const id=i*columns+q,[v,name]=groups[id],cx=x+wide*r/2
          line(v,prev?.[id]?.[0],id*3,cx,center-label*.83,r,progress)
          if(label)caption(name,cx,center+2.93*r+.15*label,label,(wide+step*.59)*r)
          x+=(wide+step)*r
        }
      }
    }
    function paperSpecks(){
      if(!o.grain)return
      if(!grain){
        const s=256,noise=random(o.seed)
        grain=element('canvas');grain.width=grain.height=s
        const g=grain.getContext('2d'),im=g.createImageData(s,s)
        for(let i=0;i<im.data.length;i+=4){
          const val=noise()>.53?255:0
          im.data[i]=im.data[i+1]=im.data[i+2]=val;im.data[i+3]=floor(255*o.grain*(noise()**2))
        }
        g.putImageData(im,0,0)
        dispose(()=>{grain.width=grain.height=1})
      }
      ctx.globalCompositeOperation='source-atop'
      ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,w,h)
    }
    return ()=>{
      if(!o.transparent){ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)}
      const p=reduced||!start||!o.duration?1:clamp((win.performance.now()-start)/(1000*o.duration))
      if(p<1)animate()
      else{start=0;previous=null}
      const iw=w*(1-o.margin*2),ih=h*(1-o.margin*2)
      if(current.error){caption(current.error,w/2,h/2,min(22,max(12,min(w,h)/9)),iw);return}
      if(current.groups)groupLayout(current.groups,iw,ih,p)
      else{
        const v=current.text
        const unit=min(iw/(wordWidth(v)+.15),ih/(v.includes(',')?5.84:5.22))
        line(v,previous?.text,0,w/2,h/2,unit,p)
      }
      paperSpecks()
    }
  }
}
