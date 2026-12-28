export const meta={
  id:'weather-chimes',title:'Weather chimes',kind:'component',
  tags:['sound sculpture','chord','metal'],
  use:'Arrange a short wind-chime phrase by damping or releasing each suspended bar.',
  interaction:'Toggle bars with a click or Space. Sweep runs a silent pass. Listen plays the selected pitches once and changes to Mute.',
  ratio:1.55,
  defaults:{paper:'#d1c5f9',ink:'#251b46',accent:'#e04532',font:'DM Sans, Arial, sans-serif',
    pitches:[55,62,59,64,69,67,74],duration:4150}
}
export function mount(root,p,api){
  api.css(`
    .mobile{position:absolute;inset:0;isolation:isolate;
      background:linear-gradient(112deg,color-mix(in srgb,var(--paper),white 51%),var(--paper) 50%,color-mix(in srgb,var(--paper),var(--ink) 13%))}
    .mobile button{padding:0;border:0;background:none;cursor:pointer;line-height:1;font-family:var(--font)}
    .mobile button:focus-visible{outline:2px solid var(--ink);outline-offset:-1px}
    .arm{position:absolute;top:-3%;width:13%;transform-origin:50% 0;left:var(--x);height:var(--l);will-change:transform}
    .arm::before{content:'';position:absolute;left:49%;width:max(.13cqw,1px);background:var(--ink);top:0;height:calc(var(--drop) + 10%)}
    .pendant{position:absolute;inset:var(--drop) 16% 0;transform-origin:50% 6%;transform:rotate(var(--lean));color:var(--ink);
      --alloy:color-mix(in srgb,var(--paper),var(--ink) 9%);
      --dark:var(--ink);--pale:color-mix(in srgb,var(--paper),white 72%);
      --glint:color-mix(in srgb,var(--alloy),white 55%)}
    .arm[aria-pressed=true] .pendant{
      --alloy:var(--accent);--pale:color-mix(in srgb,var(--accent),white 74%);
      --dark:color-mix(in srgb,var(--accent),var(--ink) 74%);
      --glint:color-mix(in srgb,var(--alloy),white 41%)}
    .tube{position:absolute;inset:0;border-radius:49% 49% 0 0 / 1.7% 1.7% 0 0;
      background:linear-gradient(90deg,
      var(--dark) 0%,var(--alloy) 4%,var(--glint) 7%,var(--pale) 10%,var(--glint) 17%,var(--alloy) 29%,
      color-mix(in srgb,var(--alloy),var(--dark) 43%) 42%,var(--dark) 47%,var(--alloy) 47.8%,var(--pale) 48.5%,
      var(--glint) 51%,var(--alloy) 59%,var(--dark) 86%,var(--glint) 95%,var(--dark) 99.3%,var(--pale));
      clip-path:polygon(0 0,100% 0,100% calc(100% - 3.6cqw),0 100%)}
    .tube::before{content:'';position:absolute;inset:0;
      background:linear-gradient(165deg,transparent 11%,var(--pale) 28%,transparent 29% 56%,var(--dark) 76%,transparent 77%);opacity:.28}
    .tube::after{content:'';position:absolute;inset:73% 0 16%;
      background:repeating-linear-gradient(0deg,transparent 0 .45cqh,var(--dark) .48cqh .66cqh);opacity:.56}
    .end{position:absolute;left:0;bottom:1.7cqw;width:100%;height:1.4cqw;border-radius:100%;
      background:linear-gradient(96deg,var(--dark) 48%,var(--alloy));transform:skewY(-22deg) translateY(50%);box-shadow:inset 0 -.16cqw var(--pale)}
    .knot{position:absolute;top:3%;left:40%;width:20%;aspect-ratio:1;border-radius:50%;
      background:var(--ink);box-shadow:0 .2cqw .04cqw var(--pale)}
    .knot::after{content:'';position:absolute;width:18%;left:40%;bottom:52%;height:calc(1cqw + 3.4cqh);
      background:linear-gradient(90deg,var(--ink) 60%,var(--pale))}
    .note{position:absolute;top:calc(100% + 1.65cqh);left:0;right:0;font-size:min(3.35cqw,4.6cqh);font-weight:550;letter-spacing:-.07em}
    .note sub{font-size:.54em;vertical-align:-.17em;letter-spacing:0}
    .arm[aria-pressed=false] .note{text-decoration:line-through;text-decoration-thickness:.07em;opacity:.62}
    .arm:hover .note,.arm.struck .note{font-weight:900}
    .arm.struck .pendant,.arm:hover .pendant{filter:brightness(1.19)}
    .arm.struck .note{text-decoration:underline;text-underline-offset:.18em}
    .actions{position:absolute;display:flex;align-items:center;gap:4.7cqw;right:6.3%;bottom:7%}
    .actions button{display:flex;align-items:center;gap:.45em;font-size:min(3.15cqw,5.5cqh);letter-spacing:-.055em;font-weight:600;min-height:8cqh;padding:.12em .22em}
    .actions button:hover{text-decoration:underline;text-underline-offset:.2em}
    .actions button:disabled{opacity:.42;cursor:default}
    .actions button:focus-visible{outline-offset:2px}
    .actions svg{width:1.35em;height:1.35em}
    @container(max-aspect-ratio:1/1){
      .actions{gap:9cqw;right:auto;left:50%;transform:translateX(-50%);bottom:4%}
      .actions button{font-size:5.7cqw}
      .note{font-size:5.2cqw}
      .arm{height:calc(var(--l)*.88)}
      .pendant{left:10%;right:10%}
      .end{bottom:2.1cqw}
    }
    @container(min-aspect-ratio:5/2){.end{height:1.15cqw}.tube::after{inset:56% 0 33%}}
  `)
  const mobile=api.el('div',{class:'mobile'},root)
  const pitches=meta.defaults.pitches.map((m,i)=>{
    const v=p.pitches?.[i]
    return Number.isInteger(v)&&v>=43&&v<=81?v:m
  })
  const duration=Math.min(9000,Math.max(2400,+p.duration||4150))
  const names=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
  const active=[true,false,true,true,false,true,false]
  let playing=null
  const arms=pitches.map((m,i)=>{
    const name=names[m%12],octave=Math.floor(m/12)-1
    const arm=api.el('button',{class:'arm',type:'button','aria-pressed':active[i],
      'aria-label':'Chime '+name+octave},mobile)
    arm.style.setProperty('--x',(4+i*13)+'%')
    arm.style.setProperty('--l',[83,66,74,63,45,56,40][i]+'%')
    arm.style.setProperty('--drop',[16,23,30,11,26,37,19][i]+'%')
    arm.style.setProperty('--lean',[-1.45,1.08,-1.7,-.85,2.1,.95,2.3][i]+'deg')
    const bell=api.el('span',{class:'pendant','aria-hidden':'true'},arm)
    for(const cls of ['tube','end','knot'])api.el('span',{class:cls},bell)
    const note=api.el('span',{class:'note'},bell,name)
    api.el('sub',{},note,octave)
    api.on(arm,'click',()=>{
      api.stop();mute()
      active[i]=!active[i]
      arm.setAttribute('aria-pressed',active[i])
      listen.disabled=brush.disabled=!active.includes(true)
      resetAll()
      api.tween(880,t=>strike(i,t))
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i,enabled:active[i]},bubbles:true,composed:true}))
    })
    api.on(arm,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      arms[(i+(e.key==='ArrowRight'?1:6))%7].focus({preventScroll:true})
    })
    return arm
  })
  const actions=api.el('div',{class:'actions'},mobile)
  const brush=api.el('button',{type:'button','aria-label':'Sweep the chimes silently'},actions)
  const wind=api.svg('svg',{viewBox:'0 0 32 32','aria-hidden':'true'},brush)
  api.svg('path',{d:'M3 11H16a4 4 0 1 0-4-4M0 16H26a4 4 0 1 0-4-4M6 21H19a4 4 0 1 1-4 4',fill:'none',stroke:'currentColor','stroke-width':2.2},wind)
  api.el('span',{},brush,'Sweep')
  const listen=api.el('button',{type:'button'},actions)
  const sound=api.svg('svg',{viewBox:'0 0 32 32','aria-hidden':'true'},listen)
  api.svg('path',{d:'M2 12H8L16 5V27L8 20H2Z',fill:'currentColor'},sound)
  const signal=api.svg('path',{stroke:'currentColor','stroke-width':2.4,fill:'none'},sound)
  const name=api.el('span',{},listen)
  function label(on){
    name.textContent=on?'Mute':'Listen'
    listen.setAttribute('aria-label',on?'Mute and stop playback':'Listen to the selected chimes once')
    signal.setAttribute('d',on?'M20 11L30 21M20 21L30 11':'M20 10Q26 16 20 22M25 6Q35 16 25 26')
  }
  label(false)
  const Audio=root.ownerDocument.defaultView?.AudioContext
  if(!Audio)listen.remove()
  function sequence(){
    const ids=[0,2,1,3,5,4,6,5,4,3,2,1,0].filter(i=>active[i])
    return ids.map((i,k)=>({i,at:.02+.69*k/Math.max(1,ids.length-1)}))
  }
  function strike(i,u){
    const t=Math.max(0,Math.min(1,u))
    const angle=Math.sin(t*9.5)*(1-t)**2*3.1
    arms[i].style.transform='rotate('+angle+'deg)'
    arms[i].classList.toggle('struck',t<.29&&t>0)
  }
  function resetAll(){arms.forEach((_,i)=>strike(i,1))}
  function draw(t,events){
    const ages=pitches.map(()=>1)
    for(const {i,at} of events)if(t>=at)ages[i]=(t-at)/.29
    ages.forEach((u,i)=>strike(i,u))
  }
  function mute(){
    const session=playing
    if(!session)return
    playing=null
    label(false)
    session.gain?.disconnect()
    session.ctx?.close().catch(()=>{})
  }
  function play(){
    mute()
    const events=sequence()
    api.tween(duration,t=>draw(t,events))
  }
  api.on(brush,'click',play)
  api.on(listen,'click',async e=>{
    if(!e.isTrusted||!Audio)return
    api.stop();resetAll()
    if(playing){mute();return}
    const session={}
    playing=session
    label(true)
    try{
      const ctx=session.ctx=new Audio()
      await ctx.resume()
      if(session!==playing||api.signal.aborted)return
      const gain=session.gain=ctx.createGain()
      gain.gain.value=.066
      gain.connect(ctx.destination)
      const events=sequence()
      const origin=ctx.currentTime+.012
      let tail
      for(const {i,at} of events){
        const start=origin+at*duration/1000
        for(const [partial,level,decay] of [[1,1,.28],[2.756,.18,.14],[4.13,.052,.062]]){
          const osc=ctx.createOscillator(),v=ctx.createGain()
          osc.frequency.value=440*2**((pitches[i]-69)/12)*partial
          v.gain.setValueAtTime(.00001,start)
          v.gain.exponentialRampToValueAtTime(level,start+.009)
          v.gain.exponentialRampToValueAtTime(.00001,start+decay*duration/1000)
          osc.connect(v);v.connect(gain);osc.start(start);osc.stop(start+decay*duration/1000+.01)
          if(partial===1)tail=osc
        }
      }
      if(!tail){mute();return}
      tail.onended=()=>{if(session===playing)mute()}
      api.tween(duration,t=>draw(t,events))
    }catch{
      if(session===playing){mute();listen.remove();play()}
    }
  })
  return {seek(t){mute();draw(t,sequence())},play,destroy:mute}
}
