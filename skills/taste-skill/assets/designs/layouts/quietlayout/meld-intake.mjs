export const meta={
  id:'meld-intake',title:'Meld • Duplicate review',brand:'Meld',kind:'layout',role:'feature',
  tags:['issue tracker','triage','developer tools','matching'],ratio:1.6,parts:['trace-twin'],
  use:'Triage three incoming bugs by matching the location, error and context of each one to an existing report.',
  interaction:'Choose an open issue, browse its possible matches, then mark one as the original. Each link stays in the queue until you undo it.',
  defaults:{brandName:'Meld',paper:'#0d0e13',ink:'#f6f7fc',accent:'#afb4ff',font:'"DM Sans",system-ui,sans-serif',duration:4300,
    issues:[
      {report:{id:'AUD-48',title:'Export clips the last beat',trace:['tail.ts:81','EARLY_END','48 kHz']},
       candidates:[
         {id:'AUD-19',title:'Bounce stops a beat early',trace:['tail.ts:81','EARLY_END','48 kHz']},
         {id:'AUD-30',title:'Trim jumps on export',trace:['tail.ts:81','TIME_DRIFT','48 kHz']},
         {id:'AUD-22',title:'Sample tail is blank',trace:['peaks.ts:4','EARLY_END','44 kHz']}]},
      {report:{id:'IMG-63',title:'Masks bleed at the edges',trace:['fade.ts:13','NO_CLIP','WebP']},
       candidates:[
         {id:'IMG-24',title:'Edge halo on layer masks',trace:['fade.ts:13','NO_CLIP','WebP']},
         {id:'IMG-15',title:'Alpha spills into border',trace:['mix.ts:35','NO_CLIP','WebP']},
         {id:'IMG-51',title:'Shadow lost on import',trace:['fade.ts:13','NO_ALPHA','PNG']}]},
      {report:{id:'TXT-82',title:'Italic text wraps twice',trace:['wrap.ts:6','DUP_LINE','Italic']},
       candidates:[
         {id:'TXT-17',title:'Second break after italic',trace:['wrap.ts:6','DUP_LINE','Italic']},
         {id:'TXT-38',title:'Line repeats on paste',trace:['edit.ts:3','DUP_LINE','Italic']},
         {id:'TXT-23',title:'Empty row after a link',trace:['wrap.ts:6','NO_TEXT','Bold']}]}
    ]}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .loom{position:absolute;inset:0;isolation:isolate;--u:min(1cqw,1.58cqh);--ghost:color-mix(in srgb,var(--ink) 57%,transparent)}
    .cord{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
    .side{transform-box:fill-box;transform-origin:center}
    .mast{position:absolute;inset:6.8% 0 auto;display:flex;align-items:center;justify-content:center;gap:.22em;font-size:calc(4.5 * var(--u));font-weight:650;line-height:1;letter-spacing:-.075em}
    .mast svg{height:.84em;width:1.02em;color:var(--accent)}
    .inbox{position:absolute;top:21.7%;bottom:16.5%;left:50%;width:min(66cqw,105cqh);transform:translateX(-50%)}
    .pair{position:absolute;inset:0}
    .queue{position:absolute;top:87.4%;left:50%;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);gap:.5em;font-size:calc(1.37 * var(--u));max-width:95%}
    button{display:inline-flex;align-items:center;justify-content:center;min-width:0;gap:.46em;padding:.75em 1.15em;background:none;border:0;border-radius:.72em;white-space:nowrap;letter-spacing:-.013em;font-weight:550;cursor:pointer;color:var(--ghost)}
    button span{overflow:hidden;text-overflow:ellipsis}
    button svg{height:1.15em;width:1.15em;flex:none}
    button[aria-pressed=true]{color:var(--ink);background:color-mix(in srgb,var(--ink) 9%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 9%,transparent)}
    button[aria-pressed=true] svg,button.linked svg{color:var(--accent)}
    button.linked span{text-decoration:line-through}
    button:hover{color:var(--ink)}
    output{position:absolute;top:16.8%;inset-inline:6%;font-size:calc(1.4 * var(--u));letter-spacing:-.018em;text-align:center;color:var(--ghost)}
    @container (max-aspect-ratio:6/5){
      .mast{top:9%;font-size:6.7cqw}
      output{top:18%;font-size:2.28cqw}
      .inbox{width:85cqw;top:23%;bottom:17%}
      .queue{font-size:2cqw}
    }
    @container (max-aspect-ratio:4/5){
      .mast{top:10%;font-size:min(11.9cqw,7.2cqh)}
      output{top:19%;font-size:min(4cqw,2.52cqh)}
      .inbox{width:99cqw;top:25%;bottom:20%}
      .queue{width:93%;gap:.25em;font-size:min(3.55cqw,2.5cqh);top:87.5%}
      button{padding:1em .82em;border-radius:.7em}
    }
  `)
  const page=api.el('div',{class:'loom'},root)
  const art=api.svg('svg',{class:'cord','aria-hidden':true,viewBox:'0 0 1400 900',preserveAspectRatio:'none',fill:'none'},page)
  // Two bundled fibres diverge at each edge. The bend closes as a link is made.
  const sides=[0,1].map(side=>{
    const g=api.svg('g',{},art)
    const warp=api.svg('g',{},g)
    const twist=api.svg('g',{class:'side'},warp)
    const strands=Array.from({length:39},(_,i)=>{
      const u=i/38
      return api.svg('path',{stroke:i===0||i===38?'var(--ink)':'var(--accent)','stroke-width':i%9===0?1.55:.95,
        opacity:.09+.59*Math.pow(Math.sin(Math.PI*(u+.04)),4)+.17*(1-u)},twist)
    })
    return {g,warp,twist,strands}
  })
  let mobile=false,compact=false
  function braid(){
    sides.forEach(({g,warp,strands},i)=>{
      warp.setAttribute('transform',mobile?'scale(1 .73)':compact?'scale(.4 1)':'scale(.7 1)')
      g.setAttribute('transform',mobile?(i?'translate(1400 900) scale(-1 -1)':'translate(0 0)'):
        i?'translate(1400 895) scale(-1 -1)':'translate(0 5)')
      strands.forEach((path,j)=>{
        const u=j/(strands.length-1)
        const d=mobile
          ?'M-90 '+(524-225*u)+' C'+(88+200*u)+' '+(404-220*u)+' '+(10+230*u)+' '+(-151+250*u)+' '+(1130+92*u)+' -67'
          :'M'+(554+238*u)+' -62 C'+(-170+161*u)+' '+(60+358*u)+' '+(535-130*u)+' '+(711-245*u)+' -65 '+(861-484*u)
        path.setAttribute('d',d)
      })
    })
  }
  const mast=api.el('div',{class:'mast'},page)
  const glyph=api.svg('svg',{viewBox:'0 0 56 48','aria-hidden':true,fill:'currentColor'},mast)
  const initial=brandName.toUpperCase().match(/[\p{L}\p{N}]/u)?.[0]||Array.from(brandName)[0]
  if(initial==='M'){
    api.svg('path',{d:'M1 42V7A5 5 0 0 1 9.5 3.5L29 23 48.5 3.5A4.4 4.4 0 0 1 56 6.6V42H45V21L32 34a4.25 4.25 0 0 1-6 0L12 20v22Z'},glyph)
    api.svg('path',{d:'M17 3h12l6 6-6 6Z',fill:'var(--ink)'},glyph)
  }else{
    api.svg('text',{x:28,y:42,'text-anchor':'middle','font-weight':900,'font-size':50,'letter-spacing':0},glyph,initial)
  }
  api.el('span',{},mast,brandName)
  if(brandName!==meta.brand){
    mast.style.whiteSpace='nowrap'
    mast.style.width='max-content'
    mast.style.marginInline='auto'
    function fitName(){
      mast.style.fontSize=''
      const w=page.clientWidth,limit=w*(w<=page.clientHeight*1.2?.775:.56)
      const natural=mast.offsetWidth
      if(limit>0&&natural>limit){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(mast).fontSize)
        mast.style.fontSize=size*limit/natural+'px'
      }
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const status=api.el('output',{'aria-live':'polite'},page)
  const queue=api.el('div',{class:'queue',role:'group','aria-label':'Incoming issues'},page)
  const tray=api.el('div',{class:'inbox'},page)
  const icons=[
    'M3 9v6M7.5 5v14M12 2v20M16.5 7v10M21 10v4',
    'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 4-5 5 6M14 7.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
    'M4 8V4h16v4M12 4v16M8 20h8'
  ]
  let active=0,roll=0
  const entries=meta.defaults.issues.map((fallback,i)=>{
    const data=p.issues?.[i]
    const item=data?.report?.id&&data.report?.title&&data.report.trace?.length&&data.candidates?.length?data:fallback
    const button=api.el('button',{type:'button',title:item.report.title},queue)
    const icon=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},button)
    const path=api.svg('path',{d:icons[i]},icon)
    api.el('span',{},button,item.report.id)
    const box=api.el('div',{class:'pair'},tray)
    const child=api.part('trace-twin',box,{...item,paper:p.paper,ink:p.ink,font:p.font,accent:p.accent})
    const row={button,path,box,child,id:item.report.id,link:null}
    api.on(button,'click',()=>select(i))
    api.on(box,'tracetwinchange',e=>{
      row.link=e.detail.duplicateOf
      summary()
      const a=roll
      api.tween(670,t=>bend(a*(1-t)+Math.sin(Math.PI*t)*.78))
      notify(i)
    })
    api.on(box,'keydown',()=>api.stop())
    api.on(box,'pointerdown',()=>api.stop())
    return row
  })
  function bend(t){
    roll=t
    for(const [i,{twist}] of sides.entries()){
      twist.style.transform='translate('+(mobile?0:compact?-91:-106)+'px,'+(mobile?-207:0)+'px) rotate('+((i?4.7:5.7)*t)+'deg) scaleX('+(1-.075*t)+')'
    }
  }
  function notify(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index,issue:entries[index].id,duplicateOf:entries[index].link},bubbles:true,composed:true}))
  }
  function summary(){
    const n=entries.filter(row=>!row.link).length
    status.textContent=n===0?'All reports linked':n===1?'1 report to review':n+' reports to review'
    entries.forEach(({button,id,box,path,link},i)=>{
      box.style.visibility=i===active?'visible':'hidden'
      box.inert=i!==active
      button.setAttribute('aria-pressed',String(i===active))
      button.setAttribute('aria-label',id+(link?', linked to '+link:', open'))
      button.classList.toggle('linked',!!link)
      path.setAttribute('d',link?'M3 12l6 6L21 5':icons[i])
    })
  }
  function focusPair(delta){
    const box=entries[active].box
    box.style.opacity=String(1-.48*delta)
    box.style.transform='translateY('+(-1.6*delta)+'%)'
  }
  function select(index){
    api.stop()
    if(index===active){bend(0);focusPair(0);return}
    const start=roll
    active=index;summary()
    api.tween(375,t=>{
      focusPair((1-t)**3)
      bend(start*(1-t)+.44*Math.sin(Math.PI*t))
    })
    notify(index)
  }
  api.resize((w,h)=>{mobile=w/h<=.8;compact=w/h<=1.2;braid();bend(roll)})
  summary()
  function seek(t){
    entries[active].child.seek(t)
    focusPair(0)
    bend(Math.sin(t*Math.PI*2))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
