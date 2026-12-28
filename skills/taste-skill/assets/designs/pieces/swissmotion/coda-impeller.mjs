export const meta={
  id:'coda-impeller',title:'Coda impeller',kind:'component',ratio:1.72,
  tags:['recital','programme','rotary','identity'],
  use:'Select a movement of a three-part work by turning its segmented concert emblem.',
  interaction:'Turn the fan in either direction, tap a title, or use the arrow keys to open a movement.',
  defaults:{paper:'#151516',ink:'#f8eedb',accent:'#fa5134',font:'DM Sans, Arial, sans-serif',titles:['Canon','Fugue','Coda'],parts:['Two violas','String quartet','Solo cello'],duration:1250}
}
export function mount(root,p,api) {
  api.css(`
    .programme{position:absolute;inset:0;display:grid;grid-template-columns:55% 45%;align-items:center}
    .rotor{width:min(56cqw,97cqh);aspect-ratio:1;justify-self:center;cursor:grab;touch-action:pan-y;user-select:none;outline-offset:-3px}
    .rotor:active{cursor:grabbing}
    .rotor svg{display:block;width:100%;height:100%;pointer-events:none}
    .movements{margin:0 6% 0 3%;min-width:0}
    .movements button{display:block;color:var(--ink);border:0;background:none;text-align:left;width:100%;padding:.05em 0;cursor:pointer;font-size:min(11.9cqw,22.7cqh);line-height:.91;font-weight:700;letter-spacing:-.081em}
    .movements button:focus-visible{outline-offset:1px}
    .movements span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:.07em;padding-right:.05em}
    .movements .score{font-weight:500;letter-spacing:-.035em;font-size:.313em;line-height:1.15;padding:0;overflow:hidden}
    .movements button:hover span:first-child{color:var(--accent)}
    @container (aspect-ratio < 11/10){
      .programme{grid-template-columns:100%;grid-template-rows:55% 45%}
      .rotor{width:min(94cqw,55cqh)}
      .movements{width:93%;margin:0 auto}
      .movements button{font-size:min(18cqw,11.3cqh);display:flex;align-items:baseline;gap:.18em}
      .movements .score{flex:1}
    }
  `)
  const wrap=api.el('div',{class:'programme'},root)
  const dial=api.el('div',{class:'rotor',role:'slider',tabindex:'0','aria-valuemin':'1','aria-valuemax':'3','aria-label':'Movement'},wrap)
  const fan=api.svg('svg',{viewBox:'-250 -250 500 500','aria-hidden':'true'},dial)
  const menu=api.el('div',{class:'movements'},wrap)
  // Twenty-four curved slits. Each edge arrives at the hub one eighth of a turn later.
  function point(r,a){return [r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)].join(' ')}
  const blades=Array.from({length:24},(_,j)=>{
    const d=`M${point(238,0)} A238 238 0 0 1 ${point(238,10.5)} Q${point(102,10.5)} ${point(42,59.5)} A42 42 0 0 0 ${point(42,49)} Q${point(102,0)} ${point(238,0)}Z`
    return api.svg('path',{d,fill:j<8?'var(--accent)':'var(--ink)'},fan)
  })
  const title=i=>p.titles?.[i]||meta.defaults.titles[i]
  const part=i=>p.parts?.[i]||meta.defaults.parts[i]
  const entries=[0,1,2].map(i=>{
    const row=api.el('button',{type:'button','aria-label':title(i)+', '+part(i)},menu)
    api.el('span',{},row,title(i))
    const partName=api.el('span',{class:'score'},row,part(i))
    api.on(row,'click',()=>choose(i))
    api.on(row,'keydown',e=>keys(e,true))
    return {row,partName}
  })
  const mod=x=>(x%3+3)%3
  const soft=x=>x*x*(3-2*x)
  let turn=0,selection=-1,grab=null
  function rotate(v) {
    turn=v
    const n=mod(Math.round(v))
    const bend=Math.sin(v*Math.PI*2)*16
    blades.forEach((slit,j)=>{
      const phi=j*15+v*120-60+bend*Math.sin(j*Math.PI/12)
      slit.setAttribute('transform',`rotate(${phi})`)
    })
    entries.forEach(({row,partName},i)=>{
      const w=soft(Math.max(0,1-Math.abs(mod(v-i+1.5)-1.5)))
      row.style.color=`color-mix(in srgb,var(--ink),var(--accent) ${100*w}%)`
      partName.style.height=1.38*w+'em'
      partName.style.opacity=w
    })
    if(n===selection)return
    selection=n
    entries.forEach(({row},i)=>row.setAttribute('aria-pressed',String(i===n)))
    dial.setAttribute('aria-valuenow',n+1)
    dial.setAttribute('aria-valuetext',title(n)+', '+part(n))
  }
  function choose(index) {
    const start=turn,arc=mod(index-start+1.5)-1.5
    api.tween(p.duration*.6,t=>rotate(start+arc*soft(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function keys(e,focus) {
    const target={ArrowRight:mod(selection+1),ArrowDown:mod(selection+1),ArrowLeft:mod(selection-1),ArrowUp:mod(selection-1),Home:0,End:2,' ':mod(selection+1),Enter:mod(selection+1)}[e.key]
    if(target==null||focus&&[' ','Enter'].includes(e.key))return
    e.preventDefault()
    if(focus)entries[target].row.focus({preventScroll:true})
    choose(target)
  }
  api.on(dial,'keydown',e=>keys(e,false))
  function angle(e){
    const r=dial.getBoundingClientRect()
    return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)
  }
  api.on(dial,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    dial.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,angle:angle(e),total:0}
  })
  api.on(dial,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const a=angle(e),d=a-grab.angle
    grab.angle=a
    const step=Math.atan2(Math.sin(d),Math.cos(d))*1.5/Math.PI
    grab.total+=Math.abs(step)
    rotate(turn+step)
  })
  api.on(dial,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    choose(grab.total<.055?mod(selection+1):selection)
    grab=null
  })
  api.on(dial,'lostpointercapture',()=>{if(grab){grab=null;rotate(Math.round(turn))}})
  function seek(t){rotate(soft(Math.min(1,t*2))+soft(Math.max(0,t*2-1)))}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
