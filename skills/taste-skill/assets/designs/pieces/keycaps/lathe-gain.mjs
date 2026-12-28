export const meta={
  id:'lathe-gain',title:'Lathe gain',kind:'component',ratio:1.26,
  tags:['audio','knurl','volume','rotary'],
  use:'Set trim in one-decibel detents on a machined aluminium encoder.',
  interaction:'Turn the dial or tap its scale. Use arrow keys for one decibel and Page Up or Down for six.',
  defaults:{paper:'#e1e3e1',ink:'#20221f',accent:'#e74221',font:'IBM Plex Mono, monospace',gain:2,duration:2100}
}

export function mount(root,p,api){
  api.css(`
  .lathe{position:absolute;left:50%;top:50%;width:610px;height:492px;transform-origin:center;touch-action:none;user-select:none;cursor:grab;outline:none}
  .lathe:active{cursor:grabbing}
  .lathe:focus-visible .bed{outline:3px solid var(--accent);outline-offset:10px}
  .marks{position:absolute;inset:0;width:100%;height:100%;overflow:visible;font:550 19px var(--font);fill:var(--ink)}
  .bed,.shaft,.index,.shaft:before,.shaft:after,.index:before,.index:after{position:absolute;border-radius:50%}
  .bed{width:326px;height:326px;left:142px;top:102px;background:linear-gradient(145deg,#898985 15%,#fdfdfa 60%);box-shadow:0 2px 3px #fff8,0 -1px 2px #0001}
  .bed:before{content:'';position:absolute;inset:5px;border-radius:50%;background:#272722;box-shadow:inset 4px 8px 9px #111,0 1px 1px #fff}
  .shaft{inset:11px;background:
    repeating-conic-gradient(#10120f77 0 .45deg,#fffe 1.05deg,#2223 1.9deg,transparent 2.4deg),
    conic-gradient(from 28deg,#767676,#eee 9%,#535452 24%,#848582 31%,#2d302f 40%,#ccc 55%,#6b6d6c 71%,white 86%,#777);
    box-shadow:0 5px 0 #353531,5px 10px 10px #10100f65,14px 26px 26px #25272244,22px 40px 45px #24252221}
  .shaft:before{content:'';inset:12px;background:linear-gradient(160deg,#fff,#a9aca6 36%,#f9f9f7 65%,#565954 90%);box-shadow:1px 3px 4px #0007}
  .shaft:after{content:'';inset:16px;background:
    repeating-radial-gradient(closest-side,transparent 0 1px,#17181813 1.35px,transparent 1.6px,#fff2 1.9px,transparent 2.3px),
    conic-gradient(from -50deg,#fafaf9,#b2b4b1 10%,#ecece8 23%,#d1d1cb 32%,#a1a39f 42%,#eee 50%,#b4b6b1 62%,#d7d9d4 72%,#fcfcf7 78%,#b1b2b0 91%,#fafaf9);
    box-shadow:inset 0 0 0 1px #fff9,inset 0 0 9px #0002}
  .index{inset:11px}
  .index:before{content:'';top:10px;left:148px;width:8px;height:56px;background:var(--accent);border-radius:1px 1px 6px 6px;box-shadow:inset 1px 1px 2px #3a150757,1px 1px 1px #fff}
  .index:after{content:'';width:14px;height:14px;left:145px;bottom:40px;background:#a5a69e;box-shadow:inset 1px 1px 3px #36383170,0 1px 1px #fff9}
  .gain{position:absolute;top:439px;width:100%;text-align:center;font:600 22px var(--font);letter-spacing:-.7px;font-variant-numeric:tabular-nums}
  `)
  const dial=api.el('div',{class:'lathe',role:'slider',tabindex:0,'aria-label':'Gain in decibels','aria-valuemin':-24,'aria-valuemax':12},root)
  const svg=api.svg('svg',{class:'marks',viewBox:'0 0 610 492','aria-hidden':'true'},dial)
  const point=(a,r)=>[305+Math.sin(a*Math.PI/180)*r,265-Math.cos(a*Math.PI/180)*r]
  const angle=v=>(v+6)*7.5
  const label=v=>v<0?'−'+(-v):v>0?'+'+v:'0'
  const ticks=[]
  for(let n=-24;n<=12;n++){
    const major=n%6===0
    const a=angle(n),[x1,y1]=point(a,179),[x2,y2]=point(a,major?206:190)
    ticks.push(api.svg('line',{x1,y1,x2,y2,'stroke-width':major?3:1.55},svg))
    if(major){
      const [x,y]=point(a,229)
      api.svg('text',{x,y:y+6,'text-anchor':'middle'},svg,label(n))
    }
  }
  const base=api.el('div',{class:'bed','aria-hidden':'true'},dial)
  api.el('div',{class:'shaft'},base)
  const needle=api.el('div',{class:'index'},base)
  const readout=api.el('div',{class:'gain','aria-hidden':'true'},dial)
  const limit=n=>Math.max(-24,Math.min(12,Math.round(Number(n)||0)))
  const start=limit(p.gain)
  let value,rot,held=null
  function paint(v) {
    rot=v
    needle.style.transform='rotate('+angle(v)+'deg)'
    if(value===limit(v))return
    value=limit(v)
    readout.textContent=label(value)+' dB'
    dial.setAttribute('aria-valuenow',value)
    ticks.forEach((tick,i)=>tick.setAttribute('stroke',i<=value+24?'var(--accent)':'var(--ink)'))
  }
  function report(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:value+24,gain:value},bubbles:true,composed:true}))
  }
  function settle(next,ms=175){
    const from=rot,target=limit(next)
    api.tween(ms,t=>paint(from+(target-from)*(1-(1-t)**3)))
  }
  function read(e){
    const rect=base.getBoundingClientRect()
    const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2
    if(Math.hypot(dx,dy)<rect.width*.12)return
    let a=Math.atan2(dx,-dy)*180/Math.PI
    if(a>135||a< -135) a=value> -6?135:-135
    paint(limit(a/7.5-6))
  }
  api.on(dial,'pointerdown',e=>{
    if(e.button!==0||held!=null)return
    api.stop()
    held=e.pointerId
    dial.setPointerCapture(held)
    read(e)
  })
  api.on(dial,'pointermove',e=>{if(held===e.pointerId)read(e)})
  api.on(dial,'lostpointercapture',e=>{
    if(held!==e.pointerId)return
    held=null
    settle(value)
    report()
  })
  api.on(dial,'keydown',e=>{
    const v={ArrowRight:value+1,ArrowUp:value+1,ArrowLeft:value-1,ArrowDown:value-1,PageUp:value+6,PageDown:value-6,Home:-24,End:12}[e.key]
    if(v==null)return
    e.preventDefault()
    api.stop()
    paint(limit(v))
    report()
  })
  function seek(t){
    const u=t<.37?t/.37:t<.78?(t-.37)/.41:(t-.78)/.22
    const [a,b]=t<.37?[start,-17]:t<.78?[-17,8]:[8,-2]
    const v=a+(b-a)*(.5-.5*Math.cos(Math.PI*u))
    paint(.35*v+.65*Math.round(v))
  }
  api.resize((w,h)=>dial.style.transform='translate(-50%,-50%) scale('+Math.min(w/610,h/492)+')')
  paint(start)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
