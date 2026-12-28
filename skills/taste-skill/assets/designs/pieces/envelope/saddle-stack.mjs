export const meta={
  id:'saddle-stack',title:'Saddle stack',kind:'component',ratio:1.72,
  tags:['stool','bentwood','stackable','furniture'],
  use:'See how splayed legs and a moulded ply seat allow three low stools to nest without touching the faces.',
  interaction:'Pull up to stack the stools, tap to add another, or choose the stack height with arrow keys.',
  defaults:{paper:'#a9c1c6',ink:'#182839',accent:'#c73924',birch:'#e6b778',stack:2,duration:2450}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:ns-resize;touch-action:pan-x pinch-zoom}canvas:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Stools nested','aria-valuemin':1,'aria-valuemax':3,'aria-orientation':'vertical',tabindex:0},root)
  const c=view.getContext('2d'),clamp=x=>Math.max(0,Math.min(1,x)),limit=x=>Math.max(1,Math.min(3,x))
  function stops(g,a) {
    a.forEach((v,i)=>Array.isArray(v)? g.addColorStop(v[0],v[1]):g.addColorStop(i/(a.length-1),v))
    return g
  }
  const fade=(a,b,d,e,...colors)=>stops(c.createLinearGradient(a,b,d,e),colors)
  const glow=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
  function oval(x,y,rx,ry,fill) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=fill; c.fill()
  }
  function wash(x,y,rx,ry,...colors) {
    c.save(); c.translate(x,y); c.scale(rx,ry); oval(0,0,1,1,glow(0,0,1,...colors)); c.restore()
  }
  function line(a,b,d,e,width,color) {
    c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.lineWidth=width; c.strokeStyle=color; c.stroke()
  }
  function rect(x,y,w,h,fill) { c.fillStyle=fill; c.fillRect(x,y,w,h) }
  const colors=new Map()
  function rgb(key) {
    if(!colors.has(key)){
      const sample=api.el('canvas',{width:1,height:1}).getContext('2d',{willReadFrequently:true})
      sample.fillStyle=key; sample.fillRect(0,0,1,1)
      colors.set(key,[...sample.getImageData(0,0,1,1).data].slice(0,3))
    }
    return colors.get(key)
  }
  function tint(from,to,t,opacity=1){
    const a=rgb(from),b=rgb(to)
    return 'rgba('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+','+opacity+')'
  }
  function tooth(size,amount,seed=29) {
    const tile=api.el('canvas',{width:size,height:size}), g=tile.getContext('2d'), pixels=g.createImageData(size,size)
    for(let i=0;i<pixels.data.length;i+=4) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=seed&0x80000000?255:0
      pixels.data[i+3]=(seed>>>18 & 255)*amount
    }
    g.putImageData(pixels,0,0)
    return c.createPattern(tile,'repeat')
  }
  const veneer=p.birch,ink=p.ink,grain=tooth(223,.057)
  const finishes=[ink,veneer,p.accent]
  const warm=(col,t)=>tint(col,'#fff6dd',t),cool=(col,t)=>tint(col,'#0e1923',t)
  const ease=t=>clamp(t)**2*(3-2*clamp(t))
  function leg(x,y,sign,col,back) {
    c.save();c.translate(x,y);c.scale(sign,1)
    // A continuous bend with the exposed plies on the narrow edge.
    const leg=new Path2D('M-28 -5 L-3 -5 Q9 -5 16 15 L63 154 Q64 158 61 159 L51 161 Q48 161 47 157 L2 23 Q-1 14 -14 14 L-28 14Z')
    const edge=new Path2D('M-7 0 Q7 0 11 17 L56 156 L50 158 L5 21 Q2 10 -7 10Z')
    c.fillStyle=fade(0,0,50,157,cool(col,.77),cool(col,back?.45:.06),cool(col,back?.63:.22));c.fill(leg)
    c.fillStyle=fade(-6,0,54,151,cool(veneer,.65),cool(veneer,back?.43:.15),warm(veneer,back?.03:.22));c.fill(edge)
    line(7,19,53,156,.65,'#4e251c9b');line(8.7,18,55,156,.75,'#69372085')
    line(15,17,61,153,1.15,warm(col,.29))
    line(50,159,61,156,3.8,ink)
    c.restore()
  }
  const face='M-107 -10 Q-114 -14 -105 -22 L-71 -51 Q-65 -56 -57 -52 Q25 -18 102 -53 Q114 -57 109 -45 L83 -11 Q80 -5 71 -2 Q-15 35 -107 -10Z'
  const grip='M-28 -17 Q-33 -22 -23 -25 Q-1 -21 19 -25 Q26 -24 22 -17 Q8 -11 -28 -17Z'
  function stool(x,y,index,rear=false) {
    const col=finishes[index]
    c.save();c.translate(x,y)
    if(rear){leg(-38,-31,-1,col,true);leg(77,-31,1,col,true);c.restore();return}
    c.save();c.translate(0,10)
    const panel=new Path2D(face)
    c.fillStyle=fade(-110,0,103,0,cool(col,.21),cool(col,.5),cool(col,.11),cool(col,.65));c.fill(panel)
    c.restore()
    leg(-76,1,-1,col,false);leg(42,1,1,col,false)
    for(let i=11;i>0;i-=1.4) {
      c.save();c.translate(0,i)
      c.fillStyle=fade(-98,0,99,0,warm(veneer,.17),cool(veneer,.21),veneer,cool(veneer,.57))
      c.fill(panel);c.strokeStyle='#4b190976';c.lineWidth=.55;c.stroke(panel)
      c.restore()
    }
    const surface=new Path2D(face+' '+grip)
    c.fillStyle=fade(-84,-44,93,-27,warm(col,.22),col,cool(col,.22),warm(col,.23))
    c.fill(surface,'evenodd')
    c.save();c.clip(surface,'evenodd')
    for(let i=0;i<38;i++){
      const dy=-58+i*1.78
      c.beginPath();c.moveTo(-124,dy)
      c.bezierCurveTo(-40,dy+39+Math.cos(i*.32)*2,26,dy+35,120,dy-8)
      c.strokeStyle=i%3?'#230c040f':'#ffedd926';c.lineWidth=.63;c.stroke()
    }
    c.restore()
    const slot=new Path2D(grip)
    c.fillStyle=fade(0,-25,0,-12,cool(col,.6),ink,'#080c0f');c.fill(slot)
    c.lineWidth=.86;c.strokeStyle=warm(col,.31);c.stroke(slot)
    for(const sx of [-76,44]){
      const sy=sx===44?-6:-10
      oval(sx,sy,3,1.8,cool(col,.65));oval(sx,sy-.5,2.4,1.3,warm(col,.45))
    }
    c.restore()
  }
  let w,h,k,count=limit(Number(p.stack)||1),index=Math.round(count)-1
  function render(u) {
    count=limit(u)
    view.setAttribute('aria-valuenow',Math.round(count))
    view.setAttribute('aria-valuetext',Math.round(count)+' nested')
    if(!k)return
    const a=clamp(count-1),b=clamp(count-2),t=ease(a),v=ease(b)
    // The base and spare stool stay on the ground. Each moving stool lifts before translating sideways.
    const rise=(u,d)=>d*ease(u)+145*Math.sin(Math.PI*u)**2
    const base=-241*(1-t)-141*t*(1-v)
    const pose=[
      [base,-25+12*t],
      [base+241*(1-ease((a-.08)/.84)),-7+12*t-rise(a,65)],
      [(242-98*t)*(1-ease((b-.08)/.84)),14-rise(b,121)]
    ]
    const zoom=1+.22*t+.19*v-.17*(Math.sin(Math.PI*a)**2+Math.sin(Math.PI*b)**2)
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    rect(-w/2,-h/2,w,h,fade(-w*.26,-h/2,w*.4,h*.3,warm(p.paper,.31),p.paper,cool(p.paper,.22)))
    c.save();c.rotate(.42)
    rect(171,-h-w,w,h*2+w*2,fade(171,0,349,0,'#00668000','#1247631c','#12344324'))
    rect(-w,-h-w,Math.max(0,w-231),h*2+w*2,fade(-251,0,-231,0,'#e4f6ed40','#fff7ef00'))
    c.restore()
    c.save();c.scale(zoom,zoom)
    c.translate(0,-48+38*t+21*v+57*(Math.sin(Math.PI*a)**2+Math.sin(Math.PI*b)**2))
    for(const [i,[x,y]] of pose.entries()){
      const z=clamp(1-(i===0?0:i===1?a:b)*1.5)
      if(!z)continue
      c.save();c.globalAlpha=z
      wash(x+29,156+y,172,49,'#0716255e','#19283720','#0f293c00')
      for(const [dx,dy] of [[-131,160],[97,160],[-93,129],[132,129]]){
        wash(x+dx+11,y+dy,39,5,'#1827368c','#0e1a2c00')
      }
      c.restore()
    }
    for(const [i,[x,y]] of pose.entries())stool(x,y,i,true)
    for(const [i,[x,y]] of pose.entries())stool(x,y,i)
    c.restore();rect(-w/2,-h/2,w,h,grain)
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1820/Math.max(a,b,1))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/866,view.height/496);w=view.width/k;h=view.height/k
    render(count)
  })
  let drag
  function stack(n) {
    const from=count,to=Math.round(limit(n))
    api.tween(+p.duration*(.25+Math.abs(to-from)*.23),t=>render(from+(to-from)*ease(t)))
    if(index!==to-1){index=to-1;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))}
  }
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,y:e.clientY,from:count,moved:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dy=e.clientY-drag.y
    if(Math.abs(dy)>4)drag.moved=true
    if(drag.moved)render(drag.from-3.1*dy/Math.max(1,view.getBoundingClientRect().height))
  })
  api.on(view,'pointerup',e=>{if(drag?.id===e.pointerId){stack(drag.moved?count:(index+1)%3+1);drag=null}})
  api.on(view,'lostpointercapture',()=>{if(drag)stack(index+1);drag=null})
  api.on(view,'keydown',e=>{
    const v={ArrowDown:index,ArrowUp:index+2,ArrowRight:index+2,ArrowLeft:index,Home:1,End:3,' ':(index+1)%3+1}[e.key]
    if(v!=null){e.preventDefault();stack(v)}
  })
  const start=count
  function seek(t){render(t<.36?start+(1-start)*ease(t/.36):1+2*ease((t-.36)/.64));index=Math.round(count)-1}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
