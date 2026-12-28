export const meta={
  id:'vico-ponte',title:'Inside the Ponte E',brand:'Vico Cycles',role:'opening',kind:'layout',
  parts:['lumen-frame'],tags:['city bike','electric','cutaway'],
  use:'Introduce a drop-bar city bike and uncover the electrical system without losing the outline of the frame.',
  interaction:'Drag the cutaway across the bike or choose Wiring, Battery or Motor to expose that part.',
  ratio:1.58,
  defaults:{brandName:'Vico Cycles',paper:'#162b9b',ink:'#fbfbf4',accent:'#fff23d',font:'Archivo, Arial, sans-serif',paint:'#ffee31',model:'Ponte E',duration:4200}
}

function sign(api,parent,brandName){
  const m=api.svg('svg',{class:'vico',viewBox:'0 0 516 112',preserveAspectRatio:'none',fill:'currentColor',role:'img','aria-label':brandName},parent)
  if(brandName!==meta.brand){
    // Balance long workshop names across the same slanted sign.
    const text=brandName.toUpperCase(),lines=[text]
    const measure=api.el('canvas').getContext('2d')
    measure.font='900 100px Archivo, Arial, sans-serif'
    const width=row=>measure.measureText(row).width
    if(width(text)>820){
      const cuts=Array.from(text.matchAll(/\s+/gu),m=>m.index)
      const score=i=>Math.max(width(text.slice(0,i)),width(text.slice(i+1)))
      const split=cuts.sort((a,b)=>score(a)-score(b))[0]
      if(split)lines.splice(0,1,text.slice(0,split),text.slice(split).trimStart())
    }
    const metrics=lines.map(row=>measure.measureText(row))
    const rise=Math.max(70,...metrics.map(b=>b.actualBoundingBoxAscent||0))
    const fall=Math.max(1,...metrics.map(b=>b.actualBoundingBoxDescent||0))
    const max=Math.max(1,...metrics.map(b=>b.width))
    const scale=Math.min(1.36,(lines.length===2?46:98)/(rise+fall),620/max)
    const group=api.svg('g',{transform:'translate(258 56) skewX(-11)'},m)
    lines.forEach((row,i)=>{
      const y=(rise-fall)*scale/2+(i-(lines.length-1)/2)*54
      api.svg('text',{x:0,y,'font-family':'Archivo, Arial, sans-serif','font-weight':900,
        'font-size':100*scale,'text-anchor':'middle',textLength:Math.max(1,Math.min(474,scale*metrics[i].width)),
        lengthAdjust:'spacingAndGlyphs'},group,row)
    })
    return m
  }
  api.svg('path',{'fill-rule':'evenodd',transform:'translate(22 0) skewX(-11)',d:
    'M0 4H49L69 71L82 39H122L89 108H36Z M97 4H139L126 30H86Z '+
    'M145 4H189V108H145Z '+
    'M338 48H293C291 36 281 31 266 31C247 31 238 41 238 56S247 81 266 81C281 81 292 75 293 64H338C335 95 310 111 265 111C218 111 193 92 193 56S218 1 265 1C310 1 335 17 338 48Z '+
    'M418 1C466 1 492 20 492 56S466 111 418 111S344 92 344 56S370 1 418 1Z M418 31C399 31 390 40 390 56S399 81 418 81S446 72 446 56S437 31 418 31Z'},m)
  return m
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const mark=brandName===meta.brand?'VICO':brandName.toUpperCase()
  api.css(`
    .poster{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1.32fr;grid-template-rows:1fr auto;
      align-items:end;padding:0 4cqw 4cqh;isolation:isolate}
    .vico{position:absolute;top:3.8%;left:3.4%;width:93.2%;height:31%;color:color-mix(in srgb,var(--paper),var(--ink) 42%);pointer-events:none}
    .bike{position:absolute;left:50%;top:48.2%;transform:translate(-50%,-50%);width:min(92cqw,123cqh);aspect-ratio:1150/665;
      mask-image:linear-gradient(to bottom,transparent,#000 3%,#000 97%,transparent)}
    .intro,.controls{position:relative;grid-row:2;min-width:0}
    h2,p{margin:0}
    h2{font-size:min(6.7cqw,9.3cqh);font-weight:770;letter-spacing:-.078em;line-height:.96;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .intro p,.note{font-size:clamp(13px,min(1.6cqw,2.4cqh),30px);letter-spacing:-.025em;line-height:1.2;font-weight:470;margin-top:1.45cqh}
    .controls{justify-self:end;text-align:right}
    .tools{display:flex;align-items:center;justify-content:flex-end;gap:3.1cqw}
    button{position:relative;display:flex;align-items:center;justify-content:center;gap:.32em;cursor:pointer;padding:.16em 0;min-height:36px;border:0;
      font-weight:615;letter-spacing:-.04em;background:none;font-size:min(2.28cqw,3.8cqh)}
    button svg{width:1.25em;height:1.25em}
    button:is(:hover,[aria-pressed=true],:focus-visible){color:var(--accent)}
    button:after{content:'';position:absolute;inset:auto 0 -.05em;height:2px;background:currentColor;transform:scaleX(0);transform-origin:left}
    button[aria-pressed=true]:after{transform:scaleX(1)}
    @container (aspect-ratio < 1.23){
      .poster{padding:4.7cqh 0 4.3cqh;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center}
      .vico{position:relative;inset:auto;height:min(27cqw,18cqh);width:92%;flex:none;color:var(--accent)}
      .intro{width:92%;text-align:center}
      h2{font-size:min(14.8cqw,7.8cqh);line-height:1}
      .intro p,.note{font-size:clamp(12px,min(4.5cqw,2.35cqh),27px);line-height:1.23;margin-top:1.15cqh}
      .bike{position:relative;inset:auto;transform:none;width:min(97cqw,78cqh);flex:none}
      .controls{width:92%;max-width:83cqh;text-align:center}
      .tools{justify-content:space-between;gap:0}
      button{font-size:min(4.25cqw,3.55cqh);gap:.26em;min-height:min(7cqh,46px)}
      .note{min-height:2.46em;text-wrap:balance;display:grid;place-items:start center}
    }
    @container (aspect-ratio < .585){
      .vico{height:31cqw}
      .poster{padding-block:5.7cqh 4.9cqh}
      .intro p,.note{font-size:4.55cqw}
      button{font-size:4.38cqw;flex-direction:column;gap:.52em;min-width:27%;padding-bottom:.44em}
      button svg{width:1.94em;height:1.94em}
      .note{margin-top:2.45cqh}
    }
    @container (height < 380px) and (aspect-ratio >= 1.23){
      .intro p,.note{font-size:2.95cqh;margin-top:.85cqh}
      button{min-height:0}
    }
  `)
  const stage=api.el('section',{class:'poster','aria-label':'Inside the '+(brandName===meta.brand?'':brandName+' ')+p.model},root)
  sign(api,stage,brandName)
  const intro=api.el('div',{class:'intro'},stage)
  api.el('h2',{},intro,p.model)
  api.el('p',{},intro,'An electric road bike for the city.')
  const host=api.el('div',{class:'bike'},stage)
  const bike=api.part('lumen-frame',host,{paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,mark,paint:p.paint,reveal:.5})
  const controls=api.el('div',{class:'controls'},stage)
  const tools=api.el('div',{class:'tools',role:'group','aria-label':'Show a part of the electric system'},controls)
  const note=api.el('p',{class:'note','aria-live':'polite'},controls)
  const parts=[
    ['Wiring',.56,'Follow the cable from the bars into the head tube.','M4 10V5H9V10Z M6.5 10V20C6.5 28 17 28 17 20V12C17 5 26 5 26 12V21 M23.5 21H28.5V27H23.5Z'],
    ['Battery',.4,'The battery cells sit inside the down tube.','M3 9H27V23H3Z M30 13V19 M8 13V19 M13 13V19 M18 13V19 M23 13V19'],
    ['Motor',.26,'The motor sits at the crank, between the pedals.','M16 3A13 13 0 1 1 15.99 3Z M18 7L10 17H16L14 25L22 14H16Z']
  ]
  const hint='Drag across the frame to see inside.'
  let index=-2,progress=0
  const inverse=x=>Math.acos(Math.max(-1,Math.min(1,1-2*(.87-x)/.73)))/Math.PI
  progress=inverse(.5)
  function explain(i){
    if(index===i)return
    index=i
    note.textContent=i<0?hint:parts[i][2]
    choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  function focusOn(i){
    const from=progress,next=index===i?-1:i
    const to=inverse(next===-1?.5:parts[next][1])
    explain(next)
    api.tween(680,t=>{progress=from+(to-from)*t*t*(3-2*t);position=.87-.73*(.5-.5*Math.cos(progress*Math.PI));bike.seek(progress)})
    root.dispatchEvent(new CustomEvent('select',{detail:{index:next},bubbles:true,composed:true}))
  }
  const choices=parts.map(([name,,,d],i)=>{
    const b=api.el('button',{type:'button'},tools)
    const g=api.svg('svg',{viewBox:'0 0 32 32','aria-hidden':'true'},b)
    api.svg('path',{d,stroke:'currentColor',fill:'none','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'},g)
    api.el('span',{},b,name)
    api.on(b,'click',()=>focusOn(i))
    return b
  })
  // Remember a manually positioned slice so the next guided close-up starts there.
  let held=null,position=.5
  const remember=x=>{position=Math.min(1,Math.max(0,x));progress=inverse(Math.min(.87,Math.max(.14,position)));explain(-1)}
  function at(e){
    const rect=host.getBoundingClientRect()
    remember((e.clientX-rect.left)/Math.max(1,rect.width))
  }
  api.on(host,'pointerdown',e=>{if(e.button!==0||held!=null)return;api.stop();held=e.pointerId;at(e)},true)
  api.on(host,'pointermove',e=>{if(e.pointerId===held)at(e)},true)
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(host,name,()=>{held=null},true)
  api.on(host,'keydown',e=>{
    const goal={ArrowLeft:position-.04,ArrowRight:position+.04,ArrowDown:position-.04,ArrowUp:position+.04,Home:0,End:1}[e.key]
    if(typeof goal==='number'){api.stop();remember(goal)}
  },true)
  function seek(t){
    progress=t
    position=.87-.73*(.5-.5*Math.cos(t*Math.PI))
    bike.seek(t)
    explain(position>.634?-1:position>.465?0:position>.33?1:2)
  }
  explain(-1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
