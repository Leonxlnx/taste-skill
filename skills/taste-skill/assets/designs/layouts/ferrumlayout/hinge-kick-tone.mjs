export const meta={
  id:'hinge-kick-tone',title:'Kick tone',kind:'layout',brand:'Hinge Audio',role:'feature',
  parts:['wave-throw'],ratio:1.55,tags:['drums','tone','synthesis','crossfader'],
  use:'Audition the Fold 9 kick oscillator at any point between its sine and square shapes.',
  interaction:'Slide the fader or use the arrow keys. Release to reshape the coil. Hear the kick plays three short hits with the chosen blend.',
  defaults:{brandName:'Hinge Audio',paper:'#151619',ink:'#f3f5f4',accent:'#d8fa42',font:'Archivo, Arial, sans-serif',
    title:'Kick tone',guide:'Slide from a round sine wave to the harder edge of a square wave.',blend:36,duration:2650}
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

// Each section of the torus carries the same waveform as the kick oscillator.
// Project the sections from back to front so that each rim hides those behind it.
function coil(api,host){
  const s=api.svg
  const svg=s('svg',{viewBox:'-465 -465 930 930','aria-hidden':'true'},host)
  const defs=s('defs',{},svg)
  const ring=s('path',{id:'kick-profile','stroke-width':3.3,'stroke-linejoin':'round',fill:'var(--paper)'},defs)
  const group=s('g',{transform:'rotate(-29)'},svg)
  const n=192,tilt=.782,front=Math.sqrt(1-tilt*tilt)
  const sections=Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*i/n
    return {a,x:Math.cos(a),y:Math.sin(a)}
  }).sort((a,b)=>a.y-b.y)
  for(const {a,x,y} of sections){
    const value=Math.round(75+20*y+4*Math.sin(a*4))
    const roll=2*a+.38
    const scale=1+.14*Math.sin(3*a+.9)
    const u=Math.cos(roll)*scale,v=Math.sin(roll)*scale
    const matrix=[x*u,tilt*y*u-front*v,-x*v,-tilt*y*v-front*u,276*x,276*tilt*y]
    s('use',{href:'#kick-profile',transform:'matrix('+matrix.join(' ')+')',
      stroke:'color-mix(in srgb,var(--accent) '+value+'%,var(--paper))'},group)
  }
  const stamps=Array.from({length:104},(_,i)=>{
    const phase=i*Math.PI/52
    return [Math.sin(phase),Math.cos(phase)].map(v=>[v,Math.tanh(12*v)*.89-v])
  })
  let last=-1
  return blend=>{
    const f=Math.round(blend*5)/500
    if(f===last)return
    last=f
    ring.setAttribute('d',stamps.map((pair,i)=>(i?'L':'M')+pair.map(([v,d])=>(163*(v+f*d)).toFixed(1)).join(' ')).join('')+'Z')
    group.setAttribute('transform','rotate('+(-37+f*49)+')')
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .coil{position:absolute;left:20.7%;top:50%;width:min(59.5cqw,114cqh);aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none}
    .coil svg{display:block;width:100%;height:100%;overflow:visible}
    .panel{position:absolute;top:50%;left:74.7%;width:min(41cqw,71cqh);transform:translate(-50%,-50%);--u:min(1cqw,1.73cqh)}
    .series{display:flex;align-items:center;gap:calc(1.09 * var(--u));font-size:calc(1.56 * var(--u));font-weight:550;letter-spacing:-.05em}
    .hinge{width:calc(9.9 * var(--u));color:var(--accent)}
    .panel h2{margin:calc(2.4 * var(--u)) 0 calc(1.26 * var(--u));font-size:calc(8.35 * var(--u));
      font-weight:710;line-height:.96;letter-spacing:-.065em;word-spacing:.065em;padding:0 .085em .065em 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .panel p{font-size:calc(1.77 * var(--u));max-width:20.9em;font-weight:450;line-height:1.21;letter-spacing:-.025em;margin:0;
      text-wrap:pretty;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    .throw{width:100%;aspect-ratio:2.17;margin:calc(2.1 * var(--u)) 0 0}
    .scale{display:flex;align-items:center;justify-content:space-between;font-size:calc(1.55 * var(--u));font-weight:530;letter-spacing:-.03em}
    .scale b{font-variant-numeric:tabular-nums;font-weight:530;color:var(--accent)}
    .listen{margin:calc(3.2 * var(--u)) 0 0;display:flex;align-items:center;gap:.65em;border:0;color:var(--ink);background:none;cursor:pointer;
      padding:.35em 0;font-size:calc(1.76 * var(--u));font-weight:550;letter-spacing:-.028em;line-height:1}
    .listen svg{height:1.16em;width:1.25em;fill:var(--accent)}
    .listen:hover,.listen[aria-pressed=true]{color:var(--accent)}
    .listen:disabled{opacity:.7;cursor:default}
    @container(max-aspect-ratio:11/10){
      .coil{width:min(93cqw,45.5cqh);top:17%;left:48%}
      .panel{width:min(86cqw,49cqh);left:50%;top:69%;--u:min(2.08cqw,1.18cqh)}
      .series{font-size:calc(1.88 * var(--u))}
      .hinge{width:calc(12.4 * var(--u))}
      .panel h2{margin-top:calc(1.44 * var(--u));margin-bottom:calc(1.1 * var(--u))}
      .panel p{font-size:calc(2.08 * var(--u));-webkit-line-clamp:2}
      .throw{width:100%;height:min(41cqw,20.7cqh);aspect-ratio:auto;margin-top:calc(1.2 * var(--u))}
      .scale{font-size:calc(1.94 * var(--u))}
      .listen{font-size:calc(2.18 * var(--u));margin-top:calc(1.86 * var(--u));min-height:min(44px,6cqh)}
    }
  `)
  const art=coil(api,api.el('div',{class:'coil'},root))
  const panel=api.el('div',{class:'panel'},root)
  const series=api.el('div',{class:'series'},panel)
  signature(api,series,brandName)
  api.el('span',{},series,'Fold 9')
  api.el('h2',{},panel,p.title)
  api.el('p',{},panel,p.guide)
  const host=api.el('div',{class:'throw'},panel)
  const initial=Math.max(0,Math.min(100,+p.blend||0))
  const slider=api.part('wave-throw',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,blend:initial})
  const scale=api.el('div',{class:'scale','aria-hidden':'true'},panel)
  const values=['Sine','Square'].map(name=>{
    const line=api.el('span',{},scale,name+' ')
    return api.el('b',{},line)
  })
  const button=api.el('button',{class:'listen',type:'button'},panel)
  const icon=api.svg('svg',{viewBox:'0 0 30 28','aria-hidden':'true'},button)
  const path=api.svg('path',{},icon)
  const label=api.el('span',{},button)
  const Audio=root.ownerDocument.defaultView?.AudioContext
  let ctx,source=null,token=0,playing=false,blend=initial,drawn=initial
  function state(active){
    playing=active
    button.setAttribute('aria-pressed',String(active))
    label.textContent=active?'Stop':'Hear the kick'
    path.setAttribute('d',active?'M4 3H26V25H4Z':'M0 9H6L14 2V26L6 19H0ZM17 8Q23 14 17 20L19 22Q27 14 19 6ZM22 4Q32 14 22 24L24 26Q36 14 24 2Z')
  }
  function stop(){
    ++token
    if(source){source.onended=null;source.stop();source.disconnect();source=null}
    if(playing)state(false)
  }
  function unavailable(){
    label.textContent='Audio unavailable'
    button.disabled=true
  }
  async function audition(e){
    if(playing){stop();return}
    if(!Audio||!e.isTrusted)return
    api.stop();draw(blend)
    const take=++token
    state(true)
    try{
      ctx=ctx||new Audio()
      if(ctx.state!=='running')await ctx.resume()
      if(take!==token||api.signal.aborted)return
      const rate=ctx.sampleRate
      const audio=ctx.createBuffer(1,Math.floor(rate*1.35),rate)
      const pcm=audio.getChannelData(0)
      const square=blend/100
      for(let j=0;j<.391*rate;j++){
        const t=j/rate
        const wave=Math.sin(2*Math.PI*(52*t+2.7*(1-Math.exp(-39*t))))
        const sample=.175*(wave*(1-square)+square*Math.tanh(12*wave))*Math.min(1,t*900)*Math.exp(-20*t)
        for(let i=0;i<3;i++)pcm[j+Math.floor(i*.45*rate)]=sample
      }
      source=ctx.createBufferSource()
      source.buffer=audio;source.connect(ctx.destination)
      source.onended=()=>{if(token===take){source.disconnect();source=null;state(false)}}
      source.start()
    }catch{if(token===take){stop();unavailable()}}
  }
  state(false)
  if(!Audio)unavailable()
  api.on(button,'click',audition)
  function read(v){
    blend=v
    values[0].textContent=(100-Math.round(v))+'%'
    values[1].textContent=Math.round(v)+'%'
  }
  function draw(v){drawn=v;art(v)}
  function interrupt(){api.stop();stop();draw(blend)}
  api.on(host,'pointerdown',interrupt,true)
  api.on(host,'keydown',interrupt,true)
  api.on(host,'select',e=>{
    if(!Number.isFinite(e.detail?.index))return
    const from=drawn
    read(e.detail.index)
    api.tween(440,t=>draw(from+(blend-from)*(1-(1-t)**3)))
  })
  function render(t){
    slider.seek(t)
    const f=t<.51?t/.51:(t-.51)/.49
    const u=f*f*(3-2*f)
    read(t<.51?initial+(100-initial)*u:100-89*u)
    draw(blend)
  }
  read(initial);draw(initial)
  return {seek(t){stop();render(t)},play(){stop();api.tween(p.duration,render)},destroy(){stop();ctx?.close().catch(()=>{})}}
}
