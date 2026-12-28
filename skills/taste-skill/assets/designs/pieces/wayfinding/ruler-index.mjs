export const meta = {
  id:'ruler-index', title:'Ruler index', kind:'component', ratio:.87,
  tags:['navigation','type','ruler','selection','scrub'],
  use:'Choose a chapter or collection from a calibrated index.',
  interaction:'Tap a title, slide along the rule, or use the arrow keys to select a chapter.',
  defaults:{paper:'#f5f5f7',ink:'#1e1e20',accent:'#1e1e20',font:'"DM Sans", Arial, sans-serif',
    items:['Carousels','Rings','Grids','Rolls','Fields','Reveals','Trails'],duration:1900}
}

export function mount(root,p,api){
  const words = p.items?.length && Array.isArray(p.items) ? p.items.map(String) : meta.defaults.items
  const n=words.length
  api.css(`.rule-index{position:absolute;inset:0;overflow:hidden;touch-action:pan-x pinch-zoom;user-select:none;cursor:pointer;outline:none}
  .rule-index:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  .rule-index .entry{position:absolute;left:0;top:0;width:max-content;white-space:pre;pointer-events:none;transform-origin:left center;letter-spacing:-.048em;font-weight:600;line-height:1;font-kerning:normal}
  .rule-index .ticks,.rule-index .needle{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}
  .rule-index .ticks{width:100%;height:100%}
  .rule-index .needle{color:var(--accent)}
  .rule-index:active{cursor:ns-resize}`)
  const stage=api.el('div',{class:'rule-index',tabindex:0,role:'listbox','aria-label':'Chapter','aria-orientation':'vertical'},root)
  const rail=api.svg('svg',{class:'ticks','aria-hidden':true},stage)
  const rows=words.map((word,i)=>api.el('div',{id:'rule-entry-'+i,class:'entry',role:'option'},stage,word))
  const arrow=api.svg('svg',{class:'needle',viewBox:'0 0 80 80','aria-hidden':true},stage)
  api.svg('path',{d:'M3 40H69M40 10L70 40 40 70',stroke:'currentColor','stroke-width':9.2,fill:'none'},arrow)

  let width=1,height=1,pitch=1,span=1,start=0,left=0,offset=0,position=0,selected=0,preview=0
  let lengths=[],marks=[],drag=null
  const limit=x=>Math.max(0,Math.min(n-1,x))
  const focusAt=x=>Math.max(0,Math.min(1,1-Math.abs(x)))
  function render(x){
    position=limit(x)
    const nearest=Math.round(position)
    offset=Math.max(0,Math.min(n-span,position-(span-1)/2))
    const y=start+(position-offset)*pitch
    stage.setAttribute('aria-activedescendant','rule-entry-'+nearest)
    arrow.style.transform='translate('+ (left+.10*pitch)+'px,'+(y-.368*pitch)+'px)'
    rows.forEach((row,i)=>{
      const d=Math.abs(i-position),weight=focusAt(d),q=weight*weight*(3-2*weight)
      const cy=start+(i-offset)*pitch
      // The incoming and outgoing words both leave space for the arrowhead.
      const clearance=Math.min(1,weight*2.35)
      const x0=left+1.12*clearance*clearance*(3-2*clearance)*pitch
      const fade=Math.min(1,Math.max(0,Math.min(cy,height-cy)/(.68*pitch)))
      const opacity=(Math.max(.09,.69-.61*d/Math.max(3,span-1))*(1-q)+q)*fade
      row.style.opacity=opacity
      row.style.transform='translate('+x0+'px,calc('+cy+'px - 50%)) scaleX('+Math.min(1,(width*.943-x0)/lengths[i])+')'
      row.setAttribute('aria-selected',i===nearest?'true':'false')
    })
    marks.forEach(({line,cy})=>{
      const dist=Math.abs(cy-y)/pitch
      const strength=1-Math.min(1,Math.max(0,(dist-.68)/.62))
      const q=strength*strength*(3-2*strength)
      line.setAttribute('x2',left-(.16-.10*q)*pitch)
      line.setAttribute('opacity',.13+.61*q)
    })
  }
  function layout(w,h){
    width=Math.max(1,w); height=Math.max(1,h)
    span=Math.min(n,Math.max(3,Math.round(height*.905/(width*.15))))
    pitch=Math.max(.01,Math.min(height*.905/span,width*.17))
    start=(height-(span-1)*pitch)/2+.021*height
    left=Math.max(width*.115,(width-6.65*pitch)/2+.74*pitch)
    arrow.style.width=arrow.style.height=.795*pitch+'px'
    rows.forEach(row=>{row.style.fontSize=1.015*pitch+'px';row.style.transform='none'})
    lengths=rows.map(row=>Math.max(1,row.offsetWidth))
    rail.replaceChildren()
    const count=Math.max(1,span*9)
    marks=Array.from({length:count},(_,i)=>{
      const cy=start+(i/9-.439)*pitch
      const line=api.svg('line',{x1:left-.26*pitch,y1:cy,y2:cy,stroke:'currentColor','stroke-width':Math.max(.65,.0104*pitch)},rail)
      return {line,cy}
    })
    render(position)
  }
  api.resize(layout)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted) layout(width,height)})

  function emit(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function move(to,notify=false){
    to=limit(Math.round(to))
    const from=position
    preview=to
    if(notify) selected=to
    api.tween(Math.min(630,p.duration*.24+Math.abs(from-to)*26),t=>{
      render(from+(to-from)*(1-Math.pow(1-t,4)))
    })
    if(notify) emit(to)
  }
  function read(e){
    const r=stage.getBoundingClientRect()
    return limit(offset+((e.clientY-r.top)*height/(r.height||1)-start)/pitch)
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    api.stop()
    const box=stage.getBoundingClientRect()
    drag={id:e.pointerId,first:e.clientY,target:read(e),step:pitch*(box.height||1)/height,moved:false}
    stage.setPointerCapture(e.pointerId)
    stage.focus({preventScroll:true})
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id===e.pointerId) {
      const dy=e.clientY-drag.first
      if(Math.abs(dy)<3&&!drag.moved)return
      drag.moved=true
      render(drag.target+dy/drag.step)
      return
    }
    if(drag!==null || e.pointerType!=='mouse' || span<n) return
    const to=Math.round(read(e))
    if(preview!==to) move(to)
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==drag?.id) return
    const value=drag.moved?position:drag.target
    drag=null
    move(Math.round(value),true)
  })
  api.on(stage,'lostpointercapture',e=>{if(e.pointerId===drag?.id){drag=null;move(selected)}})
  api.on(stage,'pointerleave',()=>{if(drag===null && preview!==selected) move(selected)})
  api.on(stage,'keydown',e=>{
    let to=selected
    if(e.key==='ArrowDown'||e.key==='ArrowRight') to++
    else if(e.key==='ArrowUp'||e.key==='ArrowLeft') to--
    else if(e.key==='End') to=n-1
    else if(e.key==='Home') to=0
    else if(e.key!=='Enter'&&e.key!==' ') return
    e.preventDefault();move(to,true)
  })
  function seek(t){
    const travel=Math.min(n-1,span-1)
    const v=Math.max(0,Math.min(1,(t-.045)/.885))
    const raw=travel*(v*v*(3-2*v))
    const frac=raw-Math.floor(raw)
    render(Math.floor(raw)+frac*frac*(3-2*frac))
    selected=preview=Math.round(position)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
