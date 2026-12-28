export const meta={
  id:'rain-after-hiroshige',title:'Rain after Hiroshige',brand:'Sounding Prints',kind:'layout',role:'story',
  tags:['woodblock','Japanese prints','sound art','rain'],parts:['rain-in-counterpoint'],ratio:1.6,
  use:'Listen to a short score written for two woodblock prints. A gust on the road at Shōno gives way to drops hitting the bridge at Atake.',
  interaction:'Play the score to hear the rain. Scrub the engraved lines to find a passage or pull the prints apart to look in silence.',
  defaults:{paper:'#162d49',ink:'#fff5da',accent:'#c1d9e8',font:'"Instrument Serif",Georgia,serif',
    images:['@woodcut/6','@woodcut/1'],word:'Rain',duration:4300}
}
const seconds=20
const clamp=t=>Math.max(0,Math.min(1,t))
function surge(t){
  const wind=t<.57?.48+.33*Math.sin(t*21-1)+.09*Math.sin(t*53):.23+.082*Math.cos(t*42)+.085*Math.sin(t*76)
  return (.16+wind)*clamp(t*16)*clamp((1-t)*11)
}
function position(t){
  return t<.23?.35*t/.23:t<.48?.35:t<.79?.44+.56*(t-.48)/.31:1
}
// The stereo field changes from continuous filtered noise to short, pitched rain impacts.
function record(context){
  const rate=22050,n=rate*seconds
  const buffer=context.createBuffer(2,n,rate)
  let seed=21757
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let ear=0;ear<2;ear++){
    const audio=buffer.getChannelData(ear)
    let low=0,mid=0,air=0,level=0
    for(let i=0;i<n;i++){
      const noise=next()*2-1,t=i/n
      low+=.032*(noise-low)
      mid+=.27*(noise-mid)
      air+=.72*(noise-air)
      if(i%128===0)level=surge(t)
      const river=clamp((t-.45)*5)
      audio[i]=level*(low*(.43+.08*ear)+mid*.113+(air-mid)*(.047+.038*river))
    }
    for(let j=0;j<620;j++){
      const q=next(),t=j<126?q*.61:.48+q*.52
      const start=Math.floor(t*n),f=240+next()**2*1550,decay=110+next()*300
      const amp=(.016+.113*next()**3)*clamp(t*12)*clamp((1-t)*13)
      let phase=0,weight=amp
      const end=Math.min(n,start+Math.ceil(decay*5))
      for(let i=start;i<end;i++){
        const d=i-start
        phase+=6.2831853*f/rate*(1+.69/(1+d/68))
        audio[i]+=weight*Math.min(1,d/12)*(.86*Math.sin(phase)+.14*(next()*2-1))
        weight*=1-1/decay
      }
    }
  }
  return buffer
}
export function mount(root,p,api){
  api.css(`
    .diptych{position:absolute;inset:0 0 23%}
    .sound{position:absolute;inset:77% 0 0;display:grid;grid-template-rows:55% 45%}
    .transport{display:flex;align-items:center;justify-content:center;position:relative}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;font-size:min(4.3cqw,7.45cqh);letter-spacing:-.03em;line-height:1;background:none;border:0;padding:.19em .25em;cursor:pointer;touch-action:manipulation}
    button svg{height:.82em;width:.8em;color:var(--ink);transition:transform .28s}
    button:hover svg{transform:translateX(.07em)}
    button:hover{color:var(--accent)}
    .time{position:absolute;right:3.3%;font:500 min(1.55cqw,2.7cqh) Manrope,Arial,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.016em;color:var(--accent)}
    .score{position:relative;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-3px}
    .score svg{display:block;width:100%;height:100%;overflow:hidden;pointer-events:none}
    .score:focus-visible{outline:2px solid currentColor}
    .quiet{color:var(--accent);opacity:.56}
    .played{position:absolute;inset:0;color:var(--ink)}
    .needle{position:absolute;left:0;top:0;width:2px;height:100%;background:var(--ink);pointer-events:none}
    .needle:after{content:'';position:absolute;top:0;left:-4px;width:10px;height:10px;transform:rotate(45deg);background:var(--ink)}
    @container(max-aspect-ratio: 1/1){
      .diptych{bottom:27%}
      .sound{top:73%;grid-template-rows:60% 40%}
      .transport{flex-direction:column;gap:1.15cqh}
      .time{position:static;font-size:min(3.75cqw,2.35cqh)}
      button{font-size:min(8.7cqw,5.7cqh);gap:.35em}
    }
  `)
  const host=api.el('div',{class:'diptych'},root)
  const prints=api.part('rain-in-counterpoint',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,images:p.images,word:p.word})
  const sound=api.el('section',{class:'sound','aria-label':'A sound study after Utagawa Hiroshige'},root)
  const transport=api.el('div',{class:'transport'},sound)
  const toggle=api.el('button',{type:'button'},transport)
  const icon=api.svg('svg',{viewBox:'0 0 48 48',fill:'currentColor','aria-hidden':true},toggle)
  const glyph=api.svg('path',{},icon)
  const title=api.el('span',{},toggle,'After Hiroshige')
  const time=api.el('div',{class:'time',role:'timer','aria-label':'Playback position'},transport)
  const strip=api.el('div',{class:'score',role:'slider',tabindex:'0','aria-label':'Seek through the score','aria-valuemin':0,'aria-valuemax':seconds},sound)
  const paths=['quiet','played'].map(name=>{
    const art=api.svg('svg',{class:name,preserveAspectRatio:'none','aria-hidden':'true'},strip)
    return {art,stroke:api.svg('path',{fill:'none',stroke:'currentColor','stroke-width':1.32},art)}
  })
  const needle=api.el('div',{class:'needle'},strip)
  let at=0,frame,context,buffer,source,gain,begin=0,active=false,held,request=0,still=-1
  let silent=!root.ownerDocument.defaultView?.AudioContext
  function transportState(){
    glyph.setAttribute('d',active?'M9 5H20L16 43H5ZM32 5H43L39 43H28Z':'M10 3L45 23L5 45Z')
    title.textContent=silent?'Silent study':'After Hiroshige'
    const action=active?'Pause':at>=1?'Replay':'Play'
    toggle.setAttribute('aria-label',action+(silent?' silent study':' the rain score after Hiroshige'))
    toggle.setAttribute('title',action+(silent?' without sound':' sound'))
  }
  function show(t,move=true,discrete=false){
    at=clamp(t)
    const sec=Math.floor(at*seconds)
    const clock='0:'+String(sec).padStart(2,'0')+' / 0:20'
    if(clock!==time.textContent){
      time.textContent=clock
      strip.setAttribute('aria-valuenow',sec)
      strip.setAttribute('aria-valuetext',sec+' of 20 seconds')
    }
    paths[1].art.style.clipPath='inset(0 '+(100-100*at)+'% 0 0)'
    needle.style.left='calc('+at*100+'% - '+at*2+'px)'
    if(!move)return
    if(discrete){
      const next=at<.6?0:1
      if(next!==still){prints.seek(next===0?.35:1);still=next}
    }else{
      still=-1
      prints.seek(position(at))
    }
  }
  api.resize(()=>{
    const w=Math.max(1,strip.clientWidth),h=Math.max(1,strip.clientHeight)
    const n=Math.max(60,Math.floor(w/4.7))
    let strokes=''
    for(let i=0;i<n;i++){
      const t=i/n
      const x=w*t
      const size=h*(.055+Math.min(.92,surge(t)*(.36+.51*Math.sin(93.7*i)**2)+(t>.5?.34:.08)*Math.sin(21.3*i)**18))
      const skew=size*(.5-.365*t)
      strokes+='M'+(x+skew)+' '+(h-size)+'l'+(-skew)+' '+size
    }
    for(const {art,stroke} of paths){
      art.setAttribute('viewBox','0 0 '+w+' '+h)
      stroke.setAttribute('d',strokes)
    }
  })
  function stop(){
    request++
    if(frame){frame();frame=null}
    if(source){
      const now=context.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0,now,.008)
      source.onended=null
      try{source.stop(now+.05)}catch{}
      source=null
    }
    active=false
    transportState()
  }
  async function start(){
    api.stop();stop()
    if(at>=1)show(0)
    const version=request
    active=true
    transportState()
    let clock=()=>Date.now()/1000
    if(!silent){
      try{
        const Audio=root.ownerDocument.defaultView.AudioContext
        if(!context)context=new Audio()
        await context.resume()
        if(api.signal.aborted||version!==request)return
        if(!buffer)buffer=record(context)
        source=context.createBufferSource()
        source.buffer=buffer
        gain=context.createGain()
        const now=context.currentTime
        gain.gain.setValueAtTime(0,now)
        gain.gain.linearRampToValueAtTime(.8,now+.03)
        source.connect(gain);gain.connect(context.destination)
        clock=()=>context.currentTime
        source.onended=()=>{if(version===request){show(1,true,api.reduced);stop()}}
        source.start(now,at*seconds)
      }catch{
        if(api.signal.aborted||version!==request)return
        silent=true;source=null;clock=()=>Date.now()/1000
        transportState()
      }
    }
    begin=clock()-at*seconds
    still=-1
    frame=api.frame(()=>{
      show((clock()-begin)/seconds,true,api.reduced)
      if(at>=1)stop()
    })
  }
  api.on(toggle,'click',()=>active?stop():start())
  const sample=e=>{
    const rect=strip.getBoundingClientRect()
    return clamp((e.clientX-rect.left)/Math.max(1,rect.width))
  }
  api.on(strip,'pointerdown',e=>{
    if(e.button||!e.isPrimary||held)return
    held={id:e.pointerId,resume:active,from:at}
    api.stop();stop();strip.setPointerCapture(e.pointerId)
    show(sample(e))
  })
  api.on(strip,'pointermove',e=>{if(held?.id===e.pointerId)show(sample(e))})
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(strip,name,e=>{
    if(held?.id!==e.pointerId)return
    const {resume,from}=held
    held=null
    show(name==='pointerup'?sample(e):from)
    if(resume&&at<1)start()
    else transportState()
  })
  api.on(strip,'keydown',e=>{
    const step=(e.shiftKey?4:1)/seconds
    const q={ArrowRight:at+step,ArrowUp:at+step,ArrowLeft:at-step,ArrowDown:at-step,Home:0,End:1}[e.key]
    if(q==null)return
    e.preventDefault()
    const resume=active
    api.stop();stop();show(q)
    if(resume&&at<1)start()
    else transportState()
  })
  for(const name of ['pointerdown','keydown'])api.on(host,name,()=>{api.stop();stop()},true)
  api.on(host,'select',e=>{
    stop()
    show(e.detail?.index===0?.23:.79,false)
    transportState()
  })
  function seek(t){
    if(active)stop()
    show(t)
    transportState()
  }
  seek(0)
  return {seek,play(){stop();api.tween(p.duration,seek)},destroy(){stop();context?.close().catch(()=>{})}}
}
