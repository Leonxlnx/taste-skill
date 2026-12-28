export const meta = {
  id:'rouge-repertoire',title:'Rouge repertoire',kind:'component',ratio:1.26,
  tags:['navigation','type','drum','circular','scroll'],
  use:'Loop through the destinations of a small studio or exhibition menu.',
  interaction:'Flick vertically, tap a title or press ↑ and ↓. Enter selects the centered destination.',
  defaults:{paper:'#e20101',ink:'#ffeded',accent:'#ff8b89',font:'"Instrument Serif", "Times New Roman", serif',
    items:['What We Do','Our Studio','Selected Work','Watch film'],duration:2360}
}

export function mount(root,p,api){
  const words=Array.isArray(p.items)&&p.items.length?p.items.map(String):meta.defaults.items
  const n=words.length,center=Math.min(2,n-1)
  const wrap=i=>((i%n)+n)%n
  api.css(`.rouge{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-x pinch-zoom;outline:none;overflow:hidden;mask-image:linear-gradient(transparent,#000 17%,#000 83%,transparent)}
  .rouge:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
  .rouge:active{cursor:grabbing}
  .rouge .line{position:absolute;left:0;top:0;width:max-content;white-space:pre;font-weight:400;line-height:1;letter-spacing:-.03em;transform-origin:left center;font-kerning:normal;pointer-events:none}
  .rouge .ghost{visibility:hidden}
  .rouge .line b{position:absolute;inset:0;font:inherit;color:var(--ink)}`)
  const stage=api.el('div',{class:'rouge',tabindex:0,role:'slider','aria-label':'Destination','aria-orientation':'vertical',
    'aria-valuemin':1,'aria-valuemax':n},root)
  const probe=words.map(word=>api.el('span',{class:'line ghost','aria-hidden':true},stage,word))
  const lanes=Array.from({length:7},()=>{
    const el=api.el('div',{class:'line','aria-hidden':true},stage)
    const dim=api.el('span',{},el)
    dim.style.color='var(--accent)'
    const active=api.el('b',{},el)
    return {el,dim,active,item:-1}
  })
  let width=1,height=1,pitch=1,lengths=[],phase=center,goal=center,drag=null
  const bend=.21
  const ordinate=d=>Math.sin(d*bend)/Math.sin(bend)
  function roll(u){
    phase=u
    const base=Math.round(u),current=wrap(base)
    stage.setAttribute('aria-valuenow',current+1)
    stage.setAttribute('aria-valuetext',words[current])
    lanes.forEach(({el,dim,active,item},j)=>{
      const logical=base+j-3,index=wrap(logical),d=logical-u,dist=Math.abs(d)
      if(item!==index){
        active.textContent=dim.textContent=words[index]
        lanes[j].item=index
      }
      const lift=Math.pow(Math.max(0,1-Math.min(1,dist*dist)),3)
      const y=height*.496+pitch*ordinate(d)
      const x=width*.038+Math.min(width*.148,pitch*.865)*lift
      const fit=Math.min(1,(width*.933-x)/lengths[index])
      const taper=Math.max(0,Math.min(1,2.7-dist))
      const weight=.98*lift+(1-lift)*(.335*Math.exp(-.4*dist*dist))
      el.style.opacity=taper*weight
      active.style.opacity=Math.min(1,lift*1.6)
      const perspective=.95+.05*Math.cos(dist*bend)
      el.style.transform='translate('+x+'px,calc('+y+'px - 50%)) scale('+(fit*perspective)+','+Math.cos(dist*bend)+')'
    })
  }
  function resize(w,h){
    width=Math.max(1,w);height=Math.max(1,h)
    pitch=Math.max(.01,Math.min(height*.22,width*.265))
    stage.style.fontSize=.979*pitch+'px'
    lengths=probe.map(el=>Math.max(1,el.offsetWidth))
    roll(phase)
  }
  api.resize(resize)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted) resize(width,height)})
  function settle(to,notify=true){
    const from=phase
    goal=Math.round(to)
    const remaining=goal-from
    api.tween(Math.min(860,p.duration*.185+Math.abs(remaining)*81),t=>{
      const k=1-Math.pow(1-t,4)*(1+1.4*t)
      roll(from+remaining*k)
    })
    if(notify) root.dispatchEvent(new CustomEvent('select',{detail:{index:wrap(goal)},bubbles:true,composed:true}))
  }
  function getY(e){
    const box=stage.getBoundingClientRect()
    return (e.clientY-box.top)*height/(box.height||1)
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    api.stop()
    stage.focus({preventScroll:true})
    stage.setPointerCapture(e.pointerId)
    const y=getY(e)
    drag={id:e.pointerId,start:y,origin:phase,last:y,time:e.timeStamp,speed:0,moved:false}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId) return
    const y=getY(e),delta=drag.start-y
    if(!drag.moved && Math.abs(delta)<4) return
    drag.moved=true
    const elapsed=Math.max(1,e.timeStamp-drag.time)
    drag.speed=drag.speed*.42+.58*(drag.last-y)/elapsed
    drag.last=y; drag.time=e.timeStamp
    roll(drag.origin+delta/pitch)
  })
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId) return
    const release=drag
    drag=null
    if(!release.moved){
      const offset=(release.start-height*.496)/pitch
      const nearest=Math.asin(Math.max(-.57,Math.min(.57,offset*Math.sin(bend))))/bend
      settle(phase+nearest)
      return
    }
    const momentum=api.reduced||e.timeStamp-release.time>76 ? 0 : release.speed*126/pitch
    settle(phase+Math.max(-2.8,Math.min(2.8,momentum)))
  })
  api.on(stage,'lostpointercapture',e=>{if(drag?.id===e.pointerId){drag=null;settle(goal,false)}})
  api.on(stage,'keydown',e=>{
    let next=goal
    if(e.key==='ArrowDown'||e.key==='ArrowRight') next++
    else if(e.key==='ArrowUp'||e.key==='ArrowLeft') next--
    else if(e.key==='Home') next-=wrap(next)
    else if(e.key==='End') next+=n-1-wrap(next)
    else if(e.key!=='Enter'&&e.key!==' ') return
    e.preventDefault();settle(next)
  })
  function seek(t){
    const k=Math.min(1,Math.max(0,(t-.045)/.905))
    const turn=k*k*(3-2*k)*Math.min(5,n)
    roll(center+turn-.072*Math.sin(2*Math.PI*turn))
    goal=Math.round(phase)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
