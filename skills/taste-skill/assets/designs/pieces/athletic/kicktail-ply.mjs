export const meta={
  id:'kicktail-ply',title:'Kicktail ply',kind:'component',ratio:1.82,
  tags:['skateboarding','product','flip','screen print'],
  use:'Flip the skateboard from its printed underside to a Berlin skate photograph set into the grip tape.',
  interaction:'Swipe sideways to roll the deck, tap it or press Space to see the other face.',
  defaults:{paper:'#fee7d5',ink:'#182642',accent:'#e83b46',font:'Anton, Impact, sans-serif',text:'FARSIDE',images:['@motion/5'],alt:'A skateboarder jumps above a flight of steps in Berlin, with the board turning beneath his feet.',duration:1250}
}
export function mount(root,p,api){
  api.css(`.bench{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;perspective:150cqw}
    .bench:active{cursor:grabbing}.bench:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}
    .rest,.board,.ply,.shade{position:absolute;pointer-events:none}
    .rest,.board{transform-style:preserve-3d}.board,.ply{inset:0;width:100%;height:100%}
    .ply{display:block;overflow:visible}.shade{inset:4% -4% -21%;background:radial-gradient(closest-side,#30211f4f,transparent);transform:translateZ(-7cqw)}`)
  const table=api.el('div',{class:'bench',role:'button',tabindex:0,'aria-label':'Turn the skateboard over','aria-description':p.alt,'aria-pressed':false},root)
  const holder=api.el('div',{class:'rest'},table),shade=api.el('div',{class:'shade'},holder),deck=api.el('div',{class:'board'},holder)
  const s=api.svg, references=s('svg',{width:0,height:0,'aria-hidden':true},table),defs=s('defs',{},references)
  const outline='M115 6Q500 20 885 6C1038 7 1038 264 885 264Q500 250 115 264C-38 264 -38 7 115 6Z'
  s('path',{id:'kick-profile',d:outline},defs)
  const trim=s('clipPath',{id:'kick-cutter'},defs)
  s('path',{d:outline},trim)
  const grit=s('pattern',{id:'kick-grit',width:10,height:9,patternUnits:'userSpaceOnUse'},defs)
  s('path',{d:'M0 3l2 -1m0 5 3 -2m2 3h2M6 2l2 2',stroke:'#fff','stroke-width':1,opacity:.22},grit)
  const polished=s('linearGradient',{id:'kick-polish',x1:'0%',x2:'100%',y2:'0%'},defs)
  for(const [offset,color] of [[0,'#444955'],[.16,'#a8b1c2'],[.39,'#fff'],[.5,'#c7c7c7'],[.78,'#75797f'],[1,'#e5e2dd']])s('stop',{offset,'stop-color':color},polished)
  const layer=(z,reverse=false)=>{
    const node=s('svg',{class:'ply',viewBox:'0 0 1000 270','aria-hidden':true},deck)
    node.style.transform=`translateZ(${z*100/1000}cqi) rotateX(${reverse?180:0}deg)`
    return node
  }
  for(const [z,color] of [[-5,'#9b5b39'],[-2,'#e5ba85'],[1,p.ink],[4,'#e7b784']])s('use',{href:'#kick-profile',fill:color},layer(z))
  const top=layer(-7,true),bottom=layer(7)
  const print=s('g',{'clip-path':'url(#kick-cutter)'},bottom)
  s('use',{href:'#kick-profile',fill:p.accent},print)
  s('path',{d:'M55 -4H260L112 310H-100ZM926 -15H1103L951 319H772ZM638 -10H761L599 283H486Z',fill:p.ink},print)
  for(let i=0;i<5;i++){
    s('path',{d:`M${85+i*205} 120l14 33 37 1 -29 23 10 36 -32 -20 -32 20 9 -36 -28 -23 37 -1Z`,fill:p.paper,transform:'translate(-10 -28)'},print)
  }
  if(p.text===meta.defaults.text||p.text==='RACKET'){
    s('text',{x:550,y:227,transform:'skewX(-11)','font-size':212,fill:p.paper,'text-anchor':'middle',textLength:506,lengthAdjust:'spacingAndGlyphs',stroke:p.accent,'stroke-width':10,'paint-order':'stroke'},print,String(p.text))
  }else{
    // Fit the natural letter widths in the original printing area, following its local angle.
    const label=String(p.text??'')
    const chars=Array.from(label)
    const gaps=Array.from(label.matchAll(/\s+/gu),m=>m.index)
    const mid=label.length/2
    const gap=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):0
    const cut=chars.length>10&&gap?gap:chars.length>16?chars.slice(0,Math.ceil(chars.length/2)).join('').length:0
    const rows=(cut?[label.slice(0,cut),label.slice(cut)]:[label]).map(line=>
      s('text',{x:526,y:0,'font-size':100,'text-anchor':'middle',fill:p.paper,transform:'skewX(-11)',stroke:p.accent,'paint-order':'stroke'},print,line))
    const width=Math.max(1,...rows.map(row=>row.getComputedTextLength?.()||Array.from(row.textContent).length*63))
    const size=Math.min(190/rows.length,49200/width)
    rows.forEach((row,i)=>{
      row.setAttribute('font-size',size)
      row.setAttribute('y',135+(i-(rows.length-1)/2+.33)*size)
      row.setAttribute('stroke-width',size*0.065)
    })
  }
  s('use',{href:'#kick-profile',fill:p.ink},top)
  s('use',{href:'#kick-profile',fill:'url(#kick-grit)'},top)
  const cut=s('clipPath',{id:'kick-window'},defs)
  s('path',{d:'M455 28H657L573 242H371Z'},cut)
  s('path',{d:'M671 28H698L614 242H587ZM711 28H720L636 242H627Z',fill:p.accent},top)
  const inlay=s('g',{'clip-path':'url(#kick-window)'},top)
  s('rect',{x:350,width:390,height:270,fill:p.accent},inlay)
  if(p.images?.[0])s('image',{href:p.images[0],x:350,y:14,width:316,height:250,preserveAspectRatio:'xMidYMid slice'},inlay)
  const axles=layer(21),tracks=layer(41),wheels=layer(74)
  // Sidewalls sit across the deck's plane and remain visible halfway through a roll.
  const sides=[6,56,214,264].map(y=>{
    const plane=layer(42)
    for(const x of [193,807]){
      for(const [r,fill] of [[35,'#aea586'],[32,'#fff8d8'],[19,p.accent],[14,'#ebe2c6'],[10,'url(#kick-polish)'],[5,p.ink]])
        s('circle',{cx:x,cy:135,r,fill},plane)
    }
    return {plane,y}
  })
  const chassis=layer(23)
  for(const x of [193,807])s('path',{d:`M${x-43} 119H${x+43}L${x+24} 155H${x-24}Z`,fill:'url(#kick-polish)',stroke:p.ink,'stroke-width':2},chassis)
  for(const pos of [193,807]){
    const metal='url(#kick-polish)'
    for(const x of [pos-31,pos+31])for(const y of [111,159]){
      s('circle',{cx:x,cy:y,r:6,fill:'#b9baba',stroke:'#0b1014','stroke-width':1.4},top)
      s('path',{d:`M${x-3} ${y}h6m-3 -3v6`,stroke:p.ink,'stroke-width':1.7},top)
    }
    s('rect',{x:pos-49,y:91,width:98,height:88,rx:11,fill:metal,stroke:'#373d46','stroke-width':4},axles)
    s('path',{d:`M${pos} 48V222`,stroke:'#262833','stroke-width':25},tracks)
    s('path',{d:`M${pos} 48V222`,stroke:metal,'stroke-width':20},tracks)
    const bridge=s('g',{transform:`translate(${pos} 135) scale(${pos<500?1:-1} 1)`},tracks)
    s('path',{d:'M-16 -84H16C16 -30 47 -22 47 0S16 30 16 84H-16Z',fill:metal,stroke:'#434b58','stroke-width':2},bridge)
    for(const [r,fill] of [[21,'#2e3138'],[16,p.accent],[12,metal],[7,'#3f4240']])s('circle',{cx:27,r,fill},bridge)
    for(const y of [31,239]){
      for(const [z,f] of [[tracks,'#80715a'],[wheels,'#fff8d8']]){
        s('rect',{x:pos-36,y:y-26,width:72,height:52,rx:14,fill:f,stroke:'#2d242251','stroke-width':2},z)
      }
      s('path',{d:`M${pos-26} ${y+19}h52M${pos-21} ${y-18}h42`,stroke:'#cea969','stroke-width':2,opacity:.7},wheels)
    }
  }
  api.resize((w,h)=>{
    const a=w/Math.max(1,h)
    const deg=a<.88?-63:a<1.46?-32:-14
    const c=Math.abs(Math.cos(deg*Math.PI/180)),si=Math.abs(Math.sin(deg*Math.PI/180))
    const width=Math.min(w*.9/(c+.27*si),h*.88/(si+.27*c))
    table.style.perspective=Math.max(w,h)*1.32+'px'
    Object.assign(holder.style,{width:width+'px',height:width*.27+'px',left:(w-width)/2+'px',top:(h-width*.27)/2+'px',transform:`rotate(${deg}deg) rotateY(-7deg)`})
    const unit=width/1000
    const heights=[-5,-2,1,4,-7,7,21,41,74]
    heights.forEach((height,i)=>deck.children[i].style.transform=`translateZ(${height*unit}px) rotateX(${i===4?180:0}deg)`)
    for(const {plane,y} of sides)plane.style.transform=`translateY(${(y-135)*unit}px) translateZ(${42*unit}px) rotateX(90deg)`
    chassis.style.transform=`translateZ(${23*unit}px) rotateX(90deg)`
  })
  let angle=0,drag=null,face=0
  function rotate(deg){
    angle=deg
    const spin=Math.sin(deg*Math.PI/180)
    deck.style.transform=`translateZ(${Math.abs(spin)*3}cqi) rotateX(${deg-12}deg)`
    shade.style.opacity=1-Math.abs(spin)*.72
    table.setAttribute('aria-pressed',Math.cos(deg*Math.PI/180)<0)
  }
  function finish(end){
    const from=angle
    api.tween(p.duration*.76,t=>{
      rotate(from+(end-from)*(1-(1-t)**3*Math.cos(t*2.7)))
      if(t===1){
        const index=Math.abs(Math.round(end/180))%2
        if(index!==face){
          face=index
          root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
        }
      }
    })
  }
  api.on(table,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();drag={x:e.clientX,from:angle,id:e.pointerId};table.setPointerCapture(e.pointerId)
  })
  api.on(table,'pointermove',e=>{
    if(e.pointerId===drag?.id)rotate(drag.from+(e.clientX-drag.x)*320/Math.max(1,table.clientWidth))
  })
  api.on(table,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    finish((Math.round(angle/180)+(Math.abs(e.clientX-drag.x)<5?1:0))*180);drag=null
  })
  api.on(table,'lostpointercapture',()=>drag=null)
  api.on(table,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return
    e.preventDefault();finish((Math.round(angle/180)+(e.key==='ArrowLeft'?-1:1))*180)
  })
  function seek(t){rotate(180*(t*t*(3-2*t)))}
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
