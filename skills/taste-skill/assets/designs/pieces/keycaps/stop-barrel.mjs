export const meta={
  id:'stop-barrel',title:'Stop barrel',kind:'component',ratio:1.6,
  tags:['aperture','photography','roller','lens'],
  use:'Select an aperture from a full-stop scale engraved into a lens barrel.',
  interaction:'Drag vertically to roll the barrel. Tap a neighbouring number or press the arrow keys to advance one stop.',
  defaults:{paper:'#131314',ink:'#eeeade',accent:'#ff6039',font:'Barlow Condensed, sans-serif',aperture:4,duration:2170}
}
export function mount(root,p,api) {
  api.css(`
  .barrel{position:absolute;left:50%;top:50%;width:680px;height:420px;touch-action:pan-x;cursor:ns-resize;user-select:none;outline:none}
  .barrel svg{display:block;width:100%;height:100%;overflow:visible}
  .barrel:focus-visible .rim{stroke:var(--accent);stroke-width:3}
  .engrave{text-anchor:middle;fill:var(--ink);font:550 80px var(--font);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
  `)
  const stops=['1.4','2','2.8','4','5.6','8','11','16','22']
  const roller=api.el('div',{class:'barrel',role:'slider',tabindex:'0','aria-orientation':'vertical','aria-label':'Lens aperture','aria-valuemin':'0','aria-valuemax':stops.length-1},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 680 420','aria-hidden':'true'},roller)
  const defs=s('defs',{},svg)
  const block=(x,y,w,h,fill,rx=0,par=svg)=>s('rect',{x,y,width:w,height:h,fill,rx},par)
  function metal(id,stops){
    const g=s('linearGradient',{id:'barrel-'+id,x2:0,y2:1},defs)
    stops.forEach(([offset,c,a=1])=>s('stop',{offset,'stop-color':c,'stop-opacity':a},g))
    return 'url(#barrel-'+id+')'
  }
  const dark=metal('enamel',[[0,'#1c1d1e'],[.11,'#48484a'],[.35,'#373739'],[.65,'#242527'],[.91,'#151616'],[1,'#393938']])
  const shine=metal('shine',[[0,'#020304',.88],[.17,'#17181a',.51],[.37,'#eeefef',.06],[.55,'#000',0],[.9,'#050506',.7],[1,'#000',.96]])
  const band=metal('band',[[0,'#111'],[.16,'#696b6c'],[.25,'#ededeb'],[.41,'#aaaaa8'],[.71,'#242626'],[.89,'#121315'],[1,'#656564']])
  const tread=metal('grip',[[0,'#0b0c0c'],[.22,'#1f2020'],[.27,'#494a4a'],[.4,'#606161'],[.55,'#393a3b'],[.75,'#1d1e20'],[1,'#080909']])
  const rim=block(74,38,532,344,'#08080a',23)
  rim.setAttribute('class','rim')
  block(78,42,524,336,'#313132',20)
  block(80,40,520,336,'#070709',19)
  const mask=s('clipPath',{id:'barrel-clip'},defs)
  block(96,53,488,310,'#fff',8,mask)
  const moving=s('g',{'clip-path':'url(#barrel-clip)'},svg)
  block(96,53,488,310,'#090a0a',8,moving)
  block(198,53,284,310,dark,0,moving)
  for(const x of [196,472]){
    block(x,53,12,310,'#111213',0,moving)
    block(x+3,53,6,310,band,0,moving)
  }
  const grips=Array.from({length:42},()=>{
    const pair=s('g',{},moving)
    block(98,-6,94,12,tread,2,pair)
    block(488,-6,94,12,tread,2,pair)
    return pair
  })
  const numbers=stops.map((n,i)=>{
    const g=s('g',{},moving)
    block(221,-2,32,4,'var(--ink)',0,g)
    block(427,-2,32,4,'var(--ink)',0,g)
    s('text',{class:'engrave',x:340,y:27},g,n)
    return g
  })
  const thirds=Array.from({length:16},()=>{
    const g=s('g',{},moving)
    block(221,-1,13,2,'var(--ink)',0,g)
    block(446,-1,13,2,'var(--ink)',0,g)
    return g
  })
  block(96,53,488,310,shine,8,moving)
  for(const x of [96,576])block(x,53,8,310,band,0,moving)
  const indicator=s('g',{fill:'var(--accent)'},svg)
  s('path',{d:'M48 204H190V195L215 208L190 221V212H48ZM632 204H490V195L465 208L490 221V212H632Z'},indicator)
  s('text',{x:36,y:181,'font-size':32,'font-weight':600,fill:'var(--ink)'},svg,'f/')
  const radius=164, step=.745
  const clamp=v=>Math.max(0,Math.min(stops.length-1,v))
  const initial=Math.max(0,stops.indexOf(String(p.aperture)))
  let position=initial,target=initial,drag=null
  function project(el,a){
    const visible=Math.abs(a)<1.55
    el.setAttribute('visibility',visible?'visible':'hidden')
    el.setAttribute('transform',visible?'translate(0 '+(208+radius*Math.sin(a))+') scale(1 '+Math.cos(a)+')':'translate(0 0)')
  }
  function show(v){
    position=v
    grips.forEach((g,i)=>project(g,(i-20-(v*8%1))*step/8))
    numbers.forEach((n,i)=>project(n,(i-v)*step))
    thirds.forEach((g,i)=>project(g,(Math.floor(i/2)+(1+i%2)/3-v)*step))
    const index=Math.round(clamp(v))
    roller.setAttribute('aria-valuenow',index)
    roller.setAttribute('aria-valuetext','f/'+stops[index])
  }
  function turn(v){
    const start=position
    const to=target=Math.round(clamp(v))
    api.tween(315,t=>show(start+(to-start)*(1-(1-t)**3*Math.cos(t*2.7))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to,aperture:Number(stops[to])},bubbles:true,composed:true}))
  }
  api.on(roller,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    const r=roller.getBoundingClientRect()
    drag={id:e.pointerId,y:e.clientY,local:(e.clientY-r.top)*420/r.height,scale:420/r.height,value:position}
    roller.setPointerCapture(e.pointerId)
  })
  api.on(roller,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    show(clamp(drag.value-(e.clientY-drag.y)*drag.scale/(step*radius)))
  })
  api.on(roller,'lostpointercapture',e=>{
    if(e.pointerId!==drag?.id)return
    const {value,local}=drag
    drag=null
    if(Math.abs(value-position)<.04)turn(value+(Math.abs(local-208)>56?Math.sign(local-208):0))
    else turn(position)
  })
  api.on(roller,'keydown',e=>{
    const v={Home:0,End:8,ArrowUp:target+1,ArrowRight:target+1,ArrowLeft:target-1,ArrowDown:target-1}[e.key]
    if(v==null)return
    e.preventDefault()
    turn(v)
  })
  function seek(t){
    const u=t<.58?t/.58:(t-.58)/.42
    const a=t<.58?initial:7,b=t<.58?7:2
    show(a+(b-a)*(.5-.5*Math.cos(Math.PI*u)))
    target=Math.round(position)
  }
  api.resize((w,h)=>roller.style.transform='translate(-50%,-50%) scale('+Math.min(w/680,h/420)+')')
  show(initial)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
