export const meta={
  id:'pendulum-rate',title:'Pendulum rate',kind:'component',ratio:1.15,
  tags:['tempo','music','metronome','weight'],
  use:'Choose a tempo with a sliding counterweight and preview the beat visually.',
  interaction:'Drag the weight up or down. Arrows adjust the tempo, and Space or Enter previews four beats.',
  defaults:{paper:'#cbc4e5',ink:'#232127',accent:'#6637b3',font:'IBM Plex Mono, monospace',bpm:108,duration:2222}
}

export function mount(root,p,api){
  api.css(`
  .tempo{position:absolute;left:50%;top:50%;width:530px;height:520px;cursor:ns-resize;user-select:none;touch-action:none;outline:none}
  .tempo svg{display:block;width:100%;height:100%;overflow:visible}
  .tempo:focus-visible .cue{stroke:var(--ink);stroke-width:3}
  .ticks{font:500 13px var(--font);fill:var(--ink);text-anchor:end}
  .number{font:650 30px var(--font);letter-spacing:-1px;fill:var(--ink);text-anchor:middle}
  `)
  const pad=api.el('div',{class:'tempo',role:'slider',tabindex:'0','aria-orientation':'vertical','aria-label':'Metronome tempo','aria-valuemin':40,'aria-valuemax':208},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 530 520','aria-hidden':'true'},pad)
  const defs=s('defs',{},svg)
  const rect=(par,x,y,w,h,rx,fill,attrs={})=>s('rect',{x,y,width:w,height:h,rx,fill,...attrs},par)
  function linear(id,stops,vertical=false){
    const g=s('linearGradient',{id:'pendulum-'+id,x2:vertical?0:1,y2:vertical?1:0},defs)
    stops.forEach(([at,c,o=1])=>s('stop',{offset:at,'stop-color':c,'stop-opacity':o},g))
    return 'url(#pendulum-'+id+')'
  }
  const porcelain=linear('case',[[0,'#a8a6a6'],[.04,'#fff'],[.14,'#ebeae9'],[.55,'#faf9f7'],[.85,'#e6e3e3'],[.97,'#aeabab'],[1,'#78787a']])
  const steel=linear('steel',[[0,'#44444a'],[.2,'#bfc1c1'],[.32,'#fff'],[.52,'#b0aead'],[.75,'#454247'],[1,'#78787c']])
  const polish=linear('polish',[[0,'#fff',.43],[.09,'#fff',.02],[.7,'#040209',.16],[.88,'#03020a',.42],[1,'#fff',.2]],true)
  const filter=s('filter',{id:'pendulum-blur',x:'-50%',y:'-50%',width:'230%',height:'240%'},defs)
  s('feGaussianBlur',{stdDeviation:9},filter)
  const shell='M216 48Q219 31 237 31H293Q311 31 314 48L384 401Q390 434 385 463Q383 478 367 478H163Q147 478 145 463Q140 434 146 401Z'
  s('path',{d:shell,class:'cue',fill:'none',transform:'translate(265 255) scale(1.075 1.04) translate(-265 -255)'},svg)
  s('path',{d:shell,transform:'translate(10 16)',fill:'#17112a',opacity:.28,filter:'url(#pendulum-blur)'},svg)
  rect(svg,165,466,39,19,5,'var(--ink)')
  rect(svg,326,466,39,19,5,'var(--ink)')
  s('path',{d:shell,fill:porcelain,stroke:'#ffffff','stroke-width':1},svg)
  s('path',{d:'M234 62Q235 51 245 51H285Q295 51 296 62L341 359Q341 367 332 367H198Q189 367 189 359Z',fill:'#dddcd9',stroke:'#c2c0c1','stroke-width':2},svg)
  rect(svg,260,55,10,306,4,'#aaa9a8')
  rect(svg,263,55,7,306,4,'#2b2b30')
  const row=bpm=>83+238*Math.log(bpm/40)/Math.log(208/40)
  const values=[40,44,48,52,56,60,66,72,80,88,96,108,120,132,144,160,176,192,208]
  for(const [i,n] of values.entries()){
    const y=row(n)
    rect(svg,244,y-1,13,2,0,'var(--ink)')
    rect(svg,273,y-1,13,2,0,'var(--ink)')
    if(i%2===0)s('text',{class:'ticks',x:240,y:y+4},svg,n)
    else s('text',{class:'ticks',x:291,y:y+4,style:'text-anchor:start'},svg,n)
  }
  s('path',{d:'M148 394Q265 400 382 394',fill:'none',stroke:'#969496','stroke-width':1.6},svg)
  const count=s('text',{x:265,y:446,class:'number'},svg)
  const arm=s('g',{},svg)
  rect(arm,265,54,10,316,5,'#20162e',{opacity:.23,filter:'url(#pendulum-blur)'})
  rect(arm,258,47,14,323,5,steel,{stroke:'#515052','stroke-width':.85})
  rect(arm,259,47,12,10,3,'var(--ink)')
  const weight=s('g',{},arm)
  rect(weight,-39,-18,85,50,12,'#20162e',{filter:'url(#pendulum-blur)',opacity:.43})
  rect(weight,-42,-23,84,48,11,'var(--accent)')
  rect(weight,-42,-23,84,48,11,polish)
  for(const x of [-36,-31,-26,24,29,34])rect(weight,x,-16,2,31,1,'#160c23',{opacity:.46})
  rect(weight,-18,-2,36,4,1,'#fff')
  for(const [r,fill] of [[27,'var(--ink)'],[22,steel],[15,'#27242c'],[9,'var(--accent)']])s('circle',{cx:265,cy:366,r,fill},svg)
  const limit=n=>Math.max(40,Math.min(208,Math.round(Number(n)||40)))
  let rate=limit(p.bpm),tilt=-18,grip=null
  function pose(bpm,angle){
    rate=limit(bpm)
    tilt=angle
    arm.setAttribute('transform','rotate('+angle+' 265 366)')
    weight.setAttribute('transform','translate(265 '+row(rate)+')')
    count.textContent=rate+' bpm'
    pad.setAttribute('aria-valuenow',rate)
    pad.setAttribute('aria-valuetext',rate+' beats per minute')
  }
  function preview(){
    const initial=tilt
    api.tween(4*60000/rate,t=>pose(rate,-18*Math.cos(4*Math.PI*t)+(initial+18)*Math.max(0,1-t*8)))
  }
  function choose(bpm){
    pose(bpm,tilt)
    preview()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:rate-40,bpm:rate},bubbles:true,composed:true}))
  }
  function local(e){
    const r=pad.getBoundingClientRect()
    return [(e.clientX-r.left)*530/r.width,(e.clientY-r.top)*520/r.height]
  }
  api.on(pad,'pointerdown',e=>{
    if(e.button!==0||grip)return
    api.stop()
    const [x,y]=local(e),a=tilt*Math.PI/180
    const dist=366-row(rate)
    const near=Math.hypot(x-265-dist*Math.sin(a),y-366+dist*Math.cos(a))<58
    const offset=near?y-row(rate):0
    grip={id:e.pointerId,offset}
    pad.setPointerCapture(e.pointerId)
    if(y<360&&!near)pose(40*Math.pow(208/40,(y-83)/238),0)
    else pose(rate,0)
  })
  api.on(pad,'pointermove',e=>{
    if(grip?.id!==e.pointerId)return
    const [,y]=local(e)
    pose(40*Math.pow(208/40,(y-grip.offset-83)/238),0)
  })
  api.on(pad,'lostpointercapture',e=>{if(grip?.id===e.pointerId){grip=null;choose(rate)}})
  api.on(pad,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();preview();return}
    const n={ArrowUp:rate+1,ArrowRight:rate+1,ArrowDown:rate-1,ArrowLeft:rate-1,PageUp:rate+10,PageDown:rate-10,Home:40,End:208}[e.key]
    if(n==null)return
    e.preventDefault()
    choose(n)
  })
  function seek(t){pose(p.bpm,-18*Math.cos(t*4*Math.PI))}
  api.resize((w,h)=>pad.style.transform='translate(-50%,-50%) scale('+Math.min(w/530,h/520)+')')
  pose(rate,tilt)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
