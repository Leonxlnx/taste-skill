export const meta={
  id:'mouth-drums',title:'Mouth drums',kind:'component',
  tags:['beat','typography','percussion'],
  use:'Edit and perform a nine-hit percussion phrase with three drum sounds and a rest.',
  interaction:'Click a word or press Space to change the hit. Watch runs one silent pass. Hear plays the rhythm once and becomes Mute.',
  ratio:1.55,
  defaults:{paper:'#39169e',ink:'#ffeed8',accent:'#d8ff31',font:'Anton, Impact, sans-serif',
    hits:['DUM','KA','TSS'],pattern:[0,2,1,1,3,0,2,2,1],duration:3150}
}
export function mount(root,p,api){
  api.css(`
    .beat-sheet{position:absolute;inset:7% 7%;transform:rotate(-3.5deg) skew(-7deg);isolation:isolate}
    .beat-sheet button{border:0;background:none;color:var(--ink);margin:0;padding:0;cursor:pointer;font:inherit}
    .beat-sheet button:focus-visible{outline:2px solid var(--ink);outline-offset:1px}
    .beat-sheet .hit{position:absolute;overflow:visible;transform-origin:50% 70%;isolation:isolate}
    .beat-sheet svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
    .beat-sheet text{font:400 100px var(--font);fill:currentColor}
    .hit:hover{color:var(--accent)}
    .hit[data-now]{z-index:2;color:var(--paper)}
    .hit[data-now] .print{position:absolute;inset:8% 7%;width:86%;height:84%;transform:rotate(5deg)}
    .hit[data-now]:hover .burst{fill:var(--ink)}
    .hit .burst{position:absolute;inset:-25% -18%;width:136%;height:150%;display:none;z-index:-1;fill:var(--accent)}
    .hit[data-now] .burst{display:block}
    .beat-sheet .marks{position:absolute;right:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:2%;transform:skew(7deg) rotate(3.5deg)}
    .marks button{height:44%;font-family:var(--font);display:flex;align-items:center;justify-content:flex-start;gap:.28em;font-size:min(4cqw,6.6cqh);line-height:1;letter-spacing:-.02em}
    .marks button:hover{color:var(--accent)}
    .marks button svg{height:.93em;width:1em}
    @container(max-aspect-ratio:1/1){
      .beat-sheet{inset:5% 10%;transform:rotate(-2.8deg) skew(-2deg)}
      .marks button{font-size:min(8.35cqw,6.6cqh)}
      .beat-sheet .marks{transform:skew(2deg) rotate(2.8deg)}
    }
  `)
  const sheet=api.el('div',{class:'beat-sheet',role:'group','aria-label':'Nine beat phrase'},root)
  const pattern=meta.defaults.pattern.map((v,i)=>[0,1,2,3].includes(p.pattern?.[i])?p.pattern[i]:v)
  const words=meta.defaults.hits.map((v,i)=>String(p.hits?.[i]||v).slice(0,20)).concat('—')
  const duration=Math.max(1500,Math.min(7200,+p.duration||3150))
  const metrics=root.ownerDocument.createElement('canvas').getContext('2d')
  let boxes=[],narrow=false,selected=1,session=null
  function measure(){
    metrics.font='400 100px '+p.font
    boxes=words.map(word=>{
      const m=metrics.measureText(word)
      if(!Number.isFinite(m.actualBoundingBoxLeft))return '0 -85 '+Math.max(m.width,1)+' 88'
      const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
      return [-m.actualBoundingBoxLeft,-m.actualBoundingBoxAscent,Math.max(1,width),Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)].join(' ')
    })
  }
  measure()
  let shape=''
  for(let i=0;i<48;i++){
    const a=2*Math.PI*i/48,rad=i%2 ? .72+.055*Math.sin(i*12.7) : .92+.094*Math.cos(i*3.5)
    shape+=(i?'L':'M')+(50+49*Math.cos(a)*rad)+' '+(50+49*Math.sin(a)*rad)
  }
  const keys=pattern.map((v,i)=>{
    const button=api.el('button',{class:'hit',type:'button'},sheet)
    const blast=api.svg('svg',{class:'burst',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'},button)
    api.svg('path',{d:shape+'Z'},blast)
    const print=api.svg('svg',{class:'print',preserveAspectRatio:'none','aria-hidden':'true'},button)
    const text=api.svg('text',{x:0,y:0},print)
    const rest=api.svg('path',{d:'M0 39H100V61H0Z',fill:'currentColor'},print)
    api.on(button,'click',()=>edit(i,1))
    api.on(button,'keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        keys[(i+(e.key==='ArrowRight'?1:8))%9].button.focus({preventScroll:true})
      }else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();edit(i,e.key==='ArrowUp'?1:-1)
      }
    })
    return {button,print,text,rest}
  })
  const commands=api.el('div',{class:'marks'},sheet)
  function action(d,copy,label){
    const button=api.el('button',{type:'button','aria-label':label},commands)
    const icon=api.svg('svg',{viewBox:'0 0 36 36','aria-hidden':'true'},button)
    const path=api.svg('path',{d,fill:'currentColor','fill-rule':'evenodd'},icon)
    const title=api.el('span',{},button,copy)
    return {button,path,title}
  }
  const watch=action('M0 18Q18 -8 36 18Q18 44 0 18M10 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M14 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0','Watch','Watch the rhythm silently')
  const horn='M2 12H9L19 4V32L9 24H2ZM22 10Q32 18 22 26L25 28Q37 18 25 8Z'
  const listen=action(horn,'Hear','Hear the rhythm once')
  const Audio=root.ownerDocument.defaultView?.AudioContext
  if(!Audio)listen.button.remove()
  function compose(){
    const rows=narrow?[[0,1],[2,3],[4,5],[6,7],[8]]:[[0,1,2],[3,4,5],[6,7,8]]
    rows.forEach((row,r)=>{
      const last=r===rows.length-1,span=last?(narrow?53:76):100
      const weights=row.map(i=>[1.68,1.07,1.24,.6][pattern[i]]*[1,.72,1.07,.91,.86,1.37,.78,.92,1.02][i])
      const sum=weights.reduce((a,b)=>a+b,0)
      let x=0
      row.forEach((i,j)=>{
        const v=pattern[i],w=span*weights[j]/sum
        const {button,print,text,rest}=keys[i]
        Object.assign(button.style,{left:(x+1.12)+'%',top:(r+.064)*100/rows.length+'%',
          width:Math.max(.5,w-2.24)+'%',height:87.2/rows.length+'%'})
        print.setAttribute('viewBox',v===3?'0 0 100 100':boxes[v])
        text.textContent=v===3?'':words[v]
        rest.setAttribute('display',v===3?'inline':'none')
        button.setAttribute('aria-label','Beat '+(i+1)+', '+(v===3?'rest':words[v])+'. Change sound')
        x+=w
      })
    })
    commands.style.width=narrow?'42%':'20.8%'
    commands.style.height=100/rows.length+'%'
  }
  api.resize((w,h)=>{narrow=w<=h;compose()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted){measure();compose()}})
  function show(i,amount=0){
    keys[selected].button.removeAttribute('data-now')
    keys[selected].button.style.transform=''
    selected=i
    const key=keys[i].button
    key.setAttribute('data-now','')
    key.style.transform='scale('+(1+.1*amount)+','+(1-.14*amount)+')'
  }
  show(1)
  function edit(i,delta){
    api.stop();mute()
    pattern[i]=(pattern[i]+delta+4)%4
    compose()
    api.tween(310,t=>show(i,Math.sin(t*Math.PI)*(1-t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,hit:pattern[i]},bubbles:true,composed:true}))
  }
  function animate(t){
    const k=9*t,i=Math.min(8,Math.floor(k)),u=k-i
    show(i,Math.sin(Math.PI*u)*Math.exp(-4*u)*2.6)
  }
  function mute(){
    const live=session
    if(!live)return
    session=null
    live.out?.disconnect()
    live.ctx?.close().catch(()=>{})
    listen.title.textContent='Hear'
    listen.path.setAttribute('d',horn)
    listen.button.setAttribute('aria-label','Hear the rhythm once')
  }
  function play(){mute();api.tween(duration,animate)}
  api.on(watch.button,'click',play)
  api.on(listen.button,'click',async e=>{
    if(!e.isTrusted||!Audio)return
    if(session){api.stop();mute();return}
    const live={}
    session=live
    listen.title.textContent='Mute'
    listen.path.setAttribute('d','M6 6H30V30H6Z')
    listen.button.setAttribute('aria-label','Mute and stop playback')
    api.stop()
    try{
      const ctx=live.ctx=new Audio()
      await ctx.resume()
      if(session!==live||api.signal.aborted)return
      const out=live.out=ctx.createGain()
      out.gain.value=.12;out.connect(ctx.destination)
      const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.19),ctx.sampleRate)
      const samples=noise.getChannelData(0)
      let seed=9037
      for(let j=0;j<samples.length;j++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        samples[j]=seed/2147483648-1
      }
      const begin=ctx.currentTime+.012
      pattern.forEach((v,i)=>{
        if(v===3)return
        const when=begin+duration*i/9000
        const length=[.244,.096,.137][v]
        const voice=ctx.createGain()
        voice.gain.setValueAtTime(.0001,when)
        voice.gain.exponentialRampToValueAtTime([1,.7,.56][v],when+.004)
        voice.gain.exponentialRampToValueAtTime(.0001,when+length)
        voice.connect(out)
        if(v!==2){
          const osc=ctx.createOscillator()
          osc.type=v===0?'sine':'triangle'
          osc.frequency.setValueAtTime(v===0?157:490,when)
          osc.frequency.exponentialRampToValueAtTime(v===0?52:230,when+length*.41)
          osc.connect(voice);osc.start(when);osc.stop(when+length)
        }
        if(v!==0){
          const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
          src.buffer=noise
          filter.type=v===1?'bandpass':'highpass'
          filter.frequency.value=v===1?1840:5600
          src.connect(filter);filter.connect(voice);src.start(when);src.stop(when+length)
        }
      })
      // A silent, finite buffer also covers a phrase ending in rests.
      const clock=ctx.createBufferSource()
      clock.buffer=ctx.createBuffer(1,2,ctx.sampleRate)
      clock.loop=true;clock.connect(out)
      clock.onended=()=>{if(session===live)mute()}
      clock.start(begin);clock.stop(begin+duration/1000+.075)
      api.tween(duration,animate)
    }catch{
      if(session===live){mute();listen.button.remove();play()}
    }
  })
  return {seek(t){mute();animate(t)},play,destroy:mute}
}
