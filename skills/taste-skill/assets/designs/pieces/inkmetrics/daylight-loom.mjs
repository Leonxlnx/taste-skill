export const meta={
  id:'daylight-loom',title:'Daylight loom',kind:'component',ratio:1.75,
  tags:['light','time','astronomy','seasons'],
  use:'A sample year of sunrise and sunset times, in minutes after midnight. Each vertical thread spans a day. The pale interval is daylight.',
  interaction:'Scrub across the year or use arrow keys to read a month. The sky between observations is interpolated.',
  defaults:{paper:'#231435',ink:'#ffeedf',accent:'#aa83ed',font:'Instrument Serif, Georgia, serif',duration:6700,
    label:'daylight',initial:8,
    months:[['January',505,968],['February',455,1030],['March',391,1089],['April',314,1155],['May',248,1216],['June',213,1257],['July',235,1248],['August',284,1190],['September',342,1113],['October',401,1035],['November',465,975],['December',510,946]]}
}
export function mount(root,p,api){
  const minute=m=>Math.max(0,Math.min(1440,Math.round(Number(m)||0)))
  const data=(p.months?.length?p.months:meta.defaults.months).slice(0,24).map(([m,a,b])=>{
    const dawn=minute(a),dusk=Math.max(dawn,minute(b))
    return {m:String(m),dawn,dusk}
  })
  const n=data.length, clamp=x=>Math.max(0,Math.min(n-1,x))
  const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  api.css(`
    .year{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-5px}
    .year svg,.weft{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .weft{background:repeating-linear-gradient(90deg,transparent 0 calc(.82cqw - 1px),color-mix(in srgb,var(--paper) 11%,transparent) 0 .82cqw)}
    .length{position:absolute;inset:23% 0 23%;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1;color:var(--paper);text-shadow:0 0 .08em var(--ink)}
    .duration{font-size:min(18cqw,24cqh);letter-spacing:-.018em;line-height:.98;font-variant-numeric:lining-nums}
    .month{font-size:min(4.4cqw,6cqh);max-width:80%;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .month em{font-size:.77em;font-style:normal}
    .clock,.calendar{font-family:'IBM Plex Mono',monospace;font-size:min(3.2cqh,3cqw);font-variant-numeric:tabular-nums}
    .clock{position:absolute;transform:translate(-50%,0);color:var(--ink);display:flex;gap:.45em;align-items:center;white-space:nowrap;line-height:1;pointer-events:none}
    .rise{top:5%}.set{bottom:13%}
    .calendar{position:absolute;bottom:2.5%;display:flex;width:100%;color:var(--ink);text-align:center;pointer-events:none}
    .calendar span{flex:1;min-width:0;opacity:.66}
    .calendar span.now{opacity:1;color:var(--accent);font-weight:bold;text-decoration:underline;text-underline-offset:.2em}
    @container(aspect-ratio < 1){.month{font-size:6.5cqw}.clock,.calendar{font-size:3.75cqw}.duration{font-size:21cqw}}
  `)
  const stage=api.el('div',{class:'year',role:'slider',tabindex:'0','aria-label':'Daylight by month','aria-valuemin':1,'aria-valuemax':n},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 1200 1000',preserveAspectRatio:'none','aria-hidden':true},stage)
  const defs=s('defs',{},svg)
  const grad=s('linearGradient',{id:'daylight-loom-twilight',x1:0,x2:0,y1:0,y2:1},defs)
  for(const [offset,color] of [[0,p.paper],[.075,p.accent],[.15,p.ink],[.85,p.ink],[.925,p.accent],[1,p.paper]])s('stop',{offset,'stop-color':color},grad)
  const sample=x=>{
    const k=clamp(x),lo=data[Math.floor(k)],hi=data[Math.ceil(k)],f=k%1
    return ['dawn','dusk'].map(key=>lo[key]+(hi[key]-lo[key])*f)
  }
  const pos=m=>70+795*m/1440
  for(let i=0;i<240;i++){
    const [rise,set]=sample((i+.5)*n/240-.5)
    const span=pos(set)-pos(rise),twilight=span*.15/.7
    s('rect',{x:i*5,y:pos(rise)-twilight,width:5.25,height:span+twilight*2,fill:'url(#daylight-loom-twilight)'},svg)
  }
  api.el('div',{class:'weft'},stage)
  const marker=s('g',{stroke:p.ink,'stroke-width':1.8},svg)
  const first=s('line',{x1:0,x2:0,y1:107},marker)
  const last=s('line',{x1:0,x2:0,y2:816},marker)
  const bar=s('line',{x1:0,x2:0,stroke:p.accent,'stroke-width':6,'stroke-opacity':.6},marker)
  const horizon=[0,1].map(()=>s('path',{d:'M-16 0H16',stroke:p.paper,'stroke-width':3},marker))
  const light=api.el('div',{class:'length','aria-hidden':true},stage)
  const duration=api.el('div',{class:'duration'},light)
  const caption=api.el('div',{class:'month'},light)
  const month=api.el('span',{},caption)
  api.el('em',{},caption,'  ·  '+p.label)
  const am=api.el('div',{class:'clock rise','aria-hidden':true},stage)
  const pm=api.el('div',{class:'clock set','aria-hidden':true},stage)
  const ruler=api.el('div',{class:'calendar','aria-hidden':true},stage)
  const tabs=data.map(m=>api.el('span',{},ruler,m.m.slice(0,1)))
  let cursor=0,current=-1
  function render(x){
    cursor=clamp(x)
    const i=Math.round(cursor),center=(cursor+.5)/n,[a,b]=sample(cursor).map(pos)
    marker.setAttribute('transform',`translate(${1200*center} 0)`)
    first.setAttribute('y2',a);last.setAttribute('y1',b)
    bar.setAttribute('y1',a);bar.setAttribute('y2',b)
    horizon.forEach((g,j)=>g.setAttribute('transform',`translate(0 ${j?b:a})`))
    am.style.left=pm.style.left=Math.max(9,Math.min(91,100*center))+'%'
    if(current===i)return
    tabs.forEach((g,j)=>g.className=i===j?'now':'')
    current=i

    const {m,dawn,dusk}=data[i],total=dusk-dawn
    duration.textContent=`${Math.floor(total/60)}h ${String(total%60).padStart(2,'0')}m`
    month.textContent=m
    am.textContent='↑ '+time(dawn)
    pm.textContent='↓ '+time(dusk)
    const short=total<410
    light.style.color=short?p.ink:p.paper
    light.style.textShadow=short?'0 0 .1em '+p.paper+', 0 0 .22em '+p.paper:''
    stage.setAttribute('aria-valuenow',i+1)
    stage.setAttribute('aria-valuetext',`${m}, sunrise ${time(dawn)}, sunset ${time(dusk)}, ${duration.textContent} of ${p.label}`)
  }
  const move=value=>{
    const start=cursor,end=clamp(value)
    api.tween(320,t=>render(start+(end-start)*(1-(1-t)**3)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:end},bubbles:true,composed:true}))
  }
  function drag(e){
    const r=stage.getBoundingClientRect()
    render(n*(e.clientX-r.left)/(r.width||1)-.5)
  }
  api.on(stage,'pointerdown',e=>{if(e.isPrimary&&e.button===0){api.stop();stage.setPointerCapture(e.pointerId);drag(e)}})
  api.on(stage,'pointermove',e=>{if(stage.hasPointerCapture(e.pointerId))drag(e)})
  api.on(stage,'lostpointercapture',()=>move(current))
  api.on(stage,'keydown',e=>{
    const k={ArrowRight:current+1,ArrowUp:current+1,ArrowLeft:current-1,ArrowDown:current-1,End:n-1,Home:0}[e.key]
    if(typeof k==='number'){e.preventDefault();move(k)}
  })
  render(Math.round(Number(p.initial)||0))
  const seek=t=>render(t*(n-1))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
