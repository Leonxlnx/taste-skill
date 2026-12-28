export const meta = {
  id:'brisk-eyelets', title:'Brisk eyelets', kind:'component', ratio:1.55,
  tags:['running','footwear','weaving','materials'],
  use:'Let a footwear story open with a close look at the eyelets and the changing width of a shoe tongue.',
  interaction:'Pull to the right to cinch the laces. Tap to reverse or use the arrow keys.',
  defaults:{paper:'#2347e7',ink:'#091940',accent:'#e5ff51',font:'Unbounded, sans-serif',text:'PLY',duration:1150}
}
export function mount(root,p,api){
  api.css(`.upper{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-6px}
    .upper:focus-visible{outline:3px solid var(--accent);outline-offset:-6px}svg{display:block;width:100%;height:100%;pointer-events:none}`)
  const handle=api.el('div',{class:'upper',tabindex:0,role:'slider','aria-label':'Lace tension','aria-valuemin':0,'aria-valuemax':100},root)
  const s=api.svg, art=s('svg',{'aria-hidden':true},handle),defs=s('defs',{},art)
  const mesh=s('pattern',{id:'brisk-knit',width:15,height:12,patternUnits:'userSpaceOnUse',patternTransform:'skewX(14)'},defs)
  for(const [x,y] of [[4,3],[11,9]]){
    s('ellipse',{cx:x,cy:y+1.6,rx:3.7,ry:2.1,fill:'white',opacity:.23},mesh)
    s('ellipse',{cx:x,cy:y,rx:3.9,ry:2.2,fill:p.ink,opacity:.75},mesh)
  }
  const shade=s('linearGradient',{id:'brisk-edge',x1:'0%',x2:'0%',y2:'100%'},defs)
  for(const [at,color,opacity] of [[0,p.ink,.92],[.32,p.ink,.46],[.6,p.paper,0],[1,'white',.24]])
    s('stop',{offset:at,'stop-color':color,'stop-opacity':opacity},shade)
  const body=s('g',{},art)
  s('rect',{x:-500,y:-500,width:2000,height:1000,fill:p.ink},body)
  s('rect',{x:-500,y:-500,width:2000,height:1000,fill:'url(#brisk-knit)',opacity:.78},body)
  const label=s('g',{transform:'translate(793 0) rotate(90)'},body)
  s('rect',{x:-134,y:-81,width:268,height:162,fill:p.paper,rx:6},label)
  s('rect',{x:-126,y:-73,width:252,height:146,fill:'none',stroke:'#fff8','stroke-width':2,'stroke-dasharray':'7 4'},label)
  s('text',{x:0,y:26,'font-size':78,'font-weight':850,'text-anchor':'middle',textLength:203,lengthAdjust:'spacingAndGlyphs',fill:'white'},label,String(p.text).slice(0,14))
  const holes=[75,213,351,489,627], rails=[]
  for(const sign of [-1,1]){
    const rail=s('g',{},body)
    rails.push(rail)
    const edge='M-650 -450H1680V87H965Q803 98 670 27Q532 -14 86 37Q-168 72 -650 78Z'
    s('path',{d:edge,fill:p.ink,transform:'translate(6 21)',opacity:.62},rail)
    s('path',{d:edge,fill:p.paper},rail)
    s('path',{d:edge,fill:'url(#brisk-knit)'},rail)
    s('path',{d:edge,fill:'url(#brisk-edge)'},rail)
    const lip='M-620 8C-35 33 397 -84 700 -24Q810 9 961 25H1680V87H965Q803 98 670 27Q532 -14 86 37Q-168 72 -650 78Z'
    s('path',{d:lip,fill:p.paper,stroke:p.ink,'stroke-width':6},rail)
    s('path',{d:lip,fill:'none',transform:'translate(0 -8)',stroke:'white','stroke-dasharray':'7 5','stroke-width':2,opacity:.64},rail)
    for(const [i,x] of holes.entries()){
      const y=(i-2)**2*3-8
      s('path',{d:`M${x-16} ${y-23}l-53 -119h21l61 119`,fill:'white',opacity:.48},rail)
      for(const [r,fill] of [[28,p.ink],[24,'#edf2fb'],[20,'#a8b7ce'],[17,p.ink]])s('circle',{cx:x,cy:y,r,fill},rail)
      s('path',{d:`M${x-20} ${y}a20 20 0 0 0 38 9`,fill:'none',stroke:'#fff','stroke-width':3},rail)
    }
  }
  const strands=[]
  function cord(i,side,tail=false){
    const g=s('g',{'stroke-linecap':'round',fill:'none'},body)
    const lines=[[42,'#010517',.4,8],[36,p.ink,.97,2],[31,p.accent,1,0],[24,'#222700',.2,3],[21,p.accent,1,-2],[9,'white',.32,-5]]
      .map(([width,stroke,opacity,offset])=>s('path',{stroke,opacity,transform:`translate(0 ${offset})`,'stroke-width':width},g))
    const braid=s('path',{stroke:p.ink,'stroke-width':29,opacity:.27,'stroke-dasharray':'2 5 1 4','stroke-linecap':'butt'},g)
    strands.push({i,side,tail,lines,braid})
  }
  for(let i=0;i<4;i++){cord(i,-1);cord(i,1)}
  cord(4,-1,true);cord(4,1,true)
  const clamp=x=>Math.max(0,Math.min(x,1))
  let value=.24,drag=null
  function tension(v){
    value=clamp(v)
    const h=161-76*value
    for(const [i,r] of rails.entries())r.setAttribute('transform',i===0?`translate(0 -${h})`:`translate(0 ${h}) scale(1 -1)`)
    for(const {i,side,tail,lines,braid} of strands){
      const x=holes[i],y=side*(h+8-(i-2)**2*3), y2=-side*(h+8-(i-1)**2*3)
      const sag=(1-value)*(44-i*5)
      const d=tail?
        `M${x} ${y}C${710+sag} ${side*(230+sag*4)} 937 ${side*(100+sag)} 1500 ${side*170}`:
        `M${x} ${y}Q${x+69+sag} ${(y+y2)/2+side*sag} ${holes[i+1]} ${y2}`
      for(const line of lines)line.setAttribute('d',d)
      braid.setAttribute('d',d)
      braid.setAttribute('stroke-dashoffset',-value*32*(i+1))
    }
    handle.setAttribute('aria-valuenow',Math.round(value*100))
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const portrait=ratio<.89
    const width=portrait?Math.max(380,1020*ratio):Math.min(1260,Math.max(870,690*ratio))
    const height=portrait?1020:Math.min(940,width/Math.max(.01,ratio))
    art.setAttribute('viewBox',`${-width/2} ${-height/2} ${width} ${height}`)
    body.setAttribute('transform',`rotate(${portrait?73:-14}) translate(-479 0)`)
  })
  const ease=t=>t*t*(3-2*t)
  function seek(t){tension(.24+.76*ease(t))}
  function move(end){
    const start=value
    api.tween(p.duration*.68,t=>tension(start+(end-start)*ease(t)))
  }
  api.on(handle,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:value};handle.setPointerCapture(e.pointerId)
  })
  api.on(handle,'pointermove',e=>{
    if(e.pointerId===drag?.id)tension(drag.from+(e.clientX-drag.x)/Math.max(1,handle.clientWidth*.55))
  })
  api.on(handle,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(Math.abs(e.clientX-drag.x)<4)move(value>.5?0:1)
    drag=null
  })
  api.on(handle,'lostpointercapture',()=>drag=null)
  api.on(handle,'keydown',e=>{
    const v={ArrowLeft:value-.1,ArrowRight:value+.1,ArrowDown:value-.1,ArrowUp:value+.1,Home:0,End:1,' ':value>.5?0:1,Enter:value>.5?0:1}[e.key]
    if(v!=null){e.preventDefault();api.stop();tension(v)}
  })
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
