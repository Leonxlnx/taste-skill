export const meta={
  id:'pincer-gauge',title:'Pincer gauge',kind:'component',ratio:1.55,
  tags:['conversion','crab','industrial','measurement'],
  use:'Convert a stock width between millimetres and decimal inches using a toolmaker’s articulated crab emblem.',
  interaction:'Spread either claw or edit a measurement. The arrow keys adjust the selected field, Enter commits it, and Escape restores the previous value.',
  defaults:{paper:'#eef698',ink:'#1a2636',accent:'#f04e32',font:'Space Grotesk, Arial, sans-serif',width:64,duration:1850}
}
export function mount(root,p,api){
  api.css(`
  .pincer{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:3cqh;padding:6cqh 0 7cqh;align-content:center;user-select:none}
  .pincer svg{width:100%;height:100%;display:block;cursor:ew-resize;touch-action:pan-y}
  .readout{display:flex;align-items:center;justify-content:center;gap:min(3cqw,5cqh);font:500 min(6cqw,9.5cqh)/1 var(--font);letter-spacing:-.07em}
  .readout label{display:flex;align-items:baseline;gap:.22em}
  .readout input{display:block;width:3.85em;font:inherit;letter-spacing:inherit;text-align:right;font-variant-numeric:tabular-nums;padding:.05em 0;line-height:1;border:0;border-bottom:.035em solid;background:transparent;color:inherit;border-radius:0}
  .readout small{font-size:.46em;letter-spacing:-.05em}
  .readout b{font-weight:500;color:var(--accent)}
  @container(max-aspect-ratio:1/1){
    .pincer{padding:8cqh 0;grid-template-rows:minmax(0,1fr) auto;gap:2cqh}
    .readout{flex-direction:column;gap:1.4cqh;font-size:min(11cqw,7.8cqh);align-items:flex-start}
    .readout b{display:none}
  }
  `)
  const shell=api.el('div',{class:'pincer'},root)
  const glyph=api.svg('svg',{viewBox:'0 0 960 470','aria-hidden':'true'},shell)
  const bar=api.el('div',{class:'readout',role:'group','aria-label':'Equivalent lengths'},shell)
  const ink='var(--ink)',acid='var(--paper)',red='var(--accent)'
  const path=(n,d,fill=ink)=>api.svg('path',{d,fill},n)
  const dot=(n,cx,cy,r,fill)=>api.svg('circle',{cx,cy,r,fill},n)
  const turn=(n,t)=>n.setAttribute('transform',t)
  const group=n=>api.svg('g',{},n)
  const limit=x=>Math.min(254,Math.max(0,x))
  const legs=[],arms=[],eyes=[],fields=[],center=group(glyph)
  for(let i=0;i<2;i++){
    const half=group(center)
    if(i)turn(half,'translate(960 0) scale(-1 1)')
    for(let j=0;j<3;j++){
      const leg=group(half)
      path(leg,'M388 269L243 231L186 326L195 331L263 274L357 318Z')
      path(leg,'M251 250L322 279L255 263Z',acid)
      legs.push({leg,j})
    }
    const arm=path(half,'')
    const claw=group(half)
    path(claw,'M-11 0 Q-93 -8 -137 55 Q-183 123 -116 159 C-87 171 -44 133 -57 101 L-92 115 L-84 74 L-53 77 L-53 58 L-20 62 L-26 40 L0 33Z',red)
    path(claw,'M-25 89L-65 132L-103 129Q-100 176 -55 168Q-17 163 -11 116Z',red)
    path(claw,'M-76 21 Q-121 28 -138 97 Q-111 58 -83 48Z',acid)
    dot(claw,-96,137,19,ink);dot(claw,-96,137,8,acid)
    path(claw,'M-11 0H0V36H-11Z')
    arms.push({arm,claw})
    const eye=group(half)
    path(eye,'M406 249L390 150H433L444 247Z')
    dot(eye,411,151,31,ink);dot(eye,411,151,21,acid);dot(eye,417,146,11,ink)
    eyes.push(eye)
    const label=api.el('label',{},bar)
    const edit=api.el('input',{type:'text',inputmode:'decimal',maxlength:8,'aria-label':i?'Inches, 0 to 10':'Millimetres, 0 to 254',autocomplete:'off'},label)
    fields.push(edit)
    api.el('small',{},label,i?'in':'mm')
    if(!i)api.el('b',{'aria-hidden':'true'},bar,'=')
  }
  const carapace=group(glyph)
  path(carapace,'M480 181 Q569 170 645 217L627 237L661 253L630 280L654 301L615 318L628 348L583 357Q480 407 377 357L332 348L345 318L306 301L330 280L299 253L333 237L315 217Q391 170 480 181Z')
  path(carapace,'M480 201Q552 187 606 224Q569 211 544 233L531 215L480 243L429 215L416 233Q391 211 354 224Q408 187 480 201Z',red)
  for(const s of [-1,1]){
    const marks=group(carapace)
    turn(marks,'translate(480 285) scale('+s+' 1)')
    path(marks,'M0 35L114 -24L103 3L0 55Z M0 6L87 -32L70 -7L0 23Z',acid)
    path(marks,'M0 77L66 48L42 75Z',red)
  }
  const rule=path(glyph,'')
  let state=limit(Number(p.width)||0),committed=state,drag=null
  const fmt=(x,i)=>String(Math.round((i?x/25.4:x)*1000)/1000)
  function pose(x,active=-1){
    state=limit(x)
    const t=state/254,left=433-264*t,right=960-left
    rule.setAttribute('d','M'+left+' 25H'+right+'V28H'+left+'Z M'+left+' 26L'+(left+15)+' 17V36Z M'+right+' 26L'+(right-15)+' 17V36Z')
    arms.forEach(({arm,claw},i)=>{
      const x=left-96,y=151
      arm.setAttribute('d','M350 274 Q'+(x-129)+' 265 '+(x-21)+' '+y+' L'+(x+10)+' '+(y+12)+' Q'+(x-61)+' 224 366 226Z')
      turn(claw,'translate('+left+' 10)')
      turn(eyes[i],'rotate('+(-13*t+4)+' 422 212)')
    })
    for(const {leg,j} of legs)turn(leg,'rotate('+(-4-j*23+t*(j%2?7:-6))+' 380 280)')
    turn(carapace,'translate(0 '+(Math.sin(Math.PI*t)*9)+')')
    fields.forEach((v,i)=>{if(i!==active)v.value=fmt(state,i)})
  }
  function commit(value){
    const changed=Math.abs(limit(value)-committed)>.0001
    committed=limit(value)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(committed),millimetres:committed},bubbles:true,composed:true}))
  }
  fields.forEach((f,i)=>{
    const read=()=>Number(f.value.trim().replace(',','.'))*(i?25.4:1)
    api.on(f,'focus',()=>{api.stop();f.select()})
    api.on(f,'input',()=>{if(f.value.trim()&&Number.isFinite(read()))pose(read(),i)})
    api.on(f,'blur',()=>{
      if(f.value===fmt(committed,i)){pose(committed);return}
      const v=read()
      if(f.value.trim()&&Number.isFinite(v)){commit(v);pose(committed)}
      else pose(committed)
    })
    api.on(f,'keydown',e=>{
      if(e.key==='Escape'){pose(committed);f.blur()}
      else if(e.key==='Enter')f.blur()
      else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();pose(state+(i?2.54:1)*(e.key==='ArrowUp'?1:-1));commit(state)
      }
    })
  })
  function finger(e){
    const rect=glyph.getBoundingClientRect(),width=Math.min(rect.width,rect.height*960/470)
    const dx=Math.abs((e.clientX-rect.left-rect.width*.5)*960/Math.max(1,width))
    return limit((dx-47)*254/264)
  }
  api.on(glyph,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX,mm:state}
    glyph.setPointerCapture(e.pointerId)
    const rect=glyph.getBoundingClientRect()
    drag.sign=e.clientX<rect.left+rect.width/2?-1:1
    drag.unit=960*254/264/Math.max(1,Math.min(rect.width,rect.height*960/470))
  })
  api.on(glyph,'pointermove',e=>{
    if(drag?.id===e.pointerId)pose(drag.mm+(e.clientX-drag.x)*drag.sign*drag.unit)
  })
  api.on(glyph,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const end=Math.abs(e.clientX-drag.x)<4?finger(e):state,start=state
    drag=null;commit(Math.round(end*10)/10)
    api.tween(p.duration*.3,t=>pose(start+(committed-start)*(1-(1-t)**3)))
  })
  api.on(glyph,'pointercancel',()=>{drag=null;pose(committed)})
  const entry=state
  function seek(t){pose(entry+(203.2-entry)*t-44*Math.sin(2*Math.PI*t)*Math.sin(t*Math.PI));committed=state}
  seek(0)
  return{seek,play(){api.tween(p.duration,t=>seek(t*t*(3-2*t)))}}
}
