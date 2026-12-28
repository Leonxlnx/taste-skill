export const meta = {
  "id": "batten-study",
  "title": "Batten study",
  "kind": "component",
  "tags": [
    "sail",
    "rigging",
    "photography",
    "typography"
  ],
  "use": "Preview a short racing number and sailcloth colours against a coastal photograph.",
  "interaction": "Pull the clew to change the set of the sail. Left and right arrows ease or tighten the sheet.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#fffde8",
    "ink": "#092234",
    "accent": "#f34b2b",
    "font": "\"Anton\",Impact,sans-serif",
    "text": "58",
    "images": [
      "@coast/8"
    ],
    "duration": 3000
  }
}

export function mount(root,p,api){
  api.css(`
    .sky,svg{display:block;position:absolute;inset:0;width:100%;height:100%}
    .sky{object-fit:cover;pointer-events:none}
    svg{cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-6px}
    .mark{font-family:var(--font);letter-spacing:-.036em;font-weight:400}
  `)
  if(p.images?.[0])api.el('img',{src:p.images[0],alt:'',class:'sky',draggable:'false'},root)
  const s=api.svg
  const svg=s('svg',{tabindex:'0',role:'slider','aria-label':'Sail trim','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'64'},root)
  const defs=s('defs',{},svg)
  const sail=s('path',{},s('clipPath',{id:'batten-surface'},defs))
  function shade(id,stops,attributes={}){
    const gradient=s('linearGradient',{id,...attributes},defs)
    for(const [offset,color,opacity] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':opacity},gradient)
  }
  shade('batten-fold',[[0,p.ink,.34],[.11,p.ink,.03],[.32,p.paper,.14],[.52,p.ink,.10],[.67,p.paper,.22],[.88,p.ink,.04],[1,p.ink,.44]])
  shade('batten-mast',[[0,'#1c3038',1],[.12,'#8e9b9d',1],[.43,'#e1e4dc',1],[.67,'#576971',1],[1,'#24353e',1]])
  const weave=s('pattern',{id:'batten-cloth',width:4,height:4,patternUnits:'userSpaceOnUse',patternTransform:'rotate(-19)'},defs)
  s('path',{d:'M0 0H4M0 0V4',stroke:p.ink,'stroke-width':.45,opacity:.18},weave)
  const back=s('g',{},svg)
  const canvas=s('g',{'clip-path':'url(#batten-surface)'},svg)
  const foot=s('g',{},svg)
  let width=980,level=.64
  const line=(parent,d,stroke,w=1,opacity=1,extra={})=>s('path',{d,fill:'none',stroke,'stroke-width':w,opacity,...extra},parent)
  const shape=(parent,d,fill,opacity=1)=>s('path',{d,fill,opacity},parent)
  let outline,cast,mark,hoist,patch,resist,ropes,block,panels
  function assemble(w,h){
    width=Math.max(140,650*w/Math.max(1,h))
    svg.setAttribute('viewBox',`0 0 ${width} 650`)
    const q=width
    back.replaceChildren();canvas.replaceChildren();foot.replaceChildren()
    const stem=x=>`M${q*.38+x} -98L${x-q*.056} 754`
    const mast=`M${q*.39} -98L${-q*.05} 754`
    s('rect',{width:q,height:650,fill:p.ink,opacity:.26},back)
    // Windward headsail and the mast, seen from below the foot.
    const head=`M${q*.336} -65Q${q*.107} 71 ${-q*.27} 480L${-q*.04} 578Q${q*.155} 345 ${q*.336} -65`
    shape(back,head,p.paper,.78);shape(back,head,'url(#batten-cloth)')
    line(back,head,p.ink,2,.61)
    for(let i=0;i<6;i++)line(back,`M-8 ${60+i*64}L${q*(.28-i*.033)} ${43+i*48}`,p.ink,.95,.48)
    for(const [x,w] of [[-48,2],[-39,1],[-19,4],[1,24],[13,3]]){
      line(back,stem(x),p.ink,w,.71)
      if(w>3)line(back,stem(x),p.paper,w*.3,.8)
    }
    const thickness=Math.min(31,width*.042)
    const group=s('g',{transform:`translate(${.39*q} -98) rotate(${Math.atan2(q*.44,852)*180/Math.PI})`},back)
    s('rect',{x:-thickness/2,width:thickness,height:Math.hypot(.44*q,852),fill:'url(#batten-mast)'},group)
    line(back,mast,p.ink,1.3,.52)
    const slab=`M0 -116H${q*1.24}V850H0Z`
    shape(canvas,slab,p.paper,.92)
    cast=shape(canvas,slab,'url(#batten-fold)')
    shape(canvas,slab,'url(#batten-cloth)')
    hoist=shape(canvas,'',p.accent)
    resist=shape(canvas,'',p.accent)
    mark=s('text',{class:'mark',fill:p.ink,'text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},canvas,String(p.text||'58').slice(0,12))
    panels=s('g',{},canvas)
    patch=s('g',{},canvas)
    outline=line(foot,'',p.ink,3,.78)
    ropes=s('g',{},foot)
    block=s('g',{},foot)
    for(const [r,fill] of [[26,p.ink],[22,'#859391'],[17,p.paper],[14,p.ink],[6,'#a4a9a0']])s('circle',{r,fill},block)
    line(block,'M-31 -6L-1 -24Q21 -23 23 0Q20 21 3 23L-29 12',p.ink,3)
    paint(level)
  }
  function paint(t){
    level=t;svg.setAttribute('aria-valuenow',Math.round(100*t))
    const q=width,x=q*(.675+.285*t),y=437+103*t
    const l=10+q*.375,a=q*.021
    const bow=q*(.136-.082*t)
    const curve=`M${l} -94Q${.5*(x+l)+bow} ${.52*y-88} ${x} ${y}Q${x*.55} ${y+101-45*t} ${a} 621Z`
    sail.setAttribute('d',curve)
    outline.setAttribute('d',curve)
    cast.setAttribute('transform',`translate(${-q*(1-t)*.148} 0)`)
    hoist.setAttribute('d',`M${q*.07} 492Q${x*.59} ${446-25*t} ${x} ${y-107}L${x} ${y-51}Q${x*.56} 478 0 574Z`)
    resist.setAttribute('d',`M0 590Q${x*.60} 475 ${x} ${y-36}L${x} ${y-19}Q${x*.57} 502 0 615Z`)
    const f=Math.min(252,x*.34)
    mark.setAttribute('font-size',f)
    mark.setAttribute('textLength',Math.max(10,Math.min(x*.341,f*1.34)))
    mark.setAttribute('transform',`translate(${q*.215+x*.211} 403) rotate(${-11+3*t}) skewX(-13)`)
    panels.replaceChildren();patch.replaceChildren();ropes.replaceChildren()
    for(let j=0;j<12;j++){
      const right=-94+(y+94)*j/11
      const d=`M${q*.32-j*q*.029} ${right+82}Q${x*.482} ${right-18+17*t} ${x+20} ${right-11}`
      line(panels,d,p.ink,5,.075)
      line(panels,d,p.ink,.85,.39,{'stroke-dasharray':'3 2'})
      if(j%3===0)line(panels,d,p.paper,6,.47,{'stroke-dasharray':'130 12'})
    }
    for(let j=0;j<7;j++){
      const d=`M${x} ${y}Q${x*.8} ${y-112+29*j} ${x*.56} ${y-291+j*64}`
      line(panels,d,p.ink,.87,.4)
    }
    for(let j=0;j<4;j++)s('circle',{cx:x,cy:y,r:111-j*24,fill:p.paper,'fill-opacity':.21,stroke:p.ink,'stroke-width':1,'stroke-opacity':.47,'stroke-dasharray':'2 2'},patch)
    const stay=`M${a} 626Q${x*.58} ${y+104-45*t} ${x} ${y}`
    line(ropes,stay,p.ink,10)
    line(ropes,stay,p.paper,3)
    for(const [ox,oy,end] of [[-9,1,q*.7],[3,12,q*.81],[14,2,q*1.04]]){
      const d=`M${x+ox} ${y+oy}L${end} 735`
      line(ropes,d,p.ink,7)
      line(ropes,d,p.paper,4)
      line(ropes,d,p.accent,3,.88,{'stroke-dasharray':'3 7'})
    }
    block.setAttribute('transform',`translate(${x} ${y}) scale(${Math.min(1,q/470)})`)
  }
  function set(e){
    const r=svg.getBoundingClientRect()
    paint(Math.min(1,Math.max(0,((e.clientX-r.left)/r.width-.675)/.285)))
  }
  api.on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();svg.setPointerCapture(e.pointerId);set(e)
  })
  api.on(svg,'pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))set(e)})
  api.on(svg,'keydown',e=>{
    const d={ArrowLeft:level-.05,ArrowRight:level+.05,ArrowUp:level+.05,ArrowDown:level-.05,Home:0,End:1}
    if(Object.hasOwn(d,e.key)){api.stop();e.preventDefault();paint(Math.max(0,Math.min(1,d[e.key])))}
  })
  api.resize(assemble)
  function seek(t){paint(.56+.42*Math.sin(2*Math.PI*t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
