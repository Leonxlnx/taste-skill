export const meta={
  id:'resin-rakes',title:'Resin rakes',kind:'component',ratio:1.9,
  tags:['surfing','equipment','profiles','overlay'],
  use:'Align three surfboard fins at their mounting pins and compare the sweep of their tips.',
  interaction:'Hold to register all the outlines. Release to fan them apart, or tap to keep the overlay.',
  defaults:{paper:'#ead9af',ink:'#163f45',accent:'#cf3c37',font:'Space Grotesk, sans-serif',text:'Faro',duration:1150}
}
export function mount(root,p,api){
  api.css(`.jig{position:absolute;inset:0;cursor:zoom-in;touch-action:manipulation;user-select:none;background:linear-gradient(115deg,#ffffff30,transparent 58%,#66512614)}
  .jig[aria-pressed=true]{cursor:zoom-out}.jig:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}
  svg{display:block;width:100%;height:100%;pointer-events:none}`)
  const jig=api.el('div',{class:'jig',tabindex:0,role:'button','aria-label':'Superimpose the surfboard fins','aria-pressed':false},root)
  const s=api.svg,pic=s('svg',{'aria-hidden':true},jig),defs=s('defs',{},pic)
  const resin=s('linearGradient',{id:'rake-resin',x1:'0%',x2:'90%',y2:'51%'},defs)
  for(const [offset,color,alpha] of [[0,'#fff',.58],[.14,'#fff',.16],[.52,'#fff',0],[.9,'#041d28',.22],[1,'#192830',.5]])
    s('stop',{offset,'stop-color':color,'stop-opacity':alpha},resin)
  const mat=s('pattern',{id:'rake-weave',width:10,height:10,patternUnits:'userSpaceOnUse',patternTransform:'rotate(34)'},defs)
  s('path',{d:'M0 0H5V5H10V10H5V5H0Z',fill:'white',opacity:.23},mat)
  s('path',{d:'M0 0H10M0 0V10',fill:'none',stroke:'#27120b',opacity:.36,'stroke-width':1},mat)
  const brass=s('radialGradient',{id:'rake-brass',cx:'.3',cy:'.27',r:'.8'},defs)
  for(const [offset,color] of [[0,'#fff5ce'],[.46,'#dbad6c'],[1,'#825323']])s('stop',{offset,'stop-color':color},brass)
  const shapes=[
    'M-122 0C-124 -151 -65 -335 97 -424C121 -437 142 -432 124 -399C79 -308 44 -113 119 0Z',
    'M-122 0C-115 -204 25 -360 198 -352C239 -350 244 -330 217 -318C110 -270 27 -112 119 0Z',
    'M-122 0C-126 -159 -97 -344 -12 -465C5 -489 53 -495 62 -472C80 -425 46 -349 47 -271Q44 -101 119 0Z'
  ]
  const colors=[p.accent,p.ink,'#258f84']
  const rack=s('g',{},pic)
  const blades=shapes.map((d,i)=>{
    const g=s('g',{},rack),def=s('clipPath',{id:'rake-cut-'+i},defs)
    s('path',{d},def)
    const solid=s('g',{},g)
    const shadow=s('path',{d,fill:'#291c11',opacity:.18,transform:'translate(13 17)'},solid)
    s('path',{d,fill:colors[i]},solid)
    const graphic=s('g',{'clip-path':`url(#rake-cut-${i})`},solid)
    if(i===0){
      for(let j=0;j<7;j++)s('path',{d:`M-190 ${j*27-337}l395 -186`,stroke:p.paper,'stroke-width':15},graphic)
    }else if(i===1){
      s('circle',{cx:85,cy:-295,r:125,fill:p.accent},graphic)
      s('circle',{cx:95,cy:-295,r:82,fill:p.paper},graphic)
      s('circle',{cx:112,cy:-291,r:44,fill:p.ink},graphic)
    }else{
      for(let j=0;j<4;j++)s('path',{d:`M${-175+48*j} -99Q${-144+55*j} -346 ${21+23*j} -540`,stroke:j%2?p.paper:p.ink,'stroke-width':23,fill:'none'},graphic)
    }
    s('path',{d,fill:'url(#rake-weave)'},graphic)
    s('path',{d,fill:'url(#rake-resin)'},graphic)
    s('path',{d,fill:'none',stroke:'white',opacity:.42,'stroke-width':15},graphic)
    if(p.text===meta.defaults.text||p.text==='Onda'){
      s('text',{x:-12,y:-56,'font-size':42,'font-weight':700,'text-anchor':'middle',fill:p.paper,textLength:105,lengthAdjust:'spacingAndGlyphs',transform:'skewX(-11)'},graphic,String(p.text))
    }else{
      // Fit the natural letter widths in the original printing area, following its local angle.
      const label=String(p.text??'')
      const chars=Array.from(label)
      const gaps=Array.from(label.matchAll(/\s+/gu),m=>m.index)
      const mid=label.length/2
      const gap=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):0
      const cut=chars.length>8&&gap?gap:chars.length>14?chars.slice(0,Math.ceil(chars.length/2)).join('').length:0
      const rows=(cut?[label.slice(0,cut),label.slice(cut)]:[label]).map(line=>
        s('text',{x:-12,y:0,'font-size':100,'text-anchor':'middle','font-weight':700,fill:p.paper,transform:'skewX(-11)'},graphic,line))
      const width=Math.max(1,...rows.map(row=>row.getComputedTextLength?.()||Array.from(row.textContent).length*76))
      const size=Math.min(42/rows.length,11000/width)
      rows.forEach((row,i)=>{
        row.setAttribute('font-size',size)
        row.setAttribute('y',-69+(i-(rows.length-1)/2+.33)*size)
      })
    }
    s('path',{d:'M-118 0H117V19L108 29H-112L-118 21Z',fill:colors[i],stroke:p.ink,'stroke-width':1.4},solid)
    s('path',{d:'M-117 4H115',stroke:'#fff8','stroke-width':3},solid)
    const edge=s('path',{d,fill:'none',stroke:colors[i],'stroke-width':3.5},g)
    const pin=s('g',{},g)
    for(const [cx,r] of [[-98,9],[96,6]]){
      s('circle',{cx,cy:14,r,fill:'url(#rake-brass)',stroke:p.ink,'stroke-width':1.8},pin)
      s('circle',{cx,cy:14,r:r*.47,fill:p.ink},pin)
    }
    return {g,solid,edge,shadow,pin}
  })
  let progress=0,tall=false,compressed=false,hold=null
  function pose(t){
    progress=t
    for(const [i,{g,solid,edge,shadow,pin}] of blades.entries()){
      const x=tall?[-159,-10,153][i]:[-371,-42,342][i]
      const y=tall?[-186,39,217][i]:[14,17,13][i]
      const start=tall?[-18,1,16][i]:[-6,0,6][i]
      const scale=(tall?.9:1)+t*(tall?.56:.13)
      g.setAttribute('transform',`translate(${x*(1-t)-25*t} ${y*(1-t)+219+t*(tall?109:20)}) rotate(${start*(1-t)}) scale(${scale})`)
      solid.setAttribute('opacity',1-.81*t*t)
      edge.setAttribute('stroke-width',2.4+3*t)
      shadow.setAttribute('opacity',.18*(1-t))
      pin.setAttribute('opacity',i===2?1:1-t)
    }
  }
  api.resize((w,h)=>{
    tall=w<1.12*h
    pic.setAttribute('viewBox',tall?'-360 -545 720 1050':'-568 -307 1136 617')
    pose(progress)
  })
  const ease=t=>t*t*(3-2*t)
  function align(on){
    compressed=on
    jig.setAttribute('aria-pressed',on)
    const from=progress
    api.tween(p.duration*.56,t=>pose(from+((on?1:0)-from)*ease(t)))
  }
  function down(id,stamp){
    if(hold)return
    hold={id,stamp,was:compressed}
    align(!compressed)
  }
  function up(id,stamp,canceled=false){
    if(hold?.id!==id)return
    if(canceled||stamp-hold.stamp>375)align(hold.was)
    hold=null
  }
  api.on(jig,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    jig.setPointerCapture(e.pointerId);down(e.pointerId,e.timeStamp)
  })
  api.on(jig,'pointerup',e=>up(e.pointerId,e.timeStamp))
  api.on(jig,'lostpointercapture',e=>up(e.pointerId,e.timeStamp,true))
  api.on(jig,'keydown',e=>{
    if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)down(e.key,e.timeStamp)}
    if(e.key==='Escape'){hold=null;align(false)}
  })
  api.on(jig,'keyup',e=>up(e.key,e.timeStamp))
  api.on(jig,'blur',()=>{if(hold)up(hold.id,0,true)})
  function seek(t){pose(ease(t));compressed=t>.5;jig.setAttribute('aria-pressed',compressed)}
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
