export const meta={
  id:'curve-press',title:'Curve press',kind:'component',
  tags:['motion','easing','cubic bezier','CSS'],
  use:'Tune a CSS timing curve against a real motion sample, including anticipation and overshoot.',
  interaction:'Drag either handle, scrub the graph, or edit the CSS field and press Enter. Arrow keys move a focused handle. Play tests the curve. Undo reverts the most recent adjustment.',
  ratio:1.6,defaults:{paper:'#f8e456',ink:'#202018',accent:'#aa2831',font:'IBM Plex Mono, monospace',curve:[.19,.73,.32,1.27],duration:1300}
}

const limit=(v,min,max)=>Math.max(min,Math.min(max,v))
const segment=(a,b,t)=>3*(1-t)*(1-t)*t*a + 3*(1-t)*t*t*b + t*t*t
function easing(x,c) {
  if(x<=0||x>=1)return x
  // Input time is the x coordinate, not the parameter along the cubic.
  let lo=0,hi=1
  for(let i=0;i<20;i++){
    const u=(lo+hi)*.5
    if(segment(c[0],c[2],u)<x)lo=u
    else hi=u
  }
  return segment(c[1],c[3],(lo+hi)*.5)
}

export function mount(root,p,api) {
  api.css(`
    .press{position:absolute;inset:5% 7% 7%;display:grid;grid-template-rows:minmax(0,1fr) 16%;gap:3%;font-size:min(3.05cqw,5.08cqh);user-select:none;--faint:color-mix(in srgb,var(--ink) 24%,transparent)}
    .chart{position:relative;min-width:0;min-height:0}
    .plot,.time{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .plot{pointer-events:none}
    .time{cursor:ew-resize;touch-action:pan-y}
    .knob{position:absolute;width:2.4em;height:2.4em;display:grid;place-items:center;transform:translate(-50%,-50%);cursor:grab;touch-action:none;border-radius:50%}
    .knob:active{cursor:grabbing}
    .knob::before{content:'';display:block;width:.76em;height:.76em;border:max(1.5px,.14em) solid var(--ink);border-radius:50%;background:var(--paper)}
    .knob:active::before,.knob:focus-visible::before{background:var(--ink)}
    .controls{display:flex;align-items:center;gap:3.3%;min-width:0}
    button{display:grid;place-items:center;border:0;aspect-ratio:1;border-radius:50%;height:100%;flex:none;padding:0;cursor:pointer;background:var(--ink);color:var(--paper);font:inherit}
    button svg{width:53%;height:53%}
    .undo{background:none;color:var(--ink)}
    .undo:disabled{opacity:.34;cursor:default}
    input{padding:.52em 0;letter-spacing:-.043em;font:inherit;font-weight:500;min-width:0;flex:1;background:none;color:inherit;border:0;border-bottom:1px solid var(--faint);border-radius:0;text-align:center;user-select:text}
    input[aria-invalid=true]{border-bottom-color:var(--accent);color:var(--accent)}
    input::selection{background:var(--ink);color:var(--paper)}
    :focus-visible{outline:2px solid var(--accent);outline-offset:.14em}
    @media(hover:hover) and (pointer:fine){.knob:hover::before{background:var(--ink)}button:enabled:hover{background:var(--accent);color:var(--paper)}}
    @media(prefers-reduced-motion:no-preference){button:enabled:active{transform:scale(.97)}}
    @container (aspect-ratio < 1/1){.press{inset:12% 7%;font-size:3.21cqw;grid-template-rows:minmax(0,1fr) 11cqw;gap:6%}}
    @container (aspect-ratio > 2/1){.press{left:16%;right:16%}}
  `)
  const wrap=api.el('div',{class:'press'},root)
  const chart=api.el('div',{class:'chart'},wrap)
  const plot=api.svg('svg',{class:'plot',fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},chart)
  const shape=(d,attrs={})=>api.svg('path',{d,...attrs},plot)
  const grid=shape('',{opacity:'.16'})
  const axis=shape('',{opacity:'.55'})
  const arms=shape('',{opacity:'.7'})
  const path=shape('')
  const line=shape('',{stroke:'var(--accent)'})
  const origin=api.svg('circle',{fill:'currentColor'},plot)
  const finish=api.svg('circle',{fill:'currentColor'},plot)
  const marker=api.svg('circle',{fill:'var(--accent)',stroke:'var(--paper)'},plot)
  const trail=shape('',{stroke:'var(--accent)'})
  const block=api.svg('rect',{fill:'var(--ink)',stroke:'none'},plot)
  const slash=shape('',{stroke:'var(--paper)'})
  const time=api.el('div',{class:'time',role:'slider',tabindex:'0','aria-label':'Preview time','aria-valuemin':'0','aria-valuemax':'100'},chart)
  const knobs=[0,1].map(i=>api.el('div',{class:'knob',role:'slider',tabindex:'0','aria-label':(i?'Second':'First')+' control point, left and right for x, up and down for y','aria-valuemin':'0','aria-valuemax':'100'},chart))
  const controls=api.el('div',{class:'controls'},wrap)
  const replay=api.el('button',{type:'button','aria-label':'Play easing',title:'Play easing'},controls)
  const playIcon=api.svg('svg',{viewBox:'0 0 24 24',fill:'currentColor','aria-hidden':'true'},replay)
  api.svg('path',{d:'M7 4.5q0-1.6 1.5-.8L21 11q1.6 1 0 2L8.5 20.3Q7 21.1 7 19.5Z'},playIcon)
  const field=api.el('input',{type:'text','aria-label':'CSS cubic-bezier timing function',spellcheck:'false',autocapitalize:'none',autocomplete:'off',title:'Enter a cubic-bezier value or four comma-separated coordinates'},controls)
  const undo=api.el('button',{class:'undo',type:'button','aria-label':'Undo curve adjustment',title:'Undo curve adjustment'},controls)
  const undoIcon=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.9','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true'},undo)
  api.svg('path',{d:'M9 5 3 11l6 6M4 11h10q7 0 7 7v1'},undoIcon)
  const valid=values=>Array.isArray(values)&&values.length===4&&values.every((v,i)=>Number.isFinite(v)&&(i%2?(v>=-.35&&v<=1.35):(v>=0&&v<=1)))
  const initial=valid(p.curve)?p.curve.slice():meta.defaults.curve.slice()
  const rounded=x=>Math.round(x*100)/100
  const fmt=x=>String(rounded(x)).replace(/^(-?)0\./,'$1.')
  let c=initial.slice(),progress=.39,drag=null, size=null,history=[]
  const set=(el,attrs)=>{for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value)}
  function showField(){
    field.value='cubic-bezier('+c.map(fmt).join(', ')+')'
    field.style.fontSize=Math.min(1.03,34/field.value.length)+'em'
    field.setAttribute('aria-invalid','false')
    field.setCustomValidity('')
  }
  function preview(t){
    progress=limit(t,0,1)
    if(!size)return
    const {x,y,u,bx}=size
    const amount=easing(progress,c),a=x(progress),b=y(amount)
    set(marker,{cx:a,cy:b,r:u*.39,'stroke-width':u*.12})
    set(line,{d:'M'+a+' '+y(0)+'V'+b+'H'+bx,'stroke-dasharray':(u*.21)+' '+(u*.27),'stroke-width':u*.09,opacity:'.85'})
    set(trail,{d:'M'+bx+' '+y(0)+'V'+b,'stroke-width':u*.2})
    const r=u*.92
    set(block,{x:bx-r,y:b-r,width:r*2,height:r*2,rx:r*.19})
    set(slash,{d:'M'+(bx-r*.43)+' '+b+'h'+r*.86,'stroke-width':u*.14})
    set(time,{'aria-valuenow':Math.round(progress*100),'aria-valuetext':Math.round(progress*100)+'% of time, '+Math.round(amount*100)+'% of distance'})
  }
  function draw(){
    if(!size)return
    const {x,y,u}=size
    const point=(a,b)=>x(a)+' '+y(b)
    set(path,{d:'M'+point(0,0)+'C'+point(c[0],c[1])+' '+point(c[2],c[3])+' '+point(1,1),'stroke-width':Math.max(1.6,u*.235)})
    set(arms,{d:'M'+point(0,0)+'L'+point(c[0],c[1])+'M'+point(1,1)+'L'+point(c[2],c[3]),'stroke-width':Math.max(1,u*.10)})
    knobs.forEach((node,i)=>{
      const a=c[i*2],b=c[i*2+1]
      node.style.left=x(a)+'px'
      node.style.top=y(b)+'px'
      set(node,{'aria-valuenow':a*100,'aria-valuetext':'x '+fmt(a)+', y '+fmt(b)})
    })
    undo.disabled=!history.length
    preview(progress)
  }
  function resize(){
    const w=chart.clientWidth,h=chart.clientHeight
    const u=Math.min(w*.037,h*.066),bx=w-u*1.1
    const x=t=>u+(w-6.3*u)*t, y=t=>h*(1.46-t)/1.92
    size={x,y,u,bx}
    let d=''
    for(let i=0;i<=4;i++){
      const n=i/4
      d+='M'+x(n)+' '+y(0)+'V'+y(1)+'M'+x(0)+' '+y(n)+'H'+x(1)
    }
    set(grid,{d,'stroke-width':Math.max(.7,u*.075)})
    set(axis,{d:'M'+bx+' '+y(0)+'V'+y(1)+'M'+(bx-u*.5)+' '+y(0)+'h'+u+'M'+(bx-u*.5)+' '+y(1)+'h'+u,'stroke-width':u*.11})
    set(origin,{cx:x(0),cy:y(0),r:u*.23})
    set(finish,{cx:x(1),cy:y(1),r:u*.23})
    draw()
  }
  function remember(values){
    if(c.every((v,i)=>v===values[i]))return
    history.push(values.slice())
    if(history.length>48)history.shift()
    undo.disabled=false
  }
  function restore(){
    if(!history.length)return
    api.stop()
    c=history.pop()
    showField()
    draw()
  }
  function move(e){
    if(drag?.id!==e.pointerId||!size)return
    const rect=chart.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const {x,y}=size
    const px=(e.clientX-rect.left)*chart.clientWidth/rect.width-drag.ox
    const py=(e.clientY-rect.top)*chart.clientHeight/rect.height-drag.oy
    const a=limit((px-x(0))/(x(1)-x(0)),0,1)
    if(drag.which<0){preview(a);return}
    const k=drag.which*2
    c[k]=rounded(a)
    c[k+1]=rounded(limit((py-y(0))/(y(1)-y(0)),-.35,1.35))
    showField()
    draw()
  }
  function bind(node,which){
    api.on(node,'pointerdown',e=>{
      if(drag||!e.isPrimary||e.button!==0||!size)return
      api.stop()
      node.setPointerCapture(e.pointerId)
      const r=chart.getBoundingClientRect()
      const ox=which<0?0:(e.clientX-r.left)*chart.clientWidth/r.width-size.x(c[which*2])
      const oy=which<0?0:(e.clientY-r.top)*chart.clientHeight/r.height-size.y(c[which*2+1])
      drag={id:e.pointerId,which,before:c.slice(),t:progress,ox,oy}
      if(which<0)move(e)
    })
    api.on(node,'pointermove',move)
    api.on(node,'pointerup',e=>{
      if(drag?.id!==e.pointerId)return
      move(e)
      if(which>=0)remember(drag.before)
      drag=null
    })
    function cancel(){
      c=drag.before
      progress=drag.t
      drag=null
      showField()
      draw()
    }
    for(const name of ['pointercancel','lostpointercapture'])api.on(node,name,e=>{if(drag?.id===e.pointerId)cancel()})
    api.on(node,'keydown',e=>{
      if(e.key==='Escape'&&drag){cancel();return}
      const step=e.shiftKey ? .1 : .01
      const delta={ArrowLeft:-step,ArrowRight:step,ArrowDown:-step,ArrowUp:step}[e.key]
      if(!delta)return
      api.stop()
      e.preventDefault()
      if(which<0){preview(progress+delta);return}
      const old=c.slice()
      const vertical=e.key==='ArrowDown'||e.key==='ArrowUp'
      const k=which*2+Number(vertical)
      c[k]=rounded(limit(c[k]+delta,vertical?-.35:0,vertical?1.35:1))
      remember(old)
      showField()
      draw()
    })
  }
  bind(time,-1)
  knobs.forEach(bind)
  function read(){
    const clean=field.value.trim()
    const match=/^cubic-bezier\s*\(([^()]*)\)$/i.exec(clean)
    const parts=(match?match[1]:clean).split(',').map(s=>s.trim())
    const values=parts.map(Number)
    if(!parts.every(s=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))||!valid(values)){
      field.setAttribute('aria-invalid','true')
      field.setCustomValidity('Enter four values. X ranges from 0 to 1 and Y from −0.35 to 1.35.')
      return false
    }
    const before=c
    c=values.map(rounded)
    remember(before)
    showField()
    draw()
    return true
  }
  api.on(field,'focus',()=>{api.stop();field.select()})
  api.on(field,'keydown',e=>{
    if(e.key==='Enter'){
      e.preventDefault()
      if(read())field.blur()
      else field.reportValidity()
    }else if(e.key==='Escape'){showField();field.blur()}
  })
  api.on(field,'change',()=>{if(!read())showField()})
  api.on(undo,'click',restore)
  function play(){api.tween(p.duration,preview)}
  api.on(replay,'click',play)
  api.on(wrap,'keydown',e=>{
    if(e.target!==field&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();restore()}
  })
  showField()
  api.resize(resize)
  return {seek(t){api.stop();preview(t)},play}
}
