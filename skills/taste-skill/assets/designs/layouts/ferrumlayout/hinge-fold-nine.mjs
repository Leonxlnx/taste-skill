export const meta={
  id:'hinge-fold-nine',title:'Fold 9',kind:'layout',brand:'Hinge Audio',role:'opening',
  parts:['lathe-gain'],ratio:1.58,tags:['drums','instrument','product','sound'],
  use:'Introduce a nine-step drum machine with a playable rendering of the instrument.',
  interaction:'Press Play for one bar or strike individual pads. Turn the silver gain control, or use its arrow keys, to set playback level. Scrubbing is silent.',
  defaults:{brandName:'Hinge Audio',paper:'#d8fa42',ink:'#1a1b1e',accent:'#5934f9',font:'Archivo, Arial, sans-serif',
    title:'Nine-step drum machine',guide:'Set the gain, then play the pads.',gain:1,
    pattern:[0,2,2,1,2,0,1,0,2],duration:2700}
}
function signature(api,host,brandName){
  const logo=api.svg('svg',{class:'hinge',viewBox:'0 0 794 96',role:'img','aria-label':brandName,fill:'currentColor'},host)
  if(brandName!==meta.brand){
    const type=api.svg('text',{x:5,y:81,'font-size':/[^\x20-\x7e]/.test(brandName)?84:100,'font-weight':900,'letter-spacing':'-.045em',lengthAdjust:'spacingAndGlyphs'},logo,brandName)
    type.style.textTransform='uppercase'
    const measured=type.getComputedTextLength?.()
    const width=measured||Array.from(brandName.toUpperCase()).reduce((w,c)=>w+(/[I!.:,' ]/.test(c) ? 25 : /[MW@]|[^\x00-\xff]/.test(c) ? 90 : 64),0)
    type.setAttribute('textLength',Math.min(780,width))
    return logo
  }
  const strokes=[
    'M0 2H23V43L58 29V2H81V94H58V51L23 65V94H0Z',
    'M89 2H112V94H89Z',
    'M120 2H145L181 56V2H203V94H180L142 38V94H120Z',
    'M299 43V94H282L280 85Q271 96 253 96C226 96 209 76 209 48C209 18 229 0 256 0Q291 0 298 31L274 35Q270 20 256 20C241 20 233 31 233 48C233 66 242 76 257 76Q274 76 277 61H254V43Z',
    'M307 2H377V21H330V38H371V56H330V75H378V94H307Z',
    'M398 94L431 2H460L493 94H468L462 76H428L422 94ZM434 57H456L445 23Z',
    'M495 2H518V57Q518 76 535 76T552 57V2H575V57C575 84 560 96 535 96S495 84 495 57Z',
    'M583 2H619Q666 2 666 48T619 94H583ZM606 22V74H618Q642 74 642 48T618 22Z',
    'M673 2H696V94H673Z',
    'M702 48Q702 0 748 0Q794 0 794 48Q794 96 748 96Q702 96 702 48ZM726 48Q726 76 748 76Q770 76 770 48Q770 20 748 20Q726 20 726 48Z'
  ]
  api.svg('path',{d:strokes.join(' '),'fill-rule':'evenodd'},logo)
  return logo
}

function title(api,host){
  const heading=api.el('h1',{class:'fold'},host)
  const svg=api.svg('svg',{viewBox:'0 0 1144 260',preserveAspectRatio:'none',role:'img','aria-label':'Fold 9',fill:'currentColor'},heading)
  const d=[
    'M0 5H190V64H72V111H174V169H72V255H0Z',
    'M192 130C192 46 237 0 315 0S438 46 438 130S393 260 315 260S192 214 192 130ZM265 130C265 181 281 201 315 201S365 181 365 130S349 59 315 59S265 79 265 130Z',
    'M450 5H522V194H628V255H450Z',
    'M642 5H746C825 5 873 44 873 130S825 255 746 255H642ZM714 65V195H744Q800 195 800 130T744 65Z',
    'M922 187H994Q1001 209 1027 209Q1071 209 1072 142Q1052 164 1004 164C948 164 917 133 917 87C917 37 957 0 1024 0Q1144 0 1144 126Q1144 260 1026 260Q933 260 922 187ZM986 85Q986 119 1025 119Q1065 119 1065 85Q1065 51 1025 51Q986 51 986 85Z'
  ]
  api.svg('path',{d:d.join(' '),'fill-rule':'evenodd'},svg)
}

// Render just one bar. The clock stops at the last sample, including on an inactive tab.
function soundEngine(root,api,db,finish){
  const Audio=root.ownerDocument.defaultView?.AudioContext
  let ctx,bus,source,serial=0
  const level=()=>.13*10**(db/20)
  function stop(){
    ++serial
    if(source){source.onended=null;source.stop();source.disconnect();source=null}
  }
  async function play(pattern,ms){
    stop()
    const turn=serial
    if(!Audio)return false
    try{
      if(!ctx){
        ctx=new Audio()
        bus=ctx.createGain()
        bus.gain.value=level()
        bus.connect(ctx.destination)
      }
      if(ctx.state!=='running')await ctx.resume()
      if(turn!==serial||api.signal.aborted)return false
      const rate=ctx.sampleRate
      const bar=ctx.createBuffer(1,Math.floor(rate*ms/1000),rate)
      const pcm=bar.getChannelData(0)
      let seed=2178
      pattern.forEach((v,i)=>{
        const start=Math.floor(i*pcm.length/pattern.length)
        const span=Math.min(pcm.length-start,Math.round([.266,.124,.092][v]*rate))
        let last=0
        for(let j=0;j<span;j++){
          const t=j/rate
          seed=(Math.imul(seed,1664525)+1013904223)>>>0
          const white=seed/2147483648-1
          const pitch=v===0?52*t+2.7*(1-Math.exp(-39*t)):230*t+4.4*(1-Math.exp(-58*t))
          const tone=Math.sin(2*Math.PI*pitch)
          const wave=v===0?tone:v===1?.59*tone+.46*white:(white-last)*.36
          pcm[start+j]+=wave*Math.min(1,t*900)*Math.exp(-6.3*j/span)
          last=white
        }
      })
      source=ctx.createBufferSource()
      source.buffer=bar
      source.connect(bus)
      source.onended=()=>{if(serial===turn){source.disconnect();source=null;finish()}}
      source.start()
      return true
    }catch{stop();return false}
  }
  return {play,stop,get available(){return !!Audio},gain(value){
    db=value
    if(bus)bus.gain.setTargetAtTime(level(),ctx.currentTime,.009)
  },destroy(){stop();ctx?.close().catch(()=>{})}}
}

export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
  .fold{position:absolute;left:50%;top:5.4%;transform:translateX(-50%);margin:0;width:min(91cqw,157cqh);height:min(31cqh,27cqw)}
  .fold svg{display:block;width:100%;height:100%}
  .machine{position:absolute;left:50%;top:57.6%;transform:translate(-50%,-50%);width:min(84cqw,127cqh);aspect-ratio:2.45;
    --shell:#27282c;--light:#eff0ef;--u:min(.84cqw,1.27cqh);border-radius:calc(1.75 * var(--u));color:var(--light);
    background:linear-gradient(131deg,#fff1,transparent 36%,#0001 74%,#0003),var(--shell);
    box-shadow:inset 0 1px 2px #ffffff90,inset 0 -2px 2px #000b,
      0 calc(.45 * var(--u)) #151517,0 calc(1.42 * var(--u)) #121315,
      0 calc(1.72 * var(--u)) calc(.6 * var(--u)) #0b130984,
      calc(.7 * var(--u)) calc(2.4 * var(--u)) calc(1.9 * var(--u)) #0b130970,
      calc(2 * var(--u)) calc(4 * var(--u)) calc(5 * var(--u)) #08140040}
  .machine:after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
    background:repeating-linear-gradient(#fff0 0 1px,#fff 1.06px 1.45px,#111 1.65px 2px);opacity:.027}
  .bolt{position:absolute;width:calc(.98 * var(--u));aspect-ratio:1;border-radius:100%;
    background:linear-gradient(145deg,#131417,#636567);box-shadow:0 1px #fff3,inset 0 1px 1px #0009}
  .bolt:after{content:'';position:absolute;inset:28%;background:#09090b;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)}
  .hinge{position:absolute;top:15.2%;left:5.25%;width:21%;filter:drop-shadow(0 1px 0 #0009)}
  .dial{position:absolute;top:2%;height:60%;width:31%;right:2.7%}
  .speaker{position:absolute;top:10%;left:31%;width:33%;height:40%;
    background:radial-gradient(circle at center,#07070a 0 32%,#0a0a0c 34% 39%,transparent 42%) 0 0/calc(.93 * var(--u)) calc(.93 * var(--u));
    filter:drop-shadow(0 .7px 0 #ffffff46)}
  .machine button{padding:0;cursor:pointer;touch-action:manipulation;user-select:none;border:0}
  .machine button:focus-visible{outline:2px solid var(--paper);outline-offset:3px}
  .transport{position:absolute;left:5.25%;top:34%;width:17%;height:15.6%;border-radius:calc(.66 * var(--u));
    box-shadow:0 0 0 calc(.44 * var(--u)) #0d0e10,0 1px 0 calc(.5 * var(--u)) #ffffff5e,0 .6cqh 1cqh #0007;
    background:color-mix(in srgb,var(--accent),black 48%);color:white}
  .transport>div,.pad>div{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:translateY(calc(-.52 * var(--u)));
    transition:transform 85ms ease-out;box-shadow:inset 0 1px 1px #fff9,inset 0 -1px 1px #0005;border-radius:inherit}
  .transport>div{gap:.65em;font-size:calc(2.12 * var(--u));font-weight:620;letter-spacing:-.03em;
    background:linear-gradient(#fff2,#fff0 70%),var(--accent)}
  .transport svg{width:.81em;height:.81em}
  .transport:active>div,.transport[aria-pressed=true]>div,.pad:active>div,.pad.lit>div{transform:translateY(0)}
  .pads{position:absolute;inset:64% 4.7% 9.2%;display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:1.35%}
  .pad{position:relative;background:linear-gradient(to right,#727477,#a9a9aa 8%,#838487 89%,#56595f);border-radius:calc(.89 * var(--u));
    box-shadow:0 0 0 calc(.37 * var(--u)) #0a0b0d,0 1px 1px calc(.42 * var(--u)) #ffffff36,.4cqh .8cqh 1.3cqh #0008}
  .pad>div{background:linear-gradient(155deg,#f9f9f7,#c7c9c9);color:#26272c;box-shadow:inset 1px 1px 2px #fffd,inset -1px -1px 2px #0002}
  .pad svg{height:36%;max-width:49%;aspect-ratio:1}
  .pad.lit>div,.pad:active>div{background:var(--paper)}
  @media(hover:hover){.machine button:hover>div{filter:brightness(1.09)}}
  .caption{width:min(84cqw,127cqh);position:absolute;top:88%;left:50%;transform:translateX(-50%);display:flex;justify-content:space-between;align-items:baseline;gap:4%;font-size:min(2.55cqw,3.8cqh);letter-spacing:-.047em;line-height:1.06;font-weight:650}
  .caption>*{margin:0;min-width:0;max-width:55%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
  .caption p{font-size:.67em;font-weight:510;letter-spacing:-.022em;text-align:right;line-height:1.18}
  @container(max-aspect-ratio:11/10){
    .machine{width:min(91cqw,82cqh);height:min(58cqh,123cqw);aspect-ratio:auto;top:54.4%;--u:min(1.5cqw,1.4cqh)}
    .fold{width:91cqw;top:5%;height:min(17cqh,34cqw)}
    .hinge{top:12%;width:34%;left:6.5%}
    .dial{width:63%;height:41%;top:1.5%;right:-1.5%}
    .speaker{display:none}
    .transport{left:6.5%;width:32%;top:25%;height:11%}
    .transport>div{font-size:min(4.4cqw,3cqh)}
    .pads{inset:45% 6.5% 6.8%;grid-template-columns:repeat(3,minmax(0,1fr));gap:5% 3%}
    .pad svg{height:45%}
    .caption{width:94cqw;top:88.2%;display:grid;justify-items:center;justify-content:center;gap:1cqh;font-size:min(6.7cqw,4.1cqh)}
    .caption>*,.caption p{text-align:center;max-width:100%;-webkit-line-clamp:1}
  }
  @container(aspect-ratio > 11/10) and (max-aspect-ratio:4/3){.machine{top:56%;width:89cqw}.caption{width:89cqw;top:84%}}
  `)
  title(api,root)
  const deck=api.el('div',{class:'machine',role:'group','aria-label':'Fold 9 drum machine'},root)
  for(const a of ['top','bottom'])for(const b of ['left','right']){
    const screw=api.el('span',{class:'bolt','aria-hidden':'true'},deck)
    screw.style[a]='calc(1.55 * var(--u))'
    screw.style[b]='calc(1.55 * var(--u))'
  }
  signature(api,deck,brandName)
  const speaker=api.el('div',{class:'speaker','aria-hidden':'true'},deck)
  const edge=Array.from({length:35},(_,i)=>i)
  // Each punched column follows the amplitude envelope of a short drum hit.
  speaker.style.clipPath='polygon('+[...edge.map(i=>i*100/34+'% '+(46-44*Math.sin(i*Math.PI/34)**.58*Math.abs(Math.cos(i*.32)))+'%'),
    ...edge.map(i=>(34-i)*100/34+'% '+(54+44*Math.sin((34-i)*Math.PI/34)**.58*Math.abs(Math.cos((34-i)*.32)))+'%')].join(',')+')'
  const transport=api.el('button',{class:'transport',type:'button','aria-pressed':'false'},deck)
  const face=api.el('div',{},transport)
  const icon=api.svg('svg',{viewBox:'0 0 20 20','aria-hidden':'true'},face)
  const glyph=api.svg('path',{fill:'currentColor'},icon)
  const verb=api.el('span',{},face)
  const dialHost=api.el('div',{class:'dial'},deck)
  const start=Math.min(12,Math.max(-24,Math.round(Number(p.gain)||0)))
  const dial=api.part('lathe-gain',dialHost,{paper:'transparent',ink:'#efefef',accent:p.paper,font:p.font,gain:start})
  const tray=api.el('div',{class:'pads'},deck)
  const pattern=meta.defaults.pattern.map((d,i)=>[0,1,2].includes(p.pattern?.[i])?p.pattern[i]:d)
  const symbols=['M16 1A15 15 0 1 1 16 31A15 15 0 1 1 16 1','M1 3H31V10H1ZM1 13H31V20H1ZM1 23H31V30H1Z','M11 1H19L8 31H0ZM24 1H32L21 31H13Z']
  const pads=pattern.map((v,i)=>{
    const key=api.el('button',{class:'pad',type:'button','aria-label':['Kick','Snare','Hi-hat'][v]+', pad '+(i+1)},tray)
    const cap=api.el('div',{},key)
    const shape=api.svg('svg',{viewBox:'0 0 32 32','aria-hidden':'true'},cap)
    api.svg('path',{d:symbols[v],fill:'currentColor'},shape)
    api.on(key,'click',e=>strike(i,e.isTrusted))
    return key
  })
  const caption=api.el('div',{class:'caption'},root)
  api.el('div',{},caption,p.title)
  api.el('p',{},caption,p.guide)
  const duration=Math.max(1500,Math.min(7200,Number(p.duration)||2700))
  const audio=soundEngine(root,api,start,()=>{if(running)reset()})
  let running=false,level=start,generation=0,live=-1
  function press(i){
    if(i===live)return
    pads[live]?.classList.remove('lit')
    pads[i]?.classList.add('lit')
    live=i
  }
  function label(play){
    running=play
    transport.setAttribute('aria-pressed',String(play))
    glyph.setAttribute('d',play?'M1 1H19V19H1Z':'M2 0L20 10L2 20Z')
    verb.textContent=play?'Stop':audio.available?'Play':'Watch'
  }
  function reset(){
    ++generation
    api.stop();audio.stop();label(false);press(-1)
  }
  function strike(i,trusted){
    reset()
    if(trusted)audio.play([pattern[i]],300)
    api.tween(210,t=>press(t<1?i:-1))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,hit:pattern[i]},bubbles:true,composed:true}))
  }
  api.on(transport,'click',async e=>{
    if(running){reset();return}
    reset()
    label(true)
    const stamp=generation
    const sounded=e.isTrusted&&await audio.play(pattern,duration)
    if(stamp!==generation||api.signal.aborted)return
    if(!sounded&&e.isTrusted&&audio.available)caption.lastChild.textContent='Audio unavailable. Showing the beat.'
    api.tween(duration,t=>{
      press(t===1?-1:Math.floor(9*t))
      if(t===1&&!sounded)label(false)
    })
  })
  api.on(dialHost,'select',e=>{
    if(!Number.isFinite(e.detail?.gain))return
    level=e.detail.gain
    audio.gain(level)
  })
  function quietDemo(){if(!running){api.stop();press(-1)}}
  api.on(dialHost,'pointerdown',quietDemo,true)
  api.on(dialHost,'keydown',quietDemo,true)
  function render(t){
    const u=t<.37?t/.37:t<.78?(t-.37)/.41:(t-.78)/.22
    const [a,b]=t<.37?[start,-17]:t<.78?[-17,8]:[8,-2]
    level=Math.round(a+(b-a)*(.5-.5*Math.cos(Math.PI*u)))
    audio.gain(level)
    dial.seek(t)
    press(Math.min(8,Math.floor(t*9)))
  }
  label(false)
  return {seek(t){reset();render(t)},play(){reset();api.tween(duration,render)},destroy(){generation++;audio.destroy()}}
}
