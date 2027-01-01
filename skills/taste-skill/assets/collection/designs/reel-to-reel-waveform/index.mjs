// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#dde2c8",
  "ink": "#1a261f",
  "colors": [
    "#d43d0e",
    "#f7f9e6",
    "#506250"
  ],
  "title": "Exact Fare",
  "index": "TALLY   01",
  "duration": 10,
  "recording": "media/tally/exact-fare.wav",
  "peaks": "0.5925,0.554,0.4884,0.4079,0.4037,0.3481,0.2784,0.2497,0.2117,0.3227,0.435,0.4348,0.3645,0.381,0.3472,0.2473,0.236,0.2247,0.2994,0.3734,0.3147,0.241,0.2321,0.215,0.2152,0.1856,0.182,0.138,0.1628,0.112,0.1111,0.1068,0.4408,0.458,0.392,0.3528,0.3065,0.2495,0.2358,0.2058,0.1663,0.1291,0.1266,0.1083,0.1011,0.0755,0.5279,0.562,0.45,0.4166,0.3475,0.3116,0.2572,0.2199,0.1851,0.1549,0.2537,0.2701,0.1555,0.1141,0.0968,0.1007,0.0923,0.0812,0.0749,0.1393,0.0992,0.0676,0.0526,0.0456,0.0458,0.0464,0.0211,0.0157,0.0137,0.5921,0.5218,0.5096,0.4273,0.3923,0.3094,0.2533,0.2507,0.2151,0.3636,0.4342,0.3831,0.3955,0.3275,0.3622,0.3082,0.2469,0.2677,0.2874,0.4385,0.3195,0.2371,0.2342,0.2008,0.1958,0.1896,0.1559,0.1553,0.1942,0.1417,0.1141,0.1056,0.3927,0.3741,0.3176,0.3007,0.2208,0.1815,0.1512,0.1223,0.1041,0.0876,0.0814,0.0718,0.0494,0.0488,0.5608,0.5061,0.4387,0.3995,0.3168,0.2446,0.2469,0.1878,0.1854,0.1443,0.3271,0.2785,0.1485,0.1079,0.0902,0.0709,0.0612,0.0555,0.0496,0.1297,0.0783,0.0529,0.0423,0.0342,0.0345,0.0375,0.0098,0.0092,0.0071,0.6143,0.554,0.4892,0.4084,0.403,0.3476,0.2787,0.2485,0.2113,0.446,0.4304,0.4106,0.4084,0.3502,0.3505,0.3088,0.2195,0.274,0.3214,0.3729,0.3057,0.2388,0.2432,0.227,0.1941,0.1797,0.164,0.1434,0.1803,0.1488,0.1094,0.1113,0.4478,0.4495,0.3876,0.3726,0.3066,0.2343,0.2569,0.2035,0.1523,0.1254,0.1118,0.0995,0.0938,0.0707,0.536,0.5612,0.4533,0.4206,0.357,0.3125,0.2656,0.2184,0.1938,0.1559,0.252,0.2701,0.1559,0.1104,0.0957,0.1024,0.0959,0.0831,0.0762,0.1374,0.1015,0.065,0.0528,0.0497,0.0468,0.0455,0.0202,0.0161,0.0123,0.5695,0.2506,0.3963,0.4496,0.3832,0.2257,0.2807,0.2657,0.1956,0.3701,0.4499,0.363,0.3301,0.3818,0.3057,0.3133,0.2386,0.2378,0.2834,0.4178,0.3397,0.2312,0.2271,0.2105,0.2469,0.1765,0.1641,0.1606,0.1696,0.1066,0.1278,0.118,0.3434,0.3714,0.3128,0.2949,0.2204,0.1743,0.1462,0.1315,0.1056,0.1042,0.0906,0.067,0.058,0.0412,0.5254,0.5158,0.4297,0.3969,0.3146,0.2276,0.251,0.166,0.176,0.1118,0.3173,0.3241,0.1861,0.1002,0.0846,0.0743,0.0694,0.0594,0.1278,0.146,0.1271,0.0697,0.0522,0.0331,0.0323,0.0232,0.0065,0.0022,0.0006",
  "playhead": 0.316,
  "turns": 18,
  "spokes": 3,
  "rotateByFill": true,
  "progressTicks": 86,
  "amplitude": 0.85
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
  const limits={"duration":[1,3600,1],"playhead":[0,1,0.001],"turns":[1,120,1],"spokes":[2,8,1],"progressTicks":[16,180,1],"amplitude":[0.1,1.3,0.01]}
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
  const host=element('div',root,'view-reel-to-reel-waveform')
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

    // Analyze only local recordings. A hosted recording can supply peaks directly.
    const envelope=(data)=>{
     const frameCount=data.length
     if(!frameCount||!alive)return
     const bins=min(1200,frameCount),points=range(bins,()=>0)
     for(let channel=0;channel<min(2,data.numberOfChannels);channel++){
       const x=data.getChannelData(channel)
       for(let j=0;j<bins;j++){
          const lo=floor(j*frameCount/bins),hi=floor((j+1)*frameCount/bins)
          let top=points[j]
          for(let k=lo;k<hi;k++)top=max(top,abs(x[k]))
          points[j]=top
       }
     }
     peaks=points;peak=max(.01,...points);request()
    }
    function analyze(bytes){
     if(o.peaks&&String(o.peaks).trim())return
     if(!bytes||!alive||!audio||!Number.isFinite(audio.duration)||audio.duration>900)return
     try{
      const c=new win.OfflineAudioContext(1,1,8000)
      c.decodeAudioData(bytes.buffer).then(envelope,()=>{})
     }catch{}
    }
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    let peaks=readSamples(o.peaks,false,'0,0'),peak=max(.01,peaks.reduce((v,k)=>max(v,k),0))
    let localBytes=null,atEnd=false
    const audio=o.recording?element('audio',host):null
    let current=o.playhead,playing=false,seconds=o.duration,locked=false,error=false
    const seeker=element('input',host),button=element('button',host)
    button.type='button'
    const download=element('a',host)
    download.hidden=true
    download.style.cssText='position:absolute;box-sizing:border-box;border-radius:100%;text-align:center;align-content:center;color:'+paper+';background:'+o.ink+';text-decoration:none;font:23px Arial,sans-serif'
    download.setAttribute('aria-label','Playback unavailable. Download '+o.title)
    download.textContent='↓'
    seeker.type='range';seeker.min=0;seeker.max=1;seeker.step=.001;seeker.value=current
    seeker.setAttribute('aria-label','Position in '+o.title)
    const labels=()=>{
     button.setAttribute('aria-label',(playing?'Pause ':'Play ')+o.title)
     button.setAttribute('aria-pressed',String(playing))
    }
    labels()
    const clock=n=>[floor(n/60),floor(n%60)].map(i=>String(i).padStart(2,'0')).join(':')
    if(audio){
     audio.preload='metadata';audio.src=trackSource(o.recording,b=>localBytes=b)
     download.href=audio.src
     download.download=(o.title||'recording')+(/^(?:data:audio\/mpeg)|\.mp3(?:[?#].*)?$/i.test(o.recording)?'.mp3':'.wav')
     on(audio,'loadedmetadata',()=>{
       if(Number.isFinite(audio.duration)&&audio.duration>0){seconds=audio.duration;atEnd=current===1;audio.currentTime=min(current*seconds,seconds-min(.03,seconds*.005));analyze(localBytes);localBytes=null}
       request()
     })
     on(audio,'timeupdate',()=>{if(!locked&&!atEnd){current=audio.currentTime/seconds;request()}})
     on(audio,'ended',()=>{playing=false;current=1;labels();request()})
     on(audio,'error',()=>{playing=false;error=true;labels();request()})
     on(audio,'pause',()=>{if(audio.paused&&playing){playing=false;labels();request()}})
     dispose(()=>{audio.pause();audio.removeAttribute('src');audio.load()})
    }
    on(button,'click',async()=>{
     if(playing){audio?.pause();playing=false}
     else{
       if(current>=.9999){current=0;atEnd=false;if(audio)audio.currentTime=0}
       if(audio){
          try{await audio.play();error=false;playing=!audio.paused}catch(e){playing=false;error=e.name!=='AbortError'&&e.name!=='NotAllowedError'}
       }else playing=true
     }
     labels();request()
    })
    on(seeker,'input',()=>{
     current=Number(seeker.value);atEnd=current===1
     if(audio&&audio.readyState>=1){
       if(atEnd){audio.pause();playing=false;labels()}
       audio.currentTime=min(current*seconds,seconds-min(.03,seconds*.005))
     }
     request()
    })
    host.dataset.pointerSeek='true'
    seeker.style.touchAction='pan-y'
    const locate=e=>{
     const box=seeker.getBoundingClientRect()
     const inset=8*box.width/max(1,seeker.offsetWidth)
     seeker.value=clamp((e.clientX-box.left-inset)/max(1,box.width-inset*2))
     seeker.dispatchEvent(new win.Event('input',{bubbles:true}))
    }
    // On touchscreen range controls some browsers dispatch an additional native
    // input event after pointerdown. Keep the waveform as the single seek target.
    on(seeker,'touchstart',e=>{if(e.cancelable&&e.touches.length===1)e.preventDefault()},{passive:false})
    on(seeker,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return
     e.preventDefault()
     locked=true
     seeker.focus({preventScroll:true})
     if(e.isTrusted)seeker.setPointerCapture(e.pointerId)
     locate(e)
    })
    on(seeker,'pointermove',e=>{if(locked&&seeker.hasPointerCapture(e.pointerId))locate(e)})
    on(seeker,'pointerup',e=>{if(locked&&seeker.hasPointerCapture(e.pointerId))locate(e)})
    for(const name of ['pointerup','pointercancel','lostpointercapture'])on(seeker,name,()=>locked=false)
    const place=(el,x,y,width,height)=>Object.assign(el.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
    function spool(x,y,r,u,reverse){
     ctx.save();ctx.translate(x,y)
     const mass=reverse?u:1-u,R=r*sqrt(.12+.46*mass)
     const spin=o.rotateByFill?(reverse?sqrt(.12+.46*u):-sqrt(.12+.46*(1-u))):u*.36
     ctx.rotate(spin*tau*o.turns+(reverse?1.12:0))
     circle(ctx,0,0,r*.98,mix(paper,c(1),.43))
     arc(0,0,r*.988,0,tau,o.ink,max(1,r*.009))
     arc(0,0,R,0,tau,c(2),r*.026)
     for(let i=0;i<o.progressTicks;i++){
       const a=tau*i/o.progressTicks
       circle(ctx,r*.92*cos(a),r*.92*sin(a),r*(i%4?.005:.011),o.ink)
     }
     for(let i=0;i<o.spokes;i++){
       const span=tau/o.spokes
       ctx.rotate(span)
       const arcAngle=min(.58,span*.33)
       ctx.beginPath()
       ctx.arc(0,0,.83*r,-arcAngle,arcAngle)
       ctx.lineTo(.315*r*cos(arcAngle*.74),.315*r*sin(arcAngle*.74))
       ctx.arc(0,0,.315*r,arcAngle*.74,-arcAngle*.74,true)
       ctx.closePath()
       ctx.save();ctx.clip();ctx.fillStyle=paper;ctx.fill();circle(ctx,0,0,R,o.ink);ctx.restore()
       ink(o.ink,max(.75,r*.006))
       circle(ctx,r*.25,0,r*.028,o.ink)
       circle(ctx,r*.25,0,r*.012,c(1))
     }
     circle(ctx,0,0,r*.183,o.ink);circle(ctx,0,0,r*.154,c(1))
     circle(ctx,0,0,r*.075,o.ink)
     line(-.105*r,0,.105*r,0,c(0),.021*r)
     ctx.restore()
    }
    return (w,h,t,dt)=>{
     if(playing&&!locked){
       current=audio?audio.currentTime/seconds:clamp(current+dt/seconds)
       if(current>=1){playing=false;labels()}
     }
     if(playing&&!locked&&!reduced)animate()
     else if(playing&&!audio&&!locked&&reduced)request()
     seeker.value=current;seeker.setAttribute('aria-valuetext',clock(seconds*current)+' of '+clock(seconds))
     const stack=w<h*1.52,cy=stack?h*.265:h*.497,R=min(h*(stack?.203:.403),w*(stack?.213:.145))
     const x1=stack?w*.257:w*.182,x2=w-x1
     rect(0,0,w,h,paper)
     spool(x1,cy,R,current,false);spool(x2,cy,R,current,true)
     const W=w*(stack?.83:.315),X=(w-W)*.5,Y=stack?h*.69:h*.473,H=min(h*(stack?.164:.278),W*.308)
     const count=max(12,round(W/3.3)),v=reduceSamples(peaks,count)
     const font=clamp(W*.044,11,21),y0=Y-H*.5-font*1.35
     txt(o.title,X,y0,font,o.ink,560,'left',W*.672)
     cap(o.index,X+W,y0,font*.78,c(2),'right',W*.295)
     for(let j=0;j<count;j++){
       const u=(j+.5)/count,x=X+u*W,r=max(.5,v[j]*.5*H*o.amplitude/peak)
       line(x,Y-r,x,Y+r,u<=current?o.ink:rgba(o.ink,.415),1.43)
     }
     const xpos=X+W*current
     line(xpos,Y-H*.55,xpos,Y+H*.55,c(0),1.8)
     circle(ctx,xpos,Y-H*.55,3,c(0))
     place(seeker,X-8,Y-H*.6,W+16,H*1.2)
     const bottom=Y+H*.5+font*2.35,u=clamp(font*1.18,13,22)
     cap(clock(seconds*current),X,bottom,font*.87,o.ink,'left')
     cap('−'+clock(seconds*(1-current)),X+W,bottom,font*.87,o.ink,'right')
     circle(ctx,w/2,bottom,u*1.31,o.ink)
     if(playing){for(const s of [-1,1])rect(w*.5+s*u*.25-u*.091,bottom-u*.44,u*.182,.88*u,paper)}
     else poly([[w*.5-.25*u,bottom-u*.48],[w*.5+.52*u,bottom],[w*.5-.25*u,bottom+u*.48]],paper)
     place(button,w*.5-u*1.45,bottom-u*1.45,u*2.9,u*2.9)
     button.hidden=error;download.hidden=!error
     if(error){
        place(download,w*.5-u*1.45,bottom-u*1.45,u*2.9,u*2.9)
        download.title='Playback unavailable. Save the recording.'
     }
    }
  }
}
