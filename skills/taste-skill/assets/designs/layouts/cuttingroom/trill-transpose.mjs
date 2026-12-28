export const meta={
  id:'trill-transpose',title:'Trill · A key for the wren',kind:'layout',brand:'Trill',role:'feature',
  parts:['porchlight-score'],ratio:1.55,
  use:'Try the same melody in eight keys. Hear the transposed notes or pick them out on a working piano.',
  interaction:'Pull the staff up or down or pick a key below it. Hear plays both bars. Click the piano or use the arrow keys and Space to play individual notes.',
  tags:['piano','sheet music','transposition','audio','notation'],
  defaults:{brandName:'Trill',paper:'#ffdfec',ink:'#37152d',accent:'#ba1744',font:'Newsreader, Georgia, serif',
    brand:'Trill',key:'F',lyrics:['When','the','wren','comes','back','in','May.'],duration:4600}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const displayName=brandName===meta.brand?p.brand:brandName
  api.css(`
    .song{position:absolute;inset:0;--span:min(86cqw,135cqh);--floor:25%;--width:18;
      --ivory:color-mix(in srgb,#fffcfa 75%,var(--paper));--ebony:color-mix(in srgb,var(--ink) 35%,#0d0a11)}
    header{position:absolute;inset:3.5% 0 auto;margin:auto;width:calc(var(--span)*.92);height:17%;
      display:flex;align-items:center;justify-content:space-between}
    .name{display:flex;align-items:center;min-width:0;max-width:62%;font-size:min(9.2cqw,14cqh);line-height:1;
      font-weight:580;letter-spacing:-.08em}
    .name svg{width:1.13em;height:1.01em;flex:none;margin-right:.05em;margin-top:-.14em}
    .name span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:.07em .12em 0 0}
    button{border:0;cursor:pointer;background:none;padding:0}
    .hear{flex:none;display:flex;align-items:center;justify-content:flex-end;gap:.45em;font-size:min(3.35cqw,5.3cqh);
      letter-spacing:-.046em;color:var(--accent);font-weight:550;min-height:min(44px,13cqh)}
    .hear svg{width:1.16em;height:1.16em;flex:none;overflow:visible}
    .hear span{padding-top:.13em}
    .hear:hover span{text-decoration:underline;text-underline-offset:.14em;text-decoration-thickness:.045em}
    .score{position:absolute;left:50%;transform:translateX(-50%);top:18.5%;width:var(--span);height:54%}
    .piano{position:absolute;inset:auto 0 0;height:var(--floor);background:var(--ebony);
      border-top:max(2px,.66cqh) solid var(--accent);box-shadow:0 -.18cqh .11cqh #32172242}
    .piano:after{content:'';position:absolute;inset:0 0 auto;height:13%;pointer-events:none;
      background:linear-gradient(#2c192599 0%,#2c192514 50%,transparent 100%)}
    .tone{position:absolute;top:0;width:calc(100% / var(--width));left:calc(var(--x)*100%/var(--width));
      height:100%;border-radius:0 0 .4cqmin .4cqmin;background:
      linear-gradient(90deg, #28122131,transparent 4%,transparent 91%,#fff8 98%,#27132173 100%),
      linear-gradient(163deg,#0000000c,transparent 58%),var(--ivory);
      box-shadow:inset 0 -.36cqh .07cqh #29162230,inset 0 -.52cqh .06cqh #ffffff72;
      border-right:clamp(.65px,.16cqmin,2px) solid #251522ba}
    .tone[data-sharp]{height:64%;width:calc(61% / var(--width));transform:translateX(-50%);z-index:1;
      border-radius:0 0 .55cqmin .55cqmin;background:linear-gradient(90deg,#0d0911,#201721 7%,#474049 10%,
        #201921 16%,var(--ebony) 86%,#4a434d 91%,#19131a 95%);
      border:0;border-bottom:1.4cqh solid #100c12;box-shadow:.28cqmin .56cqmin .5cqmin #1e0e1e70,
        inset 0 -.17cqh .08cqh #fff4}
    .tone[data-tonic]{background:linear-gradient(90deg,#0003,transparent 5%,transparent 91%,#fff4 98%),var(--accent)}
    .tone[data-tonic]:after{content:attr(data-tonic);position:absolute;bottom:7%;left:0;right:0;
      font:600 min(2.1cqw,3.8cqh)/1 var(--font);letter-spacing:-.04em;color:var(--paper)}
    .tone[data-sharp][data-tonic]{border-color:color-mix(in srgb,var(--accent),#000)}
    .tone:hover,.tone:focus-visible{filter:brightness(.92)}
    .tone:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .tone[data-sharp]:focus-visible,.tone[data-tonic]:focus-visible{outline-color:var(--paper)}
    .tone[data-playing],.tone:active{background:color-mix(in srgb,var(--accent) 55%,var(--paper));height:98%;
      box-shadow:inset 0 .16cqh 1.4cqmin #30021d69}
    .tone[data-sharp][data-playing],.tone[data-sharp]:active{height:62%;border-bottom-color:var(--accent)}
    @container(max-aspect-ratio:6/5){
      .song{--span:97cqw}
      .score{top:17%;height:56%}
      .name{font-size:11.2cqw}
      .hear{font-size:4.7cqw}
    }
    @container(max-aspect-ratio:4/5){
      .song{--span:min(98cqw,63cqh);--floor:22%;--width:11}
      header{height:13%;top:2%;width:calc(var(--span)*.92)}
      .score{top:15.5%;height:59.5%}
      .name{font-size:min(15cqw,9.3cqh);max-width:53%}
      .hear{font-size:min(6.4cqw,4.2cqh)}
      .tone{left:calc((var(--x) - 2)*100%/var(--width))}
      .tone[data-end]{display:none}
      .tone[data-tonic]:after{font-size:min(4.2cqw,3.6cqh)}
      .tone[data-sharp]{border-bottom-width:.9cqh}
    }
  `)
  const {el,svg,on}=api
  const song=el('section',{class:'song','aria-label':displayName+' transposition study'},root)
  const head=el('header',{},song)
  const logo=el('div',{class:'name'},head)
  const bird=svg('svg',{viewBox:'0 0 142 122','aria-hidden':true},logo)
  // The bird's negative wing doubles as the stem and head of a quaver.
  svg('path',{fill:'var(--accent)',d:'M2 32 Q31 45 53 60 Q58 65 65 57 L81 34 C90 21 107 21 115 31 L138 27 L119 39 C117 73 100 101 69 101 Q37 101 22 74 L4 77 L28 61Z'},bird)
  svg('path',{fill:'var(--paper)',d:'M40 77 C49 64 66 66 68 70 L84 43 Q89 53 83 63 L76 74 Q73 91 55 91 C38 91 35 84 40 77Z'},bird)
  svg('circle',{fill:'var(--paper)',cx:104,cy:35,r:3.3},bird)
  svg('path',{d:'M120 18l7-10M127 21l12-5M55 100l-3 10H42M74 100l2 10H66',
    stroke:'var(--ink)','stroke-width':3.3,fill:'none','stroke-linecap':'round'},bird)
  const lettering=el('span',{},logo,displayName)
  const listen=el('button',{class:'hear',type:'button'},head)
  const disc=svg('svg',{viewBox:'0 0 44 44','aria-hidden':true},listen)
  svg('circle',{cx:22,cy:22,r:21,fill:'currentColor'},disc)
  const transport=svg('path',{fill:'var(--paper)'},disc)
  const caption=el('span',{},listen)
  const page=el('div',{class:'score'},song)
  const score=api.part('porchlight-score',page,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,key:p.key,lyrics:p.lyrics})
  const piano=el('div',{class:'piano',role:'group','aria-label':'Piano keyboard'},song)
  const keys=['C','D♭','D','E♭','E','F','G♭','G']
  const notes=[...keys,'A♭','A','B♭','B']
  const first=Math.max(0,keys.indexOf(p.key))
  const intervals=[0,4,7,9,5,2,0]
  const beats=[1,1,1,1,1,1,2]
  let key=first,tonic,active,last=null,white=0,ctx,wave,headTime=0,follow,frameStop
  const voices=new Map()
  const keyboard=new Map()
  const Context=root.ownerDocument.defaultView?.AudioContext
  const length=Math.max(1.6,Math.min(16,(+p.duration||4600)/1000))
  function describe(){
    caption.textContent=follow?'Stop':(Context?'Hear in ':'Follow in ')+keys[key]
    transport.setAttribute('d',follow?'M15 15H29V29H15Z':'M17 12L33 22 17 32Z')
    listen.setAttribute('aria-label',follow?'Stop the phrase':caption.textContent+' major')
  }
  function mark(midi){
    if(last===midi)return
    keyboard.get(last)?.removeAttribute('data-playing')
    last=midi
    keyboard.get(last)?.setAttribute('data-playing','')
  }
  function indicate(i){
    key=i
    tonic?.removeAttribute('data-tonic')
    tonic=keyboard.get(60+i)
    tonic.setAttribute('data-tonic',keys[i])
    describe()
  }
  // Create audio only for an intentional press on Hear or a piano key.
  function open(){
    if(!Context)return null
    try{
      if(!ctx){
        ctx=new Context()
        wave=ctx.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.26,.15,.043,.018,.009]))
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
      return ctx
    }catch{return null}
  }
  function strike(midi,at,span){
    if(!ctx)return
    const voice=ctx.createOscillator(),gain=ctx.createGain()
    voice.setPeriodicWave(wave)
    voice.frequency.value=440*2**((midi-69)/12)
    gain.gain.setValueAtTime(.0001,at)
    gain.gain.exponentialRampToValueAtTime(.115,at+.013)
    gain.gain.exponentialRampToValueAtTime(.037,at+span*.43)
    gain.gain.exponentialRampToValueAtTime(.0001,at+span+.16)
    voice.connect(gain);gain.connect(ctx.destination)
    voices.set(voice,gain)
    on(voice,'ended',()=>{voices.delete(voice);voice.disconnect();gain.disconnect()},{once:true})
    voice.start(at);voice.stop(at+span+.17)
  }
  function hush(){
    frameStop?.();frameStop=null
    follow=false
    for(const [node,amp] of voices){
      const now=ctx.currentTime
      amp.gain.cancelScheduledValues(now)
      amp.gain.setTargetAtTime(.0001,now,.004)
      node.stop(now+.024)
    }
    voices.clear()
    mark(null);describe()
  }
  function touch(midi){
    api.stop();hush()
    const audio=open()
    if(audio)strike(midi,audio.currentTime,.76)
    mark(midi)
    let held=0
    frameStop=api.frame((_,dt)=>{held+=dt;if(held>420){mark(null);frameStop();frameStop=null}})
  }
  function focus(midi){
    if(active)active.tabIndex=-1
    active=keyboard.get(midi)
    active.tabIndex=0
  }
  // A3 through D6, cropped to C4 through F5 on a narrow device.
  for(let n=57;n<=86;n++){
    const name=notes[n%12],sharp=name.includes('♭')
    const b=el('button',{class:'tone',type:'button',tabindex:-1,'aria-label':name+(Math.floor(n/12)-1),
      'data-sharp':sharp?'':null,'data-end':n<60||n>77?'':null},piano)
    b.style.setProperty('--x',white+([1,6].includes(n%12) ? -.06 : [3,10].includes(n%12) ? .06 : 0))
    if(!sharp)white++
    keyboard.set(n,b)
    on(b,'click',()=>{focus(n);touch(n)})
    on(b,'keydown',e=>{
      const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
      if(!dir)return
      e.preventDefault()
      const next=keyboard.get(n+dir)
      if(!next?.offsetWidth)return
      focus(n+dir);next.focus({preventScroll:true})
    })
  }
  focus(60+key);indicate(first)
  if(displayName!==meta.brand){
    // Size the quaver and the text together within the space left by the transport.
    Object.assign(lettering.style,{overflow:'visible',whiteSpace:'normal',textWrap:'balance',lineHeight:'1.05'})
    logo.style.letterSpacing='-.055em'
    function fitName(){
      let low=0,high=head.clientHeight*.82
      for(let i=0;i<9;i++){
        const size=(low+high)/2
        logo.style.fontSize=size+'px'
        if(lettering.scrollWidth<=lettering.clientWidth&&logo.offsetHeight<=head.clientHeight*.92)low=size
        else high=size
      }
      logo.style.fontSize=low+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  api.resize((w,h)=>{if(w<=.8*h&&active?.hasAttribute('data-end'))focus(60+key)})
  on(listen,'click',()=>{
    api.stop()
    if(follow){hush();return}
    hush()
    const audio=open()
    headTime=audio?audio.currentTime+.035:0
    follow=true;describe()
    let beat=0,timer=0
    const sequence=intervals.map((interval,i)=>{
      const midi=60+key+interval
      const start=beat*length/8
      if(audio)strike(midi,headTime+start,beats[i]*length/8)
      beat+=beats[i]
      return {midi,start}
    })
    frameStop=api.frame((_,dt)=>{
      timer+=dt/1000
      const t=audio?.state==='running'?audio.currentTime-headTime:timer
      if(t>=length+.1){hush();return}
      let step=0
      while(step<6&&sequence[step+1].start<=t)step++
      mark(sequence[step].midi)
    })
  })
  for(const name of ['pointerdown','keydown'])on(page,name,()=>{api.stop();hush()},true)
  on(page,'select',e=>{
    if(!Array.isArray(e.detail?.midi))return
    hush();indicate(e.detail.index)
  })
  function seek(t){
    if(frameStop||voices.size)hush()
    const path=[first,0,7,2],leg=Math.min(2,Math.floor(t*3))
    const next=path[leg+(t*3-leg>=.43?1:0)]
    score.seek(t)
    if(next!==key)indicate(next)
  }
  return {seek,play:()=>api.tween(p.duration,seek),destroy(){hush();ctx?.close().catch(()=>{})}}
}
