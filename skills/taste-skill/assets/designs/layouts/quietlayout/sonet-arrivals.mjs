export const meta={
  id:'sonet-arrivals',title:'Sonet • First reflection',kind:'layout',brand:'Sonet',role:'feature',ratio:1.55,
  parts:['echo-portico'],tags:['audio','acoustics','room modelling','delay'],
  use:'Compare the arrival of a short click along two paths in an 18 by 14 metre room. The plot and the audio use the same synthetic pulse and propagation times.',
  interaction:'Place the source on the floor or use the arrow keys. Press Listen to play the paths. Switch off either path to isolate the other.',
  defaults:{brandName:'Sonet',paper:'#eef1ef',ink:'#182624',accent:'#d83b28',font:'"Archivo",Arial,sans-serif',source:[3.5,9.5],microphone:[14,8],duration:4500}
}

const constrain=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
function point(value,fallback){
  return fallback.map((n,i)=>constrain(Number.isFinite(value?.[i])?value[i]:n,1,i?13:17))
}
// A short struck tone. Time is in milliseconds, relative to each arrival.
function pulse(t){
  if(t<0||t>=8)return 0
  return (Math.sin(t*4.3)+.36*Math.sin(t*9.1))*Math.exp(-t*.52)*(1-t/8)
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .studio{position:absolute;inset:0;--u:min(1cqw,1.56cqh);font-variant-numeric:tabular-nums}
    .name{position:absolute;z-index:1;pointer-events:none;top:7%;left:5.7%;display:flex;align-items:center;font-size:calc(4.5 * var(--u));font-weight:690;letter-spacing:-.073em;gap:.22em;line-height:1}
    .name svg{width:1.07em;height:.9em}
    .room{position:absolute;left:50%;top:1.8%;transform:translateX(-50%);width:min(73cqw,116cqh);height:68%}
    .audition{position:absolute;right:5.7%;top:8%;font-size:calc(1.47 * var(--u));display:flex;align-items:center;justify-content:center;gap:.46em;border-radius:4em;background:var(--ink);color:var(--paper);padding:.8em 1.24em;letter-spacing:-.03em;min-width:7em}
    .audition svg{width:.9em;height:.9em}
    .audition:hover,.audition[aria-pressed=true]{background:var(--accent)}
    .audition:focus-visible{outline-color:var(--accent)}
    button{border:0;cursor:pointer;background:none;padding:0;font:inherit;font-weight:600}
    .readout{position:absolute;inset:71.5% 6% 3.8%}
    .readout svg{display:block;width:100%;height:100%;overflow:visible}
    .legend{display:flex;align-items:center;justify-content:center;gap:calc(3.35 * var(--u));height:25%;font-size:calc(1.53 * var(--u));letter-spacing:-.025em}
    .stem{display:flex;align-items:center;gap:.5em;letter-spacing:inherit;padding:.45em 0;white-space:nowrap;line-height:1.1}
    .stem b{font-weight:520;display:inline-block;min-width:4.7em;text-align:left}
    .stem::before{content:'';display:block;width:.64em;height:.64em;background:currentColor;border-radius:50%;border:1.5px solid currentColor;flex:none}
    .stem:last-child{color:var(--accent)}
    .stem[aria-pressed=false]::before{background:none}
    .stem[aria-pressed=false] b{text-decoration:line-through;opacity:.65}
    .stem:hover span{text-decoration:underline;text-underline-offset:.18em}
    .wave{height:75%;width:100%;position:relative}
    .wave text{font:500 12px var(--font);letter-spacing:-.03em}
    @container(max-aspect-ratio:6/5){
      .room{top:12%;width:88%;height:55%}
      .name{font-size:5.8cqw;top:5%}
      .audition{top:5%;font-size:2.14cqw}
      .legend{font-size:2cqw}
    }
    @container(max-aspect-ratio:4/5){
      .name{font-size:min(9.8cqw,6.2cqh);left:6.4%;top:6.5%}
      .audition{font-size:min(3.65cqw,2.4cqh);right:6.4%;top:6.4%;padding:1em 1.1em}
      .room{width:103%;top:17%;height:47%}
      .readout{inset:67% 7% 5%}
      .legend{justify-content:space-between;font-size:min(3.9cqw,2.53cqh);height:37%;gap:0}
      .stem{display:grid;grid-template-columns:auto 1fr;gap:.38em .44em;align-items:center;text-align:left}
      .stem b{grid-column:2;font-size:1.21em;letter-spacing:-.048em}
      .wave{height:63%}
    }
  `)
  const studio=api.el('div',{class:'studio'},root)
  const brand=api.el('div',{class:'name'},studio)
  const glyph=api.svg('svg',{viewBox:'0 0 52 48',fill:'none',stroke:'currentColor','stroke-width':5.4,'stroke-linecap':'round','aria-hidden':true},brand)
  for(const [i,n] of [5,12,20,7,14,9,3].entries()){
    api.svg('path',{d:'M'+(3.5+7.5*i)+' '+(24-n)+'v'+n*2,stroke:i===2?'var(--accent)':null},glyph)
  }
  api.el('span',{},brand,brandName)
  if(brandName!==meta.brand){
    // Leave the pitched roof clear on desktop, and the Listen control on mobile.
    brand.style.width='max-content'
    brand.style.whiteSpace='nowrap'
    function fitName(){
      brand.style.fontSize=''
      brand.style.height=''
      const w=studio.clientWidth,h=studio.clientHeight
      const limit=w*(w>1.2*h?.225:.555)
      const natural=brand.offsetWidth
      if(limit>0&&natural>limit){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(brand).fontSize)
        brand.style.height=size+'px'
        brand.style.fontSize=size*limit/natural+'px'
      }
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const start=point(p.source,meta.defaults.source),end=point(p.microphone,meta.defaults.microphone)
  const room=api.el('div',{class:'room'},studio)
  const child=api.part('echo-portico',room,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,source:start,microphone:end})
  const readout=api.el('div',{class:'readout'},studio)
  const legend=api.el('div',{class:'legend',role:'group','aria-label':'Paths to hear'},readout)
  const wave=api.el('div',{class:'wave'},readout)
  const graph=api.svg('svg',{fill:'none','aria-hidden':true},wave)
  const scale=api.svg('g',{stroke:'var(--ink)'},graph)
  const lanes=['Direct','Reflection'].map((name,i)=>{
    const button=api.el('button',{class:'stem',type:'button','aria-pressed':true},legend)
    api.el('span',{},button,name)
    const stamp=api.el('b',{},button)
    const curve=api.svg('path',{stroke:i?'var(--accent)':'var(--ink)','stroke-linejoin':'round','stroke-linecap':'round'},graph)
    api.on(button,'click',()=>{
      stopSound()
      const current=lanes[i]
      current.active=!current.active
      if(!lanes.some(r=>r.active))lanes[1-i].active=true
      plot(now)
    })
    return {button,stamp,curve,ms:0,gain:i?.69:1,active:true}
  })
  const cursor=api.svg('line',{stroke:'var(--ink)',opacity:0,'stroke-width':1},graph)
  const listen=api.el('button',{class:'audition',type:'button','aria-pressed':false},studio)
  const glyphPlay=api.svg('svg',{viewBox:'0 0 20 20',fill:'currentColor','aria-hidden':true},listen)
  const state=api.svg('path',{d:'M4 1 19 10 4 19Z'},glyphPlay)
  const title=api.el('span',{},listen,'Listen')
  let now=start,w=1,h=1,sound=null,audio=null,run=0
  function plot(pos){
    now=pos
    // A mirror microphone across the rear wall gives the full reflected distance.
    lanes.forEach(({button,stamp,curve,gain,active},i)=>{
      const ms=Math.hypot(end[0]-pos[0],end[1]*(i?-1:1)-pos[1])*1000/343
      lanes[i].ms=ms
      button.setAttribute('aria-pressed',String(active))
      stamp.textContent=ms.toFixed(1)+' ms'
      curve.setAttribute('transform','translate('+(w*ms/100)+' 0)')
      curve.setAttribute('opacity',active?1:.13)
    })
  }
  function dimensions(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    graph.setAttribute('viewBox','0 0 '+w+' '+h)
    const baseline=h*.4,size=Math.min(w*.037,h*.106)
    scale.replaceChildren()
    const line=(d,opacity)=>api.svg('path',{d,opacity},scale)
    line('M0 '+baseline+'H'+w,.38)
    const step=w<530?20:10
    for(let i=0;i<=100;i+=2){
      const x=w*i/100
      line('M'+x+' '+(baseline-(i%step?h*.025:h*.19))+'V'+(baseline+(i%step?h*.025:h*.19)),i%step?.24:.19)
      if(i%step)continue
      const t=api.svg('text',{x,y:h*.87,fill:'var(--ink)',stroke:'none',opacity:.68,'text-anchor':i===0?'start':i===100?'end':'middle'},scale,i+(i===100?' ms':''))
      t.style.fontSize=size+'px'
    }
    lanes.forEach(({curve,gain})=>{
      const points=[]
      for(let i=0;i<=240;i++){
        const t=i/30
        points.push((i?'L':'M')+(w*t/100).toFixed(2)+' '+(baseline-pulse(t)*gain*h*.38).toFixed(2))
      }
      curve.setAttribute('d',points.join(''))
      curve.setAttribute('stroke-width',Math.max(1.4,Math.min(3,w*.0025)))
    })
    cursor.setAttribute('y1',0);cursor.setAttribute('y2',h*.74)
    plot(now)
  }
  function stopSound(){
    run++
    if(sound){
      sound.onended=null
      try{sound.stop()}catch{}
      sound.disconnect()
      sound=null
    }
    state.setAttribute('d','M4 1 19 10 4 19Z')
    title.textContent='Listen'
    listen.setAttribute('aria-pressed','false')
    cursor.setAttribute('opacity',0)
  }
  async function audition(){
    api.stop()
    if(sound){stopSound();return}
    const id=++run
    try{
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext
      audio??=new Context()
      if(audio.state!=='running')await audio.resume()
      if(id!==run||api.signal.aborted)return
      const rate=audio.sampleRate
      const buffer=audio.createBuffer(1,Math.ceil(rate*1.6),rate)
      const pcm=buffer.getChannelData(0)
      for(const path of lanes.filter(lane=>lane.active)){
        for(const beat of [0,525,1050]){
          const offset=Math.round((path.ms+beat)*rate/1000)
          for(let n=0;n<rate*.008;n++)pcm[offset+n]+=.145*path.gain*pulse(n*1000/rate)
        }
      }
      sound=audio.createBufferSource()
      sound.buffer=buffer
      sound.connect(audio.destination)
      sound.onended=()=>{if(id===run)stopSound()}
      state.setAttribute('d','M3 3H17V17H3Z')
      title.textContent='Stop'
      listen.setAttribute('aria-pressed','true')
      sound.start()
      if(!api.reduced)api.tween(1575,t=>{
        if(id!==run)return
        const elapsed=(t*1575)%525
        const x=elapsed/100*w
        cursor.setAttribute('x1',x);cursor.setAttribute('x2',x)
        cursor.setAttribute('opacity',elapsed<100&&t<1?.75:0)
      })
    }catch{
      stopSound()
      title.textContent='Retry audio'
      listen.title='Audio is unavailable in this preview'
    }
  }
  api.resize(()=>dimensions(wave.clientWidth,wave.clientHeight))
  api.on(room,'select',e=>{if(e.detail?.position)plot(e.detail.position)})
  for(const type of ['pointerdown','keydown'])api.on(room,type,()=>{api.stop();stopSound()})
  api.on(listen,'click',audition)
  function seek(t){
    if(sound)stopSound()
    const k=.5-.5*Math.cos(t*Math.PI)
    plot(start.map((n,i)=>n+([12,3][i]-n)*k))
    child.seek(t)
  }
  return {seek,play(){stopSound();api.tween(p.duration,seek)},destroy(){stopSound();audio?.close?.().catch(()=>{})}}
}
