export const meta={
  id:'city-sundial',title:'City sundial',kind:'component',
  tags:['architecture','light','photography','typography'],
  use:'Cast light through a tall window across an architectural photograph and its inscription.',
  interaction:'Move the sun along its arc by dragging or tapping the picture. Arrow keys shift the light, Home and End take it across the wall.',
  ratio:1.75,
  defaults:{
    paper:'#F2F1DF',ink:'#152138',accent:'#DBF25E',font:'"Archivo", Arial, sans-serif',
    images:['@city/5'],lines:['Even the wall','keeps time.'],duration:2100
  }
}

export function mount(root,p,api){
  api.css(`
    .wall {position:absolute;inset:0;background:var(--ink);color:var(--paper);overflow:hidden;
      user-select:none;touch-action:pan-y;cursor:ew-resize;-webkit-tap-highlight-color:transparent}
    .wall:focus-visible {outline:.65cqmin solid var(--accent);outline-offset:-1.3cqmin}
    .wall .plane {position:absolute;inset:0;pointer-events:none;background:var(--ink);isolation:isolate}
    .plane img {display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
      object-position:50% 49%;filter:grayscale(1) contrast(1.2);mix-blend-mode:luminosity;opacity:.46}
    .plane .inscription {position:absolute;left:5.7%;bottom:10%;width:89%;display:block;
      font:600 min(11.9cqw,20cqh)/.93 var(--font);letter-spacing:-.069em;white-space:pre}
    .wall .lit {background:var(--paper);color:var(--ink)}
    .lit img {opacity:.53;filter:grayscale(.85) contrast(.9) brightness(1.44)}
    .plane::after {content:"";position:absolute;inset:0;z-index:-1;background:var(--ink);opacity:.28}
    .lit::after {background:var(--accent);opacity:.21}
    .wall .sun {position:absolute;width:9cqmin;aspect-ratio:1;border-radius:50%;
      transform:translate(-50%,-50%);background:var(--accent);pointer-events:none}
    .wall .sun::after {content:"";position:absolute;inset:-1.1cqmin;border:max(1px,.12cqmin) solid currentColor;
      border-radius:50%;opacity:0}
    .wall:is(:focus-visible,:hover) .sun::after {opacity:.8}
    @container (max-aspect-ratio:1/1){.plane .inscription{bottom:15%}}
  `)
  const lines=meta.defaults.lines.map((s,i)=>String(p.lines?.[i]??s))
  const stage=api.el('div',{class:'wall',tabindex:'0',role:'slider','aria-label':lines.join(' ')+' Sun position',
    'aria-valuemin':0,'aria-valuemax':100},root)
  const planes=[]
  const copy=[]
  for(let i=0;i<3;i++){
    const pane=api.el('div',{class:i?'plane lit':'plane','aria-hidden':true},stage)
    api.el('img',{src:p.images?.[0]||null,alt:'',draggable:false},pane)
    const line=api.el('span',{class:'inscription'},pane,lines.join('\n'))
    planes.push(pane)
    copy.push(line)
  }
  const sun=api.el('span',{class:'sun','aria-hidden':true},stage)
  function fit(){
    const line=copy[0]
    line.style.width='max-content'
    const natural=line.offsetWidth
    const f=Math.min(1,stage.clientWidth*.89/Math.max(1,natural))
    for(const word of copy){
      word.style.width='max-content'
      word.style.transformOrigin='left bottom'
      word.style.transform='scale('+f+')'
    }
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  let t=0,pointer=null
  function draw(v){
    t=Math.min(1,Math.max(0,v))
    const hour=2*t-1
    const tilt=hour*54
    const origin=48+hour*6
    const width=40+Math.abs(hour)*10
    // Two panes on the same projecting plane. The mullion widens towards the floor.
    function pane(el,a,b){
      const top=k=>origin+width*k
      const foot=k=>origin+tilt+(width+12)*k
      el.style.clipPath='polygon('+top(a)+'% 0,'+top(b)+'% 0,'+foot(b)+'% 100%,'+foot(a)+'% 100%)'
    }
    pane(planes[1],-.54,.235)
    pane(planes[2],.269,.495)
    sun.style.left=(8+84*t)+'%'
    sun.style.top=(10.5+hour*hour*18)+'%'
    stage.setAttribute('aria-valuenow',String(Math.round(t*100)))
    stage.setAttribute('aria-valuetext',t<.45?'Morning':t>.55?'Afternoon':'Noon')
  }
  function move(q,ms){
    const from=t
    api.tween(ms,x=>draw(from+(q-from)*x*x*(3-2*x)))
  }
  function toSun(e){
    const rect=stage.getBoundingClientRect()
    return Math.max(0,Math.min(1,((e.clientX-rect.left)/Math.max(1,rect.width)-.08)/.84))
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    pointer={id:e.pointerId,x:e.clientX,drag:false}
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==pointer?.id)return
    if(!pointer.drag&&Math.abs(e.clientX-pointer.x)<3)return
    pointer.drag=true;draw(toSun(e))
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==pointer?.id)return
    if(!pointer.drag)move(toSun(e),Math.min(810,p.duration*.5))
    pointer=null
  })
  api.on(stage,'pointercancel',()=>{pointer=null})
  api.on(stage,'keydown',e=>{
    const k=e.key
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(k))return
    e.preventDefault();api.stop()
    const step=(k==='ArrowRight'||k==='ArrowUp') ? .05 : -.05
    draw(k==='Home'?0:k==='End'?1:t+step)
  })
  draw(0)
  return {seek:draw,play(){move(t<.5?1:0,p.duration)}}
}
