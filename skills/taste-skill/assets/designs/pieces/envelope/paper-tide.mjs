export const meta={
  id:'paper-tide',title:'Paper tide',kind:'component',ratio:1.55,
  tags:['lighting','pendant','origami','interior'],
  use:'Compare the drop and light spread of a pleated paper pendant over a walnut console.',
  interaction:'Pull the lower rim down, tap to fold it back up, or adjust the pleats with the arrow keys.',
  defaults:{paper:'#543332',ink:'#21151b',accent:'#ffdea2',pleats:32,extension:34,duration:1850}
}

export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:ns-resize;touch-action:pan-x pinch-zoom;outline-offset:-4px}canvas:focus-visible{outline:2px solid var(--accent)}')
  const view=api.el('canvas',{role:'slider','aria-label':'Pendant extension','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d')
  const clamp=x=>Math.max(0,Math.min(1,x)), pi=Math.PI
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
  function poly(points,color,edge,width=.6) {
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath()
    if(color){ c.fillStyle=color; c.fill() }
    if(edge){ c.strokeStyle=edge; c.lineWidth=width; c.stroke() }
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
  const toothprint=tooth(191,.057), folds=Math.min(48,Math.max(12,Math.round((+p.pleats||32)/2)*2))
  const ivory='#fffde9', amber=p.accent, dark=p.ink
  let value=clamp((Number(p.extension)||0)*.01), w=0,h=0,k=1
  function consoleTop(y,spread) {
    const left=-w*.5
    rect(left,y,w,h,fade(0,y,0,y+100,'#2c1713','#583327','#201015'))
    wash(-24,y+31,spread,65,'#fccc7caa','#dd92575e','#dd925700')
    // The rays of the lower flutes break up the reflection on the waxed top.
    c.save(); c.beginPath(); c.rect(left,y,w,58); c.clip()
    c.translate(-25,y+27); c.scale(spread,44)
    for(let i=0;i<folds;i++) {
      const a=i*2*pi/folds
      poly([[0,0],[Math.cos(a),Math.sin(a)],[Math.cos(a+pi/folds),Math.sin(a+pi/folds)]],
        glow(0,0,1,'#ffecb100','#ffecb123','#ffecb100'))
    }
    c.restore()
    for(let i=0;i<45;i++) {
      const d=y+(i*7.31)%58
      line(left,d,w/2,d+.7,.35+(i%4)*.1,i%3?'#1f0b0d45':'#ffe19d27')
    }
    y+=58
    rect(left,y,w,h,fade(0,y,0,y+210,'#6a392a','#3d1c19',dark))
    for(let i=0;i<Math.min(h,430);i+=1.4) {
      line(left,y+i,w/2,y+i+Math.sin(i)*4,i%5*.25,i%4<1?'#ffffff0d':'#1c080a32')
    }
    rect(left,y,w,1.8,fade(left,y,-left,y,'#2b1517',amber,'#371918'))
    rect(left,y+12,w,5,dark); rect(-205,y+17,4,h,dark); rect(147,y+17,4,h,dark)
    rect(-92,y+17,126,9,'#301113'); rect(-91,y+17,125,4,'#a46742')
    // Two thrown bowls, deliberately off the axis of the light.
    c.save(); c.translate(227,y-27)
    wash(27,0,113,13,'#150713ef','#10050d8a','#1a071400')
    for(let i=0;i<2;i++) {
      c.translate(i?-8:0,i?-19:0)
      c.beginPath(); c.moveTo(-69,-31); c.bezierCurveTo(-62,-11,-42,-5,-26,-3)
      c.lineTo(-25,0); c.quadraticCurveTo(0,5,25,0)
      c.bezierCurveTo(40,-5,62,-8,69,-31); c.closePath()
      c.fillStyle=fade(-68,0,65,0,'#e1bc89','#a97c57','#52352d','#321d1d','#23121a'); c.fill()
      oval(0,-31,69,7,fade(-70,0,70,0,amber,'#a3694d','#342023'))
      oval(0,-31,67,5.6,fade(-70,0,70,0,'#341d1a','#593227','#ab7a55'))
    }
    c.restore()
  }
  function paper(t) {
    const r=227-56*t, y=142+t*164, depth=.086, n=folds
    // Each ring is offset by half a pleat. Visible facets run back to front.
    const rings=[[.12,0],[.6,.105],[.91,.236],[1,.383],[.96,.513],[.77,.638],[.87,.74],[.74,.866],[.39,1]]
    const ring=(j,i)=>{
      const [radius,d]=rings[j], a=(i+(j%2)*.5)*2*pi/n
      const x=Math.sin(a)*radius*r
      return [x,d*y+Math.cos(a)*radius*r*depth]
    }
    oval(0,y,r*.394,r*.394*depth+1,ivory)
    for(let j=0;j<rings.length-1;j++){
      const b=j%2, frac=rings[j][1]
      // Front faces. Back facets at the poles close the scalloped ends.
      for(let i=-Math.floor(n/4)-1;i<Math.ceil(n/4)+1;i++){
        const a=ring(j,i),d=ring(j+1,i),e=ring(j+1,i+1),f=ring(j,i+1)
        const q=b?[a,d,e,f]:[d,a,f,e]
        for(let side=0;side<2;side++) {
          const pts=side?[q[0],q[2],q[3]]:[q[0],q[1],q[2]]
          const horizontal=Math.abs((pts[0][0]+pts[1][0]+pts[2][0])/(3*r))
          const shade=.14*horizontal+.13*Math.abs(frac-.49)+Math.max(0,.35-frac)*.62+(.12*Math.sin(j*1.83))+(side===b?.105:0)
          const light=tint(ivory,amber,Math.min(1,.31+shade))
          const color=tint(light,dark,clamp(shade-.11)*.9)
          const lx=(pts[0][0]+pts[1][0])/2,ly=(pts[0][1]+pts[1][1])/2
          const g=fade(lx,ly,pts[2][0],pts[2][1],color,tint(ivory,amber,.12+shade*.4))
          poly(pts,g,color,.75)
        }
      }
    }
    // A radial wash softens the valley folds nearest the bulb.
    wash(0,.57*y,r*.86,.48*y,'#fffdeeae','#fffbe853','#fffde600')
    const rr=.39*r
    oval(0,y,rr,rr*depth,fade(0,y-rr*depth,0,y+rr*depth,'#be7a41',amber,ivory))
    oval(0,y+1,rr-4,rr*depth*.7,ivory)
    line(0,y+2,0,y+29,1.3,'#cb9a5c');oval(0,y+30,4,4,fade(-4,0,4,0,dark,amber,'#57332b'))
  }
  let lastReading
  function render(t) {
    value=clamp(t)
    view.setAttribute('aria-valuenow',Math.round(value*100))
    const reading=Math.round(value*100)
    if(reading!==lastReading){
      lastReading=reading
      root.dispatchEvent(new CustomEvent('lampchange',{detail:{kind:'extension',value:reading},bubbles:true,composed:true}))
    }
    if(!w||!h)return
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    const x=-Math.min(40,w*.055), top=-181-Math.max(0,h-590)*.16
    const radius=490-86*value, cy=top+110+value*80
    rect(-w/2,-h/2,w,h,fade(-w*.5,0,w*.5,0,dark,p.paper,p.paper,dark))
    wash(x,cy,radius,radius*1.16,tint(amber,ivory,.2,.9),tint(amber,p.paper,.19,.61),tint(amber,p.paper,.33,.13),tint(amber,p.paper,.4,0))
    rect(-w/2,-h/2,w,h,fade(0,-h/2,0,h*.5,'#15081958','#14081900','#14081938'))
    const ledge=192+Math.max(0,h-590)*.18
    consoleTop(ledge,372-value*126)
    c.translate(x,top)
    line(0,-h,0,1,3.8,dark); line(-1,-h,-1,0,.7,'#cd957c')
    rect(-10,-19,20,23,fade(-10,0,10,0,'#331e15','#e5ac70','#895836','#23101a'))
    oval(0,-1,27,4,'#6c4223')
    wash(0,126+value*75,295,201+value*67,'#fff9b588','#ffdc7f43','#fff8a400')
    paper(value)
    c.translate(-x,-top)
    rect(-w/2,-h/2,w,h,toothprint)
  }
  let drag
  api.resize((a,b)=>{
    const d=Math.min(2,1940/Math.max(1,a,b))
    view.width=Math.max(1,Math.round(a*d));view.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/637,view.height/570);w=view.width/k;h=view.height/k
    render(value)
  })
  const ease=t=>.5-.5*Math.cos(t*pi)
  function move(to){const at=value;api.tween(+p.duration*.52,u=>render(at+(to-at)*ease(u)))}
  api.on(root,'lampset',e=>{
    const command=e.detail
    if(Number.isFinite(command?.value))move(clamp(command.value/100))
  })
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop(); view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,y:e.clientY,start:value,slid:false}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dy=e.clientY-drag.y
    if(Math.abs(dy)>3)drag.slid=true
    if(drag.slid)render(drag.start+dy*h/(220*Math.max(1,view.getBoundingClientRect().height)))
  })
  api.on(view,'pointerup',e=>{if(drag?.id===e.pointerId){if(!drag.slid)move(value<.55?1:0);drag=null}})
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const v={ArrowDown:value+.08,ArrowUp:value-.08,ArrowRight:value+.08,ArrowLeft:value-.08,Home:0,End:1,' ':value>.5?0:1}[e.key]
    if(v!=null){e.preventDefault();move(clamp(v))}
  })
  const start=value
  function seek(t){render(t<.62?start+(1-start)*ease(t/.62):1-ease((t-.62)/.38))}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
