export const meta={
  id:'ligne-optique',title:'Ligne optique',kind:'component',ratio:1.55,
  tags:['fashion','eyewear','fitting','silhouette'],
  use:'Fit three original acetate frame silhouettes to a portrait. The bridge anchor and frame scale can be adjusted for other faces.',
  interaction:'Press a frame drawing to try it on. Drag the glasses down the nose to see the eyes, or use the arrow keys.',
  defaults:{paper:'#f3ede1',ink:'#341321',accent:'#a6382b',font:'Newsreader, Georgia, serif',images:['@fashion/0'],names:['Aile','Ovale','Carré'],alt:'Portrait in a spotted blouse against foliage and berries',bridgeX:39.4,bridgeY:44.9,scale:1,duration:3200}
}
export function mount(root,p,api) {
  api.css(`
    .try{display:grid;grid-template-columns:67% 33%;position:absolute;inset:0;user-select:none}
    .face{position:relative;cursor:ns-resize;touch-action:pan-x;overflow:hidden}
    .face:focus-visible{outline:2px solid var(--paper);outline-offset:-6px}
    .face>svg{display:block;width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
    .tray{display:grid;grid-template-rows:repeat(3,minmax(0,1fr));padding:4cqh 0;align-items:stretch}
    .tray button{background:none;border:none;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0}
    .tray button:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .tray button svg{width:77%;height:60%;display:block;transition:transform .39s ease}
    .tray button:hover svg{transform:translateY(-5%)}
    .tray span{max-width:95%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:500 min(2.4cqw,3.8cqh)/1.1 var(--font);padding-top:1.1cqh}
    .tray button[aria-pressed=true] span{color:var(--accent);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.14em}
    @container(aspect-ratio < 1/1){
      .try{grid-template-columns:1fr;grid-template-rows:73% 27%}
      .tray{grid-template-rows:1fr;grid-template-columns:repeat(3,minmax(0,1fr));padding:0 2cqw}
      .tray button svg{height:44%;width:86%}.tray span{font-size:min(4.5cqw,3.6cqh)}
    }
  `)
  const s=api.svg,scene=api.el('div',{class:'try'},root)
  const face=api.el('div',{class:'face',tabindex:0,role:'slider','aria-label':p.alt+'. Lower the frames on the nose','aria-valuemin':0,'aria-valuemax':100,'aria-orientation':'vertical'},scene)
  const plate=s('svg',{viewBox:'50 202 906 1078',preserveAspectRatio:'xMidYMid slice','aria-hidden':true},face)
  s('image',{href:p.images?.[0],x:0,y:0,width:1067,height:1600,preserveAspectRatio:'xMidYMid slice'},plate)
  const defs=s('defs',{},plate)
  function gradient(id,stops,x='15%') {
    const grad=s('linearGradient',{id,x1:'0%',x2:x,y1:'0%',y2:'100%'},defs)
    for(const [offset,color,alpha=1] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':alpha},grad)
  }
  gradient('polar',[[0,'#1d1112',.98],[.31,'#412329',.91],[.54,'#6f4647',.76],[.8,'#53262a',.67],[1,'#481c24',.86]])
  gradient('sheen',[[0,'#ffffe8',.22],[.17,'#ffffe8',.05],[.21,'#ffffe8',.27],[.26,'#ffffe8',.07],[.48,'#ffded3',.13],[.49,'#fff',0],[1,'#fff',.04]],'74%')
  gradient('tortoise',[[0,'var(--ink)'],[.11,'var(--accent)'],[.2,'var(--ink)'],[.38,'#1c0c14'],[.44,'var(--accent)'],[.53,'var(--ink)'],[.64,'#260f0c'],[.89,'var(--ink)'],[1,'var(--accent)']],'87%')
  const portrait=s('g',{},plate)
  const arm=s('path',{fill:'url(#tortoise)'},portrait),shimmer=s('path',{stroke:'#f9e9d680','stroke-width':2,fill:'none'},portrait)
  const frame=s('g',{},portrait)
  // Cubic control points are shared by all three silhouettes, preserving the rim as it bends.
  const shapes=[
    [0,-67, 47,-73,102,-91,128,-87, 129,-34,105,42,70,62, 16,92,-65,83,-91,39, -106,12,-114,-32,-86,-48, -59,-64,-29,-65,0,-67],
    [0,-70, 53,-70,93,-49,102,-18, 110,16,96,55,61,72, 17,94,-43,86,-79,57, -101,37,-110,0,-98,-29, -85,-58,-43,-70,0,-70],
    [0,-82, 52,-82,103,-81,110,-67, 118,-51,107,55,90,69, 75,85,-69,87,-85,68, -96,55,-111,-51,-100,-66, -91,-80,-49,-82,0,-82]
  ]
  function lensPath(pts) {return 'M'+pts.slice(0,2).join(' ')+'C'+pts.slice(2).join(' ')+'Z'}
  const lensLayers=[
    {fill:'#0e03054a',stroke:'#0e030542','stroke-width':28,transform:'translate(2 10)'},
    {fill:'url(#polar)',stroke:'#1a0d10','stroke-width':25},
    {fill:'url(#sheen)',stroke:'url(#tortoise)','stroke-width':20},
    {fill:'none',stroke:'#fff8e961','stroke-width':1.65,transform:'translate(0 -5.7)'},
    {fill:'none',stroke:'#14020988','stroke-width':1.2,transform:'translate(0 6)'}
  ]
  s('path',{d:'M-40 -23Q-6 -45 39 -24L35 -4 Q2 -25 -34 0Z',fill:'url(#tortoise)',stroke:'var(--ink)','stroke-width':2},frame)
  s('path',{d:'M-22 -26Q-1 -36 24 -25',fill:'none',stroke:'#fbe8cd99','stroke-width':2},frame)
  const pairs=[0,1].map(i=>{
    const g=s('g',{transform:i?'translate(133 0) scale(1.09 1.02)':'translate(-109 1) scale(-.87 .94)'},frame)
    const paths=lensLayers.map(opt=>s('path',{'stroke-linejoin':'round',...opt},g))
    const marks=s('g',{fill:'#ebc795',stroke:'#79422b','stroke-width':1.35},g)
    for(const y of [0,8])s('ellipse',{cx:0,cy:y,rx:5.2,ry:2.6},marks)
    return {paths,marks}
  })
  const tray=api.el('div',{class:'tray',role:'group','aria-label':'Frame shapes'},scene)
  const swatches=shapes.map((points,i)=>{
    const text=String(p.names?.[i]||meta.defaults.names[i])
    const b=api.el('button',{type:'button','aria-label':text},tray)
    const drawing=s('svg',{viewBox:'-290 -121 580 245','aria-hidden':true},b)
    s('path',{d:'M-30 -19 Q0 -42 30 -19',stroke:'var(--ink)','stroke-width':17,fill:'none'},drawing)
    for(const side of [-1,1]) {
      const l=s('g',{transform:'translate('+(side*123)+' 0) scale('+side+' 1)'},drawing)
      s('path',{d:lensPath(points),fill:'url(#polar)',stroke:'url(#tortoise)','stroke-linejoin':'round','stroke-width':20},l)
      s('path',{d:lensPath(points),fill:'url(#sheen)',stroke:'#fff7ed88','stroke-width':1.5,transform:'translate(0 -6)'},l)
      s('circle',{cx:points[6]-2,cy:points[7]+4,r:4.7,fill:'#fee2a4'},l)
    }
    api.el('span',{},b,text)
    return b
  })
  const scale=Math.max(.4,Math.min(2,Number(p.scale)||1))
  const ax=10.67*(Number.isFinite(+p.bridgeX)?+p.bridgeX:39.4),ay=16*(Number.isFinite(+p.bridgeY)?+p.bridgeY:44.9)
  portrait.setAttribute('transform','translate('+[ax,ay]+') scale('+scale+')')
  const clamp=x=>Math.min(1,Math.max(0,x))
  let coords=shapes[0],lower=0,active=0,hold=null
  function pose(points,index,amount) {
    coords=points;active=index;lower=clamp(amount)
    const y=lower*97,shift=-lower*8
    frame.setAttribute('transform','translate('+[shift,y]+')')
    const hingeX=133+points[6]*1.09+shift,hingeY=points[7]*1.02+y+4
    arm.setAttribute('d','M'+[hingeX-5,hingeY-5]+'Q'+[hingeX+39,hingeY-7]+' 372 -81L378 -68Q'+[hingeX+22,hingeY+14]+' '+[hingeX-10,hingeY+19]+'Z')
    shimmer.setAttribute('d','M'+[hingeX+1,hingeY-2]+' Q'+[hingeX+39,hingeY-3]+' 370 -78')
    const d=lensPath(points)
    for(const {paths,marks} of pairs){
      paths.forEach(path=>path.setAttribute('d',d))
      marks.setAttribute('transform','translate('+(points[6]-2)+' '+(points[7]+1)+')')
    }
    swatches.forEach((b,i)=>b.setAttribute('aria-pressed',active===i))
    face.setAttribute('aria-valuenow',Math.round(lower*100))
  }
  function morph(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
  pose(coords,active,lower)
  function fit(i) {
    const from=coords,y=lower
    api.tween(560,t=>{
      const v=t*t*(3-2*t)
      pose(morph(from,shapes[i],v),i,y*(1-v)+.122*Math.sin(t*Math.PI))
      if(t===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
  }
  swatches.forEach((b,i)=>{
    api.on(b,'click',()=>fit(i))
    api.on(b,'keydown',e=>{
      const next={ArrowDown:(i+1)%3,ArrowRight:(i+1)%3,ArrowUp:(i+2)%3,ArrowLeft:(i+2)%3}
      if(Object.hasOwn(next,e.key)){e.preventDefault();swatches[next[e.key]].focus();fit(next[e.key])}
    })
  })
  function slide(to) {
    const start=lower
    api.tween(420,t=>pose(coords,active,start+(clamp(to)-start)*(1-(1-t)**3)))
  }
  api.on(face,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop()
    hold={start:e.clientY,value:lower,unit:97*scale*(plate.getScreenCTM()?.a||1)}
    face.setPointerCapture(e.pointerId)
  })
  api.on(face,'pointermove',e=>{
    if(!hold||!face.hasPointerCapture(e.pointerId))return
    const dy=e.clientY-hold.start
    if(Math.abs(dy)>4)hold.moved=true
    if(hold.moved)pose(coords,active,hold.value+dy/hold.unit)
  })
  api.on(face,'pointerup',()=>{if(hold&&!hold.moved)slide(lower>.5?0:1);hold=null})
  api.on(face,'lostpointercapture',()=>hold=null)
  api.on(face,'keydown',e=>{
    const v={ArrowUp:lower-.13,ArrowDown:lower+.13,Home:0,End:1,' ':lower>.5?0:1,Enter:lower>.5?0:1}
    if(Object.hasOwn(v,e.key)){e.preventDefault();slide(v[e.key])}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();fit((active+(e.key==='ArrowRight'?1:2))%3)}
  })
  function seek(t) {
    const i=t<.5?0:1,x=clamp((2*t-i-.12)*1.32),v=x*x*(3-2*x)
    pose(morph(shapes[i],shapes[i+1],v),v<.5?i:i+1,.74*Math.sin(v*Math.PI)**2)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
