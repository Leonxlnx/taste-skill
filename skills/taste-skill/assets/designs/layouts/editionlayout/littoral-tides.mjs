export const meta = {
  id:'littoral-tides',title:'Littoral',brand:'Littoral',kind:'layout',role:'story',
  parts:['soundings'],tags:['photo essay','poetry','sea','reflection'],
  use:'Read a sequence of sea photographs and couplets as the title breaks up in the rising tide.',
  interaction:'Pull the water up or down, tap the tide control, or use the up and down arrows. Swipe across the sea, press left or right, or select the verse to turn the page.',
  ratio:1.6,
  defaults:{
    brandName:'Littoral',
    paper:'#09262E',ink:'#F8F9F2',accent:'#CFEEF0',font:'Instrument Serif, Georgia, serif',
    text:'Littoral',images:['@coast/1','@coast/0','@coast/7','@coast/5','@coast/9'],
    poems:[
      'The island is smaller\nwhen the fog lifts.',
      'A fold of green glass\ncomes undone.',
      'The gulls leave at once.\nThe wind stays.',
      'Salt dries on my sleeve\nin the shape of the bay.',
      'At dusk, every stone\nhas a second shore.'
    ],
    waterline:.59, amplitude:1.08, duration:4400
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .lt{position:absolute;inset:0;isolation:isolate;--gutter:5.25cqw;--foot:max(9.2cqh,32px)}
    .sea,.light{position:absolute;inset:0;width:100%;height:100%}
    .light{pointer-events:none;background:linear-gradient(to top,#00141bc9,transparent 33%),linear-gradient(100deg,#02141e40,transparent 74%)}
    .type{position:absolute;left:var(--gutter);pointer-events:none;transform:translate(-3%,-50%);display:block}
    button{position:absolute;bottom:var(--foot);transform:translateY(50%);display:inline-flex;align-items:center;justify-content:center;min-height:44px;background:transparent;border:0;padding:0;cursor:pointer;touch-action:manipulation}
    .tide{left:var(--gutter);gap:.72em;font:500 clamp(14px,1.22cqw,20px)/1.2 "DM Sans",Arial,sans-serif;letter-spacing:-.03em;color:var(--ink)}
    .tide svg{width:2em;height:2em;stroke:var(--accent)}
    .tide .arrow{transform-origin:50% 50%;transition:transform .5s cubic-bezier(.15,.83,.21,1)}
    .tide.reverse .arrow{transform:rotate(180deg)}
    .verse{right:var(--gutter);gap:clamp(16px,4cqw,70px);font:400 clamp(22px,min(2.86cqw,4.52cqh),54px)/1.02 var(--font);letter-spacing:-.026em;text-align:left;max-width:65cqw}
    .verse span{white-space:pre-line;text-wrap:pretty;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;padding:.08em 0}
    .verse svg{width:1.65em;height:1.08em;flex-shrink:0;stroke:var(--accent);transition:transform .32s cubic-bezier(.15,.83,.21,1)}
    @media(hover:hover){
      button:hover{color:var(--accent)}
      .verse:hover svg{transform:translateX(15%)}
    }
    @container(max-aspect-ratio: 11/10){
      .lt{--gutter:6.25cqw;--foot:max(9cqh,38px)}
      .verse{font-size:clamp(23px,min(5cqw,4cqh),42px);max-width:86cqw}
      .tide{bottom:auto;top:max(5cqh,21px);transform:none}
      .light{background:radial-gradient(ellipse 75% 21% at 0% 0%,#00151d80,transparent),linear-gradient(to bottom,#00151d57,transparent 22%),linear-gradient(to top,#00141bbb,transparent 32%),linear-gradient(100deg,#00131a30,transparent 94%)}
    }
    @container(max-aspect-ratio: 4/5){
      .verse{left:var(--gutter);justify-content:space-between;font-size:clamp(22px,min(7.5cqw,4.12cqh),36px);max-width:none;gap:12px}
      .tide{top:max(2.6cqh,9px)}
      .verse svg{width:1.45em}
    }
    @container(max-height: 430px){
      .lt{--foot:34px}
      .verse{font-size:clamp(17px,5cqh,23px)}
      .tide{font-size:13px}
    }
  `)
  const stage=api.el('div',{class:'lt'},root)
  const host=api.el('div',{class:'sea'},stage)
  api.el('div',{class:'light'},stage)
  const title=p.text===meta.defaults.text?brandName:String(p.text||brandName)
  const type=api.el('canvas',{class:'type',role:'img','aria-label':title},stage)
  const source=api.el('canvas')
  const ctx=type.getContext('2d')
  const stamp=source.getContext('2d')
  const tide=api.el('button',{class:'tide',type:'button'},stage)
  const wave=api.svg('svg',{viewBox:'0 0 32 32',fill:'none','stroke-width':'1.55','aria-hidden':'true'},tide)
  api.svg('path',{class:'arrow',d:'M16 12V2M10.5 7.5L16 2 21.5 7.5M16 21V30'},wave)
  api.svg('path',{d:'M1 16Q4 12 8.5 16T16 16T23.5 16T31 16'},wave)
  const label=api.el('span',{},tide)
  const next=api.el('button',{class:'verse',type:'button'},stage)
  const stanza=api.el('span',{},next)
  const arrow=api.svg('svg',{viewBox:'0 0 60 36','aria-hidden':'true'},next)
  api.svg('path',{d:'M1 18H57 M40 1L57 18 40 35',fill:'none','stroke-width':'1.65'},arrow)

  const photos=(p.images||[]).filter(Boolean)
  const poems=p.poems?.length?p.poems:meta.defaults.poems
  const ink=getComputedStyle(root).color
  const family=getComputedStyle(root).fontFamily
  const amplitude=Math.max(0,Math.min(2,Number(p.amplitude)||0))
  const high=.375,low=.716
  const origin=Math.min(.82,Math.max(.3,Number(p.waterline)||.59))
  let w=0,h=0,ratio=1,id=-1,phase=0,swell=0,level=origin
  let lowered=null,directed=null
  // Keep the text raster separate from the photograph, so the water can refract
  // just its own reflected glyphs without sampling pixels from the host component.
  function typeset(){
    if(!w||!h||!stamp||!ctx)return
    ratio=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,w))
    const gap=Math.max(2,Math.round(h*.008*ratio))
    function font(size){
      stamp.font='400 '+size+'px '+family
      stamp.letterSpacing=(-.042*size)+'px'
      stamp.textBaseline='alphabetic'
      stamp.fillStyle=ink
    }
    font(160)
    const test=stamp.measureText(title)
    const desired=w*(w/h<.81?.82:w/h<1.1?.63:.45)
    const heightLimit=h*(w/h<.81?.18:.215)
    const size=160*ratio*Math.min(desired/Math.max(1,test.width),heightLimit/Math.max(1,test.actualBoundingBoxAscent+test.actualBoundingBoxDescent))
    font(size)
    const metrics=stamp.measureText(title)
    const pad=Math.ceil(metrics.width*.042)
    const width=Math.max(1,Math.ceil(metrics.width)+pad*2)
    const ascent=Math.ceil(metrics.actualBoundingBoxAscent),descent=Math.ceil(metrics.actualBoundingBoxDescent)
    const height=Math.max(1,ascent+descent+gap*2)
    source.width=type.width=width
    source.height=height
    type.height=height*2
    type.style.width=width/ratio+'px'
    type.style.height=height*2/ratio+'px'
    font(size)
    stamp.fillText(title,pad,ascent+gap)
    reflect()
  }
  function reflect(){
    if(!ctx||!stamp||!w||!h)return
    type.style.top=(level*100)+'%'
    const sw=source.width,sh=source.height
    const depth=Math.max(1,(1-level)*ratio*h)
    const reach=Math.min(level*h*ratio*.96,depth*1.28)
    ctx.clearRect(0,0,sw,2*sh)
    ctx.globalAlpha=1
    ctx.drawImage(source,0,0)
    // At the horizon the reflected letters meet their originals. Larger ripples
    // fracture the descenders into wider, fainter lines towards the foreground.
    for(let row=0;row<Math.min(sh,depth);){
      const z=row/depth
      const band=Math.max(1,Math.floor((.8+z*2.7)*ratio))
      const phi=55*Math.log1p(5.8*z)
      const broad=Math.sin(phi-phase)+.51*Math.sin(2.09*phi+phase*2)+.32*Math.sin(phi*4.74-phase*3)
      const fine=.53*Math.sin(11.65*phi+phase)+.47*Math.cos(23.41*phi-phase*2)
      const power=amplitude*(.055+.945*z**.68)*(1+.85*swell)
      const dx=-power*(.009*broad+.007*fine)*w*ratio
      const sy=sh-reach*(z+power*(.043*broad+.015*fine))-band
      if(sy>=0&&sy<sh){
        ctx.globalAlpha=Math.min(.59,.43+fine*.09)*Math.max(0,1-row/sh)**1.55
        ctx.drawImage(source,0,sy,sw,band,dx,sh+row,sw,band)
      }
      row+=band
    }
    ctx.globalAlpha=1
  }
  function render(d){
    level=d.waterline
    phase=d.phase??(level-.59)*72
    swell=d.swell??0
    if(id!==d.index){
      id=d.index
      stanza.textContent=poems[id%poems.length]
      next.setAttribute('aria-label',stanza.textContent.replace(/\s+/g,' ')+' Next photograph')
    }
    const canRaise=level>(low+high)*.5
    if(lowered!==canRaise){
      lowered=canRaise
      label.textContent=canRaise?'Raise the tide':'Lower the tide'
      tide.classList.toggle('reverse',!canRaise)
    }
    reflect()
  }
  api.on(host,'waterchange',e=>{
    if(directed)directed=e.detail
    else render(e.detail)
  })
  const sea=api.part('soundings',host,{...p,text:title,images:photos})
  api.resize((width,height)=>{w=width;h=height;typeset()})
  const fonts=root.ownerDocument.fonts
  if(fonts)fonts.load('400 160px '+family,title).then(()=>{if(!api.signal.aborted)typeset()}).catch(()=>{})
  function select(detail){
    sea.root.dispatchEvent(new CustomEvent('waterselect',{detail}))
  }
  // Give the tide a full rise and fall while keeping the smaller waves
  // and reflected letters on a single, reversible phase.
  function seek(t){
    const theta=t*Math.PI*2
    const progress=.5*(1-Math.cos(theta))
    const other=origin>(low+high)*.5?high:low
    const waterline=origin+(other-origin)*progress
    directed={index:id,waterline}
    select({waterline})
    sea.seek(t)
    const state=directed
    directed=null
    render({...state,phase:theta,swell:.64*progress})
  }
  api.on(tide,'click',()=>{
    const from=level,to=lowered?high:low
    api.tween(1650,t=>select({waterline:from+(to-from)*t*t*(3-2*t)}))
  })
  api.on(next,'click',()=>{
    api.stop()
    select({index:photos.length?(id+1)%photos.length:0})
    sea.play()
  })
  for(const name of ['pointerdown','keydown'])api.on(host,name,api.stop,true)
  return {seek,play(){api.tween(p.duration,seek)}}
}
