export const meta={
  id:'sottovoce-light',title:'Sottovoce • First light',brand:'Sottovoce',kind:'layout',role:'opening',
  parts:['carbon-arc'],ratio:1.72,
  tags:['subtitles','localization','cinema','photography'],
  use:'Compare translated subtitles on the same archival still and find a clear place for the line.',
  interaction:'Switch languages, then pull the subtitle up or down. Use its arrow keys for finer shifts. Drag the projected name to aim its light.',
  defaults:{brandName:'Sottovoce',paper:'#100f0d',ink:'#fffdf0',accent:'#ffdc6b',font:'"Bodoni Moda",Georgia,serif',
    images:['@people/2'],alt:'Light crossing the floor of a locomotive roundhouse',
    label:'Subtitles',languages:['English','Français','Deutsch'],codes:['en','fr','de'],
    lines:['The first light comes in sideways.','La première lumière entre de biais.','Das erste Licht fällt schräg ein.'],
    position:72,duration:6600}
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .screen{position:absolute;inset:0;isolation:isolate;overflow:hidden;font-family:"DM Sans",Arial,sans-serif}
    .still{position:absolute;inset:-3%;width:106%;height:106%;object-fit:cover;object-position:50% 52%;
      filter:saturate(.88) contrast(1.05);z-index:-3}
    .screen:before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;
      background:linear-gradient(to bottom,color-mix(in srgb,var(--paper) 64%,transparent),transparent 58%,color-mix(in srgb,var(--paper) 89%,transparent))}
    .beam{position:absolute;top:-3%;height:55%;left:-6%;width:112%;mix-blend-mode:screen;
      mask-image:linear-gradient(to bottom,#000 76%,transparent)}
    .beam:focus-within{mask-image:none;outline:2px solid var(--ink);outline-offset:-3.8cqh}
    .rail{position:absolute;left:4%;right:4%;top:44%;bottom:16%}
    .cue{position:absolute;display:flex;justify-content:center;align-items:center;gap:.45em;left:0;right:0;height:50%;
      text-align:center;transform:translateY(-50%);cursor:ns-resize;user-select:none;touch-action:pan-x;
      font-weight:550;letter-spacing:-.02em;line-height:1.2;text-shadow:0 .04em .14em #000,0 1px 5px #000b}
    .cue span{overflow-wrap:anywhere;white-space:pre-line;text-wrap:balance;max-width:89%}
    .cue svg{width:.43em;height:.78em;flex:none;stroke:var(--accent);fill:none;stroke-width:1.8;
      filter:drop-shadow(0 1px 2px #000);transition:transform .24s}
    .cue:hover svg,.cue:focus-visible svg{transform:scale(1.25)}
    .cue:focus-visible{outline-offset:0}
    .tracks{position:absolute;bottom:3.85%;left:5%;right:5%;display:flex;justify-content:center;
      gap:1.3em;align-items:center;height:8%;font-weight:500;line-height:1.16;letter-spacing:-.03em}
    .tracks strong{font-weight:inherit;opacity:.72}
    button{position:relative;cursor:pointer;letter-spacing:inherit;padding:.45em .06em;min-height:min(44px,9cqh);border:0;background:none}
    button[aria-pressed=true]{color:var(--accent)}
    button:after{content:'';position:absolute;left:.04em;right:.04em;bottom:.22em;background:currentColor;
      height:max(1px,.07em);transform:scaleX(0);transition:transform .25s}
    button[aria-pressed=true]:after,button:hover:after{transform:scaleX(1)}
    @container(max-aspect-ratio:1/1){
      .beam{left:-10%;width:120%;top:0;height:40%}
      .still{object-position:53% center}
      .rail{top:36%;bottom:22%}
      .tracks{height:13%;bottom:3.6%;gap:0 1.05em;flex-wrap:wrap;align-content:center}
      .tracks strong{width:100%;text-align:center;margin-bottom:.3em}
    }
  `)
  const stage=api.el('section',{class:'screen','aria-label':name+' subtitles'},root)
  if(p.images?.[0])api.el('img',{class:'still',src:p.images[0],alt:p.alt,draggable:false},stage)
  const beam=api.el('div',{class:'beam'},stage)
  const title=api.part('carbon-arc',beam,{text:name,ink:p.accent,accent:p.accent,paper:'transparent',
    font:p.font,duration:p.duration})
  const rail=api.el('div',{class:'rail'},stage)
  const cue=api.el('div',{class:'cue',role:'slider',tabindex:0,'aria-label':'Subtitle height',
    'aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100},rail)
  function grip(){
    const svg=api.svg('svg',{viewBox:'0 0 16 28','aria-hidden':true},cue)
    api.svg('path',{d:'M2 10L8 4L14 10M2 18L8 24L14 18'},svg)
  }
  grip()
  const line=api.el('span',{},cue)
  grip()
  const group=api.el('div',{class:'tracks',role:'group','aria-label':p.label},stage)
  api.el('strong',{},group,p.label)
  const lines=Array.isArray(p.lines)&&p.lines.length?p.lines.slice(0,4):meta.defaults.lines
  const tracks=lines.map((_,i)=>{
    const label=String(p.languages?.[i]||p.codes?.[i]||meta.defaults.languages[i]||'Original')
    const button=api.el('button',{type:'button',lang:p.codes?.[i]},group,label)
    api.on(button,'click',()=>choose(i))
    api.on(button,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      const next=(i+tracks.length+(e.key==='ArrowRight'?1:-1))%tracks.length
      tracks[next].focus()
      choose(next)
    })
    return button
  })
  let current=-1,position=0,held
  function fit(){
    const w=cue.clientWidth,h=cue.clientHeight
    if(!w||!h)return
    let lo=2,hi=Math.min(w*.067,root.clientHeight*.055)
    for(let i=0;i<9;i++){
      const n=(lo+hi)*.5
      cue.style.fontSize=n+'px'
      if(line.offsetHeight>h*.94||cue.scrollWidth>w+1)hi=n
      else lo=n
    }
    cue.style.fontSize=lo+'px'
  }
  function fitTracks(){
    const w=group.clientWidth,h=group.clientHeight
    if(!w||!h)return
    const narrow=root.clientWidth<=root.clientHeight
    group.style.flexWrap=narrow?'wrap':'nowrap'
    let lo=1,hi=Math.min(w*(narrow?.053:.024),root.clientHeight*.029)
    for(let i=0;i<9;i++){
      const n=(lo+hi)*.5
      group.style.fontSize=n+'px'
      if(group.scrollWidth>w+1||tracks[0].offsetTop!==tracks.at(-1).offsetTop)hi=n
      else lo=n
    }
    group.style.fontSize=lo+'px'
  }
  function place(n){
    position=Math.max(0,Math.min(100,Math.round(n)))
    cue.style.top=position+'%'
    cue.setAttribute('aria-valuenow',100-position)
    cue.setAttribute('aria-valuetext',line.textContent+' — '+(100-position)+'% up')
  }
  function show(i){
    if(i===current)return
    current=i
    line.textContent=String(lines[i]??'')
    line.lang=p.codes?.[i]||''
    tracks.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    place(position)
    fit()
  }
  function choose(i){
    api.stop();show(i)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(cue,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    held={id:e.pointerId,y:e.clientY,position}
    cue.setPointerCapture(e.pointerId)
  })
  api.on(cue,'pointermove',e=>{
    if(held?.id===e.pointerId)place(held.position+(e.clientY-held.y)*100/Math.max(1,rail.clientHeight))
  })
  api.on(cue,'lostpointercapture',()=>{held=null})
  api.on(cue,'keydown',e=>{
    const d=e.shiftKey?10:2
    const value={ArrowUp:position-d,ArrowRight:position-d,ArrowDown:position+d,ArrowLeft:position+d,
      Home:100,End:0,Escape:+p.position||0}[e.key]
    if(typeof value==='number'){e.preventDefault();api.stop();place(value)}
  })
  const initial=Math.max(0,Math.min(100,+p.position||0))
  function seek(t){
    title.seek(t)
    show(Math.min(lines.length-1,Math.floor(t*lines.length)))
    place(initial-(api.reduced?0:Math.min(56,initial)*Math.sin(Math.PI*t)**4))
  }
  function size(){fit();fitTracks()}
  api.on(beam,'pointerdown',()=>api.stop())
  api.on(beam,'keydown',()=>api.stop())
  show(0);place(initial)
  api.resize(size)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)size()})
  return {seek,play(){api.tween(p.duration,seek)},destroy(){held=null;api.stop()}}
}
