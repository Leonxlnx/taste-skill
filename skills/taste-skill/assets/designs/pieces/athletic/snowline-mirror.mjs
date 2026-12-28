export const meta={
  id:'snowline-mirror',title:'Snowline mirror',kind:'component',ratio:1.85,
  tags:['alpine','optics','equipment','reflection'],
  use:'Pan across snowy cliffs in the Italian Alps reflected in a goggle lens.',
  interaction:'Move across the glass to change the reflection. Tap or use the arrow keys to look toward either ridge.',
  defaults:{paper:'#cbe9ee',ink:'#152743',accent:'#fa524f',font:'Unbounded, sans-serif',images:['@alpine/5'],alt:'Snow covers the rocky cliffs of the Italian Alps beneath dark clouds.',text:'NORD',duration:2400}
}
export function mount(root,p,api){
  api.css(`.mask{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;background:linear-gradient(121deg,#fff5,transparent 58%,#204c6026)}
  .mask:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}
  svg{display:block;width:100%;height:100%;pointer-events:none}`)
  const mount=api.el('div',{class:'mask',tabindex:0,role:'slider','aria-label':'View across the ridge','aria-description':p.alt,'aria-valuemin':-100,'aria-valuemax':100},root)
  const s=api.svg,pic=s('svg',{'aria-hidden':true},mount),defs=s('defs',{},pic)
  function gradient(id,stops,radial=false){
    const g=s(radial?'radialGradient':'linearGradient',{id,...(radial?{cx:'.48',cy:'.47',r:'.58'}:{x1:'.13',y1:'0',x2:'.42',y2:'1'})},defs)
    for(const [offset,color,opacity] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':opacity},g)
  }
  gradient('snowline-membrane',[[0,p.ink,.89],[.17,'#614fb7',.38],[.39,p.accent,.35],[.52,'#fff2b0',.29],[.71,'#a8e8fd',.14],[1,p.ink,.9]])
  gradient('snowline-shield',[[0,p.ink,0],[.62,p.ink,.04],[.85,p.ink,.43],[1,p.ink,.92]],true)
  gradient('snowline-gasket',[[0,'#fff',1],[.16,p.paper,1],[.66,'#95a8ae',1],[.71,'#e1e9e9',1],[1,'#76878b',1]])
  const weave=s('pattern',{id:'snowline-webbing',width:7,height:8,patternUnits:'userSpaceOnUse'},defs)
  s('path',{d:'M0 0L7 6M0 4L5 8M4 0L7 2',stroke:'#fff',opacity:.23,'stroke-width':1},weave)
  s('path',{d:'M0 2H7M0 6H7',stroke:'#080c1a','stroke-width':1,opacity:.37},weave)
  const visor='M0 -183C154 -183 311 -167 381 -122Q404 -106 399 -52L385 74Q382 122 312 153C249 182 140 199 96 165C46 126 43 90 0 90C-43 90 -46 126 -96 165C-140 199 -249 182 -312 153Q-382 122 -385 74L-399 -52Q-404 -106 -381 -122C-311 -167 -154 -183 0 -183Z'
  const lens=s('clipPath',{id:'snowline-glass'},defs)
  s('path',{d:visor},lens)
  const rig=s('g',{},pic)
  s('rect',{x:-1600,y:-96,width:3200,height:192,fill:p.ink},rig)
  for(const sign of [-1,1]){
    s('rect',{x:-1600,y:sign*81-6,width:3200,height:12,fill:p.accent},rig)
    if(p.text===meta.defaults.text||p.text==='KAMM'){
      s('text',{x:sign*629,y:34,'font-size':92,'font-weight':900,'text-anchor':'middle',textLength:305,lengthAdjust:'spacingAndGlyphs',fill:p.paper},rig,String(p.text))
    }else{
      // Fit the natural letter widths in the original printing area, following its local angle.
      const label=String(p.text??'')
      const chars=Array.from(label)
      const gaps=Array.from(label.matchAll(/\s+/gu),m=>m.index)
      const mid=label.length/2
      const gap=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):0
      const cut=chars.length>7&&gap?gap:chars.length>14?chars.slice(0,Math.ceil(chars.length/2)).join('').length:0
      const rows=(cut?[label.slice(0,cut),label.slice(cut)]:[label]).map(line=>
        s('text',{x:sign*532,y:0,'font-size':100,'text-anchor':'middle','font-weight':900,fill:p.paper},rig,line))
      const width=Math.max(1,...rows.map(row=>row.getComputedTextLength?.()||Array.from(row.textContent).length*92))
      const size=Math.min(81/rows.length,12400/width)
      rows.forEach((row,i)=>{
        row.setAttribute('font-size',size)
        row.setAttribute('y',0+(i-(rows.length-1)/2+.33)*size)
      })
    }
    const clip=s('g',{transform:`scale(${sign} 1)`},rig)
    s('rect',{x:395,y:-113,width:63,height:225,fill:'url(#snowline-gasket)',rx:15,stroke:p.ink,'stroke-width':3},clip)
    s('rect',{x:436,y:-86,width:11,height:172,rx:5,fill:p.ink},clip)
    s('path',{d:'M463 -94H1580V94H463Z',fill:'url(#snowline-webbing)'},clip)
  }
  const casework=s('g',{},rig)
  for(const [width,stroke,dy] of [[74,'#0e1831',11],[70,'url(#snowline-gasket)',0],[48,'#f1f7f5',-2],[40,p.ink,1],[21,p.accent,0],[15,p.ink,0]]){
    s('path',{d:visor,stroke,'stroke-width':width,fill:p.ink,'stroke-linejoin':'round',transform:`translate(0 ${dy})`},casework)
  }
  for(const side of [-1,1])for(let i=0;i<7;i++){
    s('rect',{x:-4,y:-5,width:8,height:10,rx:2,fill:p.ink,opacity:.8,transform:`translate(${side*(235+i*17)} ${-188+i*3.5}) rotate(${15*side})`},casework)
  }
  const view=s('g',{'clip-path':'url(#snowline-glass)'},rig)
  const mountain=s('image',{href:p.images?.[0]||'',x:-725,y:-300,width:1450,height:968,preserveAspectRatio:'xMidYMid slice'},view)
  for(const id of ['membrane','shield'])s('path',{d:visor,fill:`url(#snowline-${id})`},view)
  const reflection=s('g',{},view)
  s('path',{d:'M-365 -248L-242 -252L-592 194H-715ZM-210 -248H-185L-534 194H-558ZM312 -247H512L189 218H-34Z',fill:'white',opacity:.155},reflection)
  s('path',{d:'M-430 -86Q-8 -216 423 -80V-271H-450Z',fill:'white',opacity:.15},reflection)
  s('path',{d:visor,fill:'none',stroke:'#fff','stroke-width':4,opacity:.67,transform:'scale(.978 .95)'},view)
  let x=0,y=0,base=-8,drag=null
  const clamp=a=>Math.min(1,Math.max(-1,a))
  function pose(a,b){
    x=clamp(a);y=clamp(b)
    rig.setAttribute('transform',`rotate(${base+x*3}) skewY(${x*2}) scale(${1-x*x*.04} ${1-y*y*.053})`)
    mountain.setAttribute('transform',`translate(${-x*303} ${-y*78}) rotate(${-x*3})`)
    reflection.setAttribute('transform',`translate(${x*176} ${y*37}) skewX(${x*12})`)
    mount.setAttribute('aria-valuenow',Math.round(100*x))
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    base=ratio<.75?-54:ratio<1.17?-30:-8
    const crop=ratio<.75?816:ratio<1.17?970:Math.max(970,Math.min(1480,ratio*626))
    // Give the inner strap print enough clearance on near-square canvases.
    const width=p.text===meta.defaults.text||p.text==='KAMM'?crop:Math.max(crop,ratio<.75?824:ratio<1.17?1120:1212)
    const height=width/Math.max(.25,ratio)
    pic.setAttribute('viewBox',`${-width/2} ${-height/2} ${width} ${height}`)
    pose(x,y)
  })
  function go(to){
    const from=x,tilt=y
    api.tween(p.duration*.38,t=>{
      const eased=t*t*(3-2*t)
      pose(from+(to-from)*eased,tilt*(1-eased))
    })
  }
  api.on(mount,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX};mount.setPointerCapture(e.pointerId)
  })
  api.on(mount,'pointermove',e=>{
    if(drag?.id!==e.pointerId&&(e.pointerType!=='mouse'||api.reduced))return
    api.stop()
    const rect=mount.getBoundingClientRect()
    pose(2*(e.clientX-rect.left)/Math.max(1,rect.width)-1,2*(e.clientY-rect.top)/Math.max(1,rect.height)-1)
  })
  api.on(mount,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(Math.abs(e.clientX-drag.x)<4)go(x<0?.93:-.93)
    drag=null
  })
  api.on(mount,'lostpointercapture',()=>drag=null)
  api.on(mount,'keydown',e=>{
    const v={ArrowLeft:x-.19,ArrowRight:x+.19,ArrowUp:x+.19,ArrowDown:x-.19,Home:-1,End:1,' ':0}[e.key]
    if(v!=null){e.preventDefault();api.stop();pose(v,0)}
  })
  function seek(t){pose(-.95*Math.cos(Math.PI*t),.31*Math.sin(t*2*Math.PI))}
  pose(-.19,0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
