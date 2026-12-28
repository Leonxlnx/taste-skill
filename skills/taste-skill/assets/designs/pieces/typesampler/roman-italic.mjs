export const meta = {
  id:'roman-italic',title:'Roman and italic',kind:'text',
  tags:['specimen','variable font','weight','comparison'],
  use:'Compare the roman and italic cuts of a variable family as the balance of weight changes.',
  interaction:'Pull sideways on the specimen or use the arrow keys to trade weight between the two cuts.',
  ratio:1.72,
  defaults:{text:'Ag',paper:'#ffd3da',ink:'#312255',accent:'#f14b27',font:'Fraunces, Georgia, serif',duration:1730}
}

export function mount(root,p,api) {
  const text=String(p.text||'').trim()||meta.defaults.text
  api.css(`
    .pair{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;display:flex;align-items:stretch}
    .pair:focus-visible{outline-offset:-5px}
    .sample{position:relative;display:grid;place-items:center;overflow:hidden}
    .sample + .sample{background:var(--ink);color:var(--paper);font-style:italic}
    .line{line-height:1;letter-spacing:-.05em;position:absolute;top:44%;left:50%;transform-origin:50% 50%;white-space:nowrap;font-optical-sizing:none}
    .mass{position:absolute;bottom:8%;font:500 min(2.15cqw,4.2cqh)/1 "IBM Plex Mono",monospace;font-variant-numeric:tabular-nums;letter-spacing:.015em}
    .pin{position:absolute;top:50%;transform:translate(-50%,-50%);width:min(5.1cqw,10cqh);fill:var(--accent);z-index:1}
    .pin path{stroke:var(--paper);stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}
  `)
  const pair=api.el('div',{class:'pair',role:'slider',tabindex:'0','aria-label':'Roman weight for '+text,'aria-valuemin':'100','aria-valuemax':'900'},root)
  const samples=['Roman','Italic'].map((name,i)=>{
    const holder=api.el('div',{class:'sample','aria-hidden':true},pair)
    const line=api.el('div',{class:'line'},holder,text)
    const mass=api.el('div',{class:'mass'},holder)
    return {holder,line,mass,name}
  })
  const pin=api.svg('svg',{class:'pin',viewBox:'0 0 64 64','aria-hidden':true},pair)
  api.svg('circle',{r:31,cx:32,cy:32},pin)
  api.svg('path',{d:'M24 24 16 32 24 40 M40 24 48 32 40 40'},pin)
  let W=1,H=1,value=.84,pointer=null,origin=0,from=0,moved=false,aim=.84
  const clamp=k=>Math.min(1,Math.max(0,k))
  function set(k) {
    value=clamp(k)
    const weight=Math.round(100+800*value)
    const split=.37+.26*value
    pin.style.left=split*100+'%'
    pair.setAttribute('aria-valuenow',weight)
    pair.setAttribute('aria-valuetext','Roman '+weight+', italic '+(1000-weight))
    for(const [i,sample] of samples.entries()){
      const w=i?1000-weight:weight,share=i?1-split:split
      sample.holder.style.width=share*100+'%'
      sample.mass.textContent=sample.name+' '+w
      sample.line.style.fontSize=Math.min(H*.66,W*.307)+'px'
      sample.line.style.fontWeight=String(w)
      sample.line.style.fontVariationSettings='"opsz" 100, "SOFT" '+Math.round((w-100)/8)+', "WONK" 1'
    }
    const natural=samples.map(s=>s.line.offsetWidth||1)
    samples.forEach(({line},i)=>{
      const scale=Math.min(1,(W*((i?1-split:split)-.092))/natural[i])
      line.style.transform='translate(-50%,-50%) scale('+scale+')'
    })
  }
  api.resize((w,h)=>{W=w||1;H=h||1;set(value)})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)set(value)})
  function glide(to){
    const start=value
    aim=clamp(to)
    api.tween(p.duration*.68,x=>set(start+(aim-start)*x*x*(3-2*x)))
  }
  api.on(pair,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    origin=e.clientX
    from=value
    moved=false
    pointer=e.pointerId
    pair.setPointerCapture(pointer)
  })
  api.on(pair,'pointermove',e=>{
    if(pointer!==e.pointerId)return
    if(Math.abs(e.clientX-origin)>3)moved=true
    if(moved)set(from+(e.clientX-origin)/(W*.26))
  })
  api.on(pair,'pointerup',e=>{
    if(pointer!==e.pointerId)return
    pointer=null
    if(!moved)glide((e.clientX-pair.getBoundingClientRect().left)/W>.5?.125:.875)
    else aim=value
  })
  api.on(pair,'lostpointercapture',()=>{pointer=null})
  api.on(pair,'keydown',e=>{
    const action={ArrowLeft:value-.05,ArrowRight:value+.05,ArrowUp:value+.05,ArrowDown:value-.05,Home:0,End:1,Enter:aim>.5?.125:.875,' ':aim>.5?.125:.875}
    if(!Object.hasOwn(action,e.key))return
    e.preventDefault()
    if(e.key==='Enter'||e.key===' ')glide(action[e.key])
    else {api.stop();aim=clamp(action[e.key]);set(aim)}
  })
  function seek(t){aim=.84-.68*t*t*(3-2*t);set(aim)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
