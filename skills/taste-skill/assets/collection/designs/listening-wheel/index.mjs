// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#121215",
  "ink": "#f7f5eb",
  "accent": "#ffcf52",
  "buttonInk": "#1b1912",
  "first": 3,
  "visible": 5,
  "bow": 0.19,
  "spacing": 1,
  "size": 1,
  "artwork": 1,
  "duration": 0.36,
  "fade": 0.49,
  "showDownload": true,
  "items": [
    {
      "name": "Exact Fare",
      "label": "Electro",
      "src": "media/scroll/express.webp",
      "audio": "media/tally/exact-fare.wav"
    },
    {
      "name": "Window Seat",
      "label": "Downtempo",
      "src": "media/scroll/tracks.webp",
      "audio": "media/tally/window-seat.wav"
    },
    {
      "name": "Underpass",
      "label": "Dub techno",
      "src": "media/scroll/speed.webp",
      "audio": "media/tally/underpass.wav"
    },
    {
      "name": "Red Light",
      "label": "Ambient",
      "src": "media/scroll/avenue.webp",
      "audio": "media/tally/red-light.wav"
    },
    {
      "name": "Request Stop",
      "label": "Two-step",
      "src": "media/scroll/station.webp",
      "audio": "media/tally/request-stop.wav"
    },
    {
      "name": "Walk Home",
      "label": "Broken beat",
      "src": "media/scroll/city.webp",
      "audio": "media/tally/walk-home.wav"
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

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,36,1],"visible":[3,11,2],"bow":[0,0.48,0.01],"spacing":[0.58,1.3,0.01],"size":[0.72,1.34,0.01],"artwork":[0.7,1.14,0.01],"duration":[0,1.4,0.01],"fade":[0.06,1,0.01]}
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
  const host=element('div',root,'view-listening-wheel')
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
    // Freed together with this instance. Avoid putting the whole recording in a DOM attribute.
    const audioUrls=new Map()
    function trackSource(value,onBytes){
     const src=String(value||'')
     if(!src.startsWith('data:'))return src
     if(audioUrls.has(src))return audioUrls.get(src)
     const m=/^data:audio\/(wav|mpeg);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(src)
     if(!m)return ''
     try{
       const bytes=Uint8Array.from(win.atob(m[2]),c=>c.charCodeAt(0))
       const url=win.URL.createObjectURL(new win.Blob([bytes],{type:'audio/'+m[1]}))
       audioUrls.set(src,url)
       if(onBytes)onBytes(bytes)
       return url
     }catch{return ''}
    }
    dispose(()=>{for(const url of audioUrls.values())win.URL.revokeObjectURL(url);audioUrls.clear()})

    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const items=values('items',36,1).map((v,i)=>({name:String(v?.name||i+1).trim()||String(i+1),label:String(v?.label||''),src:String(v?.src||''),audio:String(v?.audio||'')}))
    const N=items.length
    for(const [k,v] of Object.entries({face:o.font,nums:o.captionFont,ink:o.ink,paper:o.paper,pick:o.accent,btn:o.buttonInk}))host.style.setProperty('--'+k,v)
    const icon=(parent,kind)=>{
      let svg=parent.firstElementChild
      if(!svg||svg.localName!=='svg'){
        svg=doc.createElementNS('http://www.w3.org/2000/svg','svg')
        svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true')
        const p=doc.createElementNS(svg.namespaceURI,'path')
        p.setAttribute('fill','currentColor');svg.append(p);parent.append(svg)
      }
      svg.firstChild.setAttribute('d',({
        play:'M12 9.5 22.8 16 12 22.5Z',
        pause:'M10.8 10H14.6V22H10.8ZM17.4 10H21.2V22H17.4Z',
        next:'M5 6 22 16 5 26ZM23 6H26V26H23Z',
        previous:'M27 6 10 16 27 26ZM6 6H9V26H6Z',
        save:'M14.7 4h2.6v13.8l5.2-5.3 1.8 1.8-8.3 8.3-8.3-8.3 1.8-1.8 5.2 5.3zM5 25h22v2.6H5z'
      })[kind])
    }
    function btn(parent,name,label,kind){
     const b=element('button',parent,name);b.type='button';b.setAttribute('aria-label',label)
     if(kind)icon(b,kind)
     return b
    }
    function picture(parent){
     const img=element('img',parent)
     img.draggable=false;img.alt='';img.decoding='async'
     on(img,'error',()=>{img.hidden=true})
     on(img,'load',()=>{img.hidden=false})
     return img
    }
    const cover=element('div',host,'sleeve'),art=picture(cover),play=btn(cover,'start','Play','play')
    const strip=element('div',host,'strip'),seek=element('input',strip)
    seek.type='range';seek.min='0';seek.max='1';seek.step='0.001';seek.value='0'
    const controls=element('div',host,'playback')
    const prev=btn(controls,'prev','Previous track','previous'),clock=element('output',controls),next=btn(controls,'next','Next track','next')
    const save=element('a',controls,'save')
    icon(save,'save')
    clock.setAttribute('aria-live','off')
    prev.hidden=next.hidden=N<2
    const note=element('div',host,'tip');note.setAttribute('role','status')
    const list=element('div',host,'wheel');list.setAttribute('role','group');list.setAttribute('aria-label','Track list')
    const media=element('audio',host)
    media.preload='metadata'
    dispose(()=>{media.pause();media.removeAttribute('src');media.load()})
    let active=clamp(o.first-1,0,N-1),target=active,phase=target,origin=phase,elapsed=1
    let atEnd=false,short=false,state='idle',swipe=null,step=1,selectedUrl='',ignorePointer=0
    const rows=items.map((item,i)=>{
     const b=btn(list,'track',item.name+(item.label?', '+item.label:''))
     const mini=element('span',b,'mini'),img=picture(mini)
     const copy=element('span',b,'copy'),title=element('strong',copy),label=element('small',copy)
     title.textContent=item.name;label.textContent=item.label;label.hidden=!item.label
     b.title=item.name+(item.label?' — '+item.label:'')
     mini.hidden=!item.src
     on(b,'click',e=>{
       if(e.detail&&win.performance.now()<ignorePointer)return
       if(active===i)toggle();else choose(i)
     })
     on(b,'keydown',key)
     return {b,mini,img,copy,title,label}
    })
    const fmt=v=>floor(v/60)+':'+String(floor(v%60)).padStart(2,'0')
    function updateTime(){
     const d=Number.isFinite(media.duration)&&media.duration>0?media.duration:0
     const now=atEnd?d:media.currentTime||0
     const p=d?clamp(now/d):0
     host.style.setProperty('--progress',p*100+'%')
     clock.textContent=short?fmt(now):fmt(now)+' / '+fmt(d)
     seek.disabled=!d||state==='error'||state==='empty'
     seek.value=String(p)
     seek.setAttribute('aria-valuetext',fmt(now)+' of '+fmt(d))
    }
    function status(s){
     state=s
     const enabled=state==='playing'
     icon(play,enabled?'pause':'play')
     play.disabled=!selectedUrl||s==='error'
     play.setAttribute('aria-label',(s==='error'?'Unavailable':enabled?'Pause':'Play')+' '+items[active].name)
     note.textContent=s==='error'?(o.showDownload?'Playback unavailable. Save audio instead.':'Playback unavailable.'):s==='empty'?'No recording.':s==='blocked'?'Tap the play button to listen.':''
     save.hidden=!o.showDownload||!selectedUrl
     updateTime();request()
    }
    on(media,'loadedmetadata',updateTime)
    on(media,'durationchange',updateTime)
    on(media,'timeupdate',updateTime)
    on(media,'playing',()=>{if(!media.paused)status('playing')})
    on(media,'pause',()=>{if(media.paused&&state==='playing')status('paused')})
    on(media,'ended',()=>{if(media.ended)status('ended')})
    on(media,'error',()=>{if(selectedUrl&&media.error)status('error')})
    on(seek,'input',()=>{
     const d=media.duration
     if(!Number.isFinite(d)||!d)return
     const fraction=Number(seek.value)
     atEnd=fraction===1
     if(atEnd)media.pause()
     // Some WAV decoders reject a seek to the byte after the final frame.
     media.currentTime=min(d*fraction,max(0,d-min(.03,d*.005)))
     updateTime()
    })
    async function toggle(){
      if(!selectedUrl||state==='error')return
      if(!media.paused){media.pause();status('paused');return}
      if(media.ended||atEnd){atEnd=false;media.currentTime=0;updateTime()}
      const p=selectedUrl
      try{await media.play()}catch(e){
        if(alive&&p===selectedUrl&&e.name!=='AbortError')status(e.name==='NotAllowedError'?'blocked':'error')
      }
    }
    function select(){
     atEnd=false
     const item=items[active]
     rows.forEach(({b},i)=>{
       b.tabIndex=i===active?0:-1
       if(i===active)b.setAttribute('aria-current','true')
       else b.removeAttribute('aria-current')
     })
     if(item.src){art.src=item.src;art.hidden=false}else{art.removeAttribute('src');art.hidden=true}
     selectedUrl=trackSource(item.audio)
     media.pause()
     if(selectedUrl){
       media.src=selectedUrl
       save.href=selectedUrl
       const ext=/^(?:data:audio\/mpeg)|\.mp3(?:[?#].*)?$/i.test(item.audio)?'.mp3':'.wav'
       save.download=(item.name.replace(/[\\/:?*"<>|]+/g,'-').trim().slice(0,90)||'track')+ext
     }else{media.removeAttribute('src');save.removeAttribute('href')}
     media.load()
     save.title='Save '+item.name
     save.setAttribute('aria-label',save.title)
     seek.setAttribute('aria-label','Seek in '+item.name)
     status(selectedUrl?'idle':'empty')
    }
    function choose(index,focus=false,dir=0){
     const n=mod(index,N)
     if(n!==active){
       const keepPlaying=!media.paused
       const delta=mod(n-active+N/2,N)-N/2
       target+=abs(delta)===N/2&&dir?dir*abs(delta):delta
       active=n;origin=phase;elapsed=0
       select()
       if(keepPlaying)toggle()
       root.dispatchEvent(new win.CustomEvent('trackchange',{bubbles:true,detail:{index:n,name:items[n].name,label:items[n].label}}))
     }
     if(focus){
       const b=rows[n].b
       b.style.visibility='visible';b.inert=false;b.focus({preventScroll:true})
     }
     request()
    }
    function key(e){
     if(e.altKey||e.ctrlKey||e.metaKey)return
     let n=active,dir=0
     if(['ArrowDown','ArrowRight'].includes(e.key))dir=1
     else if(['ArrowUp','ArrowLeft'].includes(e.key))dir=-1
     else if(e.key==='Home')n=0
     else if(e.key==='End')n=N-1
     else return
     e.preventDefault();choose(n+dir,true,dir)
    }
    on(play,'click',toggle)
    on(prev,'click',()=>choose(active-1,false,-1));on(next,'click',()=>choose(active+1,false,1))
    on(list,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||N<2)return
     const b=e.target.closest('button')
     if(b){b.setPointerCapture?.(e.pointerId);swipe={y:point(e)[1],id:e.pointerId}}
    })
    on(list,'pointerup',e=>{
     if(!swipe||swipe.id!==e.pointerId)return
     const dy=swipe.y-point(e)[1]
     if(abs(dy)>min(30,step*.36)){
       ignorePointer=win.performance.now()+450
       const dir=Math.sign(dy)
       choose(active+dir*clamp(round(abs(dy)/step),1,min(halfRows(),N-1)),true,dir)
     }
     swipe=null
    })
    on(list,'lostpointercapture',()=>{swipe=null})
    on(list,'pointercancel',()=>{swipe=null})
    select()
    const halfRows=()=>max(1,floor(o.visible/2))
    function position(node,x,y,width,height){
     Object.assign(node.style,{transform:'translate('+x+'px,'+y+'px)',width:width+'px',height:height+'px'})
    }
    return (w,h,t,dt)=>{
     if(!visible||reduced||!o.duration)elapsed=1
     else elapsed=clamp(elapsed+dt/o.duration)
     phase=lerp(origin,target,1-pow(1-elapsed,4))
     if(elapsed<1)animate()
     const small=w<480,compact=h<300
     const half=min(halfRows(),max(1,floor((N-1)/2)||1),max(1,floor(h/94-.5)))
     step=clamp(h/(2*half+1)*o.spacing,46,(h-12)/(2*half+.88))
     const cy=h/2
     const lx=w*(small?.448:.463)
     const width=min(w*.4,h*.58)
     const D=min(lx*.865,h*.595,width*.89*o.artwork),cx=lx*.479
     const left=cx-D/2,controlH=clamp(h*.085,34,52),barH=clamp(h*.06,24,36)
     const footer=barH+controlH
     const top=clamp(cy-D/2-footer*.26,5,max(5,h-D-footer-15))
     position(cover,left,top,D,D)
     cover.style.setProperty('--rail',max(2,D*.009)+'px')
     const space=min(lx*.94,max(D,small?148:190))
     position(strip,cx-space*.44,top+D,space*.88,barH)
     position(controls,cx-space/2,top+D+barH,space,controlH)
     if(short!==(space<195)){short=space<195;updateTime()}
     clock.style.fontSize=clamp(space/15,10,14)+'px'
     clock.style.maxWidth='none'
     clock.style.whiteSpace='nowrap'

     position(note,cx-space/2,min(h-30,top+D+footer+3),space,30)
     rows.forEach(({b,img,mini,title,label},i)=>{
       const item=items[i]
       let offset=mod(i-phase+N/2,N)-N/2
       if(N===2)offset=i-active
       const d=abs(offset),a=min(1,d/half),u=1-smooth(0,1,d)
       let opacity=lerp(1,o.fade,pow(a,1.08))*(1-smooth(half+.02,half+.61,d))
       if(N>2)opacity*=1-smooth(N/2-.5,N/2,d)
       if(d<.05)opacity=1
       const show=opacity>.01||active===i
       b.style.visibility=show?'visible':'hidden'
       b.inert=!show;b.style.opacity=opacity
       if(!show)return
       if(item.src&&img.getAttribute('src')!==item.src)img.src=item.src
       const x=lx+w*.58*o.bow*pow(a,1.85)
       const W=w-x-max(5,w*.02)
       const B=clamp(step*.915,40,max(44,h*.29))
       const size=min(step*.69,w*(small?.119:.102),105)*(.73+.24*u-.15*a)
       const gap=max(9,min(w*.024,size*.27))
       const avail=W-(item.src?size+gap:0)
       let fontSize=clamp(min(w*(small?.049:.044),avail*.167,B*.39)*o.size*(.79+.24*u-.06*a),11,B*.45)
       const sub=clamp(fontSize*.545,small?11:12,min(18,B*.28))
       const maxHeight=B-sub-(item.label?4:0)
       position(b,x,cy+offset*step-B/2,W,B)
       Object.assign(mini.style,{width:size+'px',height:size+'px'})
       b.style.gap=gap+'px'
       label.style.fontSize=sub+'px'
       const text=items[i].name
       ctx.font='550 '+fontSize+'px '+o.font
       const desired=ctx.measureText(text).width-fontSize*.041*text.length
       if(desired>avail*.985){
         if(desired<avail*1.35)fontSize=max(11,fontSize*avail*.976/desired)
         else fontSize=max(10.5,min(maxHeight/2.28,fontSize))
       }
       title.style.fontSize=fontSize+'px'
       title.style.webkitLineClamp=fontSize*2.08<=maxHeight?'2':'1'
     })
    }
  }
}
