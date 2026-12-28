export const meta={
  id:'space-truss',title:'Space truss',kind:'text',
  tags:['engineering','wireframe','perspective','structure'],
  use:'Build a hollow sign for an architecture programme from two outlines and a web of diagonal braces.',
  interaction:'Aim the trusses by dragging in two dimensions. Arrow keys move the back plane. Enter traces an orbit.',
  ratio:1.75,defaults:{text:'ARCH',paper:'#151c23',ink:'#f6f7ed',accent:'#eaff62',font:'Space Grotesk, Arial, sans-serif',duration:3280}
}

export function mount(root,p,api){
  const copy=String(p.text||'ARCH').trim()||'ARCH'
  api.css('button{display:block;width:100%;height:100%;background:transparent;padding:0;border:0;cursor:crosshair;touch-action:pan-y;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':'Change the depth of '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage), g=canvas.getContext('2d')
  const mask=api.el('canvas'), m=mask.getContext('2d',{willReadFrequently:true})
  let W,H,width,height,scale,cx,cy,beams=[],ties=[],x=.78,y=-.74
  function prepare(w,h){
    W=w;H=h
    if(!w||!h)return
    const px=Math.min(2,1940/w,1400/h)
    canvas.width=Math.round(px*w);canvas.height=Math.round(px*h)
    g.scale(px,px)
    m.font='700 156px '+p.font
    const metrics=m.measureText(copy)
    const span=Math.max(1,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight)
    const rise=Math.max(1,metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent)
    scale=Math.min(w*.792/span,h*.513/rise)
    width=span*scale;height=rise*scale
    cx=metrics.actualBoundingBoxLeft-span*.5;cy=metrics.actualBoundingBoxAscent-rise*.5
    // Cross-sections are sampled from the actual glyphs. Each transition
    // from air to ink starts a fresh row of ties, including the counters.
    const unit=Math.min(1,2400/span,175/rise)
    const cols=mask.width=Math.ceil(span*unit)+6, rows=mask.height=Math.ceil(rise*unit)+6
    m.font='700 156px '+p.font
    m.translate(3,3);m.scale(unit,unit);m.fillText(copy,metrics.actualBoundingBoxLeft,metrics.actualBoundingBoxAscent)
    const data=m.getImageData(0,0,cols,rows).data
    const inMask=(a,b)=>data[(a+b*cols)*4+3]>120
    beams=[];ties=[]
    const step=Math.max(3,Math.round(rise*unit/14))
    for(const vertical of [true,false]){
      const n=vertical?cols:rows, depth=vertical?rows:cols
      let previous=[]
      for(let u=4;u<n-2;u+=step){
        let hit=false, current=[]
        for(let v=1;v<depth;v++){
          const a=vertical?u:v,b=vertical?v:u
          const inside=inMask(a,b)
          if(inside===hit)continue
          hit=inside
          const point={x:((a-3)/unit-span*.5)*scale,y:((b-3)/unit-rise*.5)*scale,v,inside}
          current.push(point)
          // Horizontal samples own the nearly vertical sides of each stroke.
          const slope=Math.abs(v-(previous.find(q=>q.inside===inside&&Math.abs(q.v-v)<=step*2)?.v??v))
          if(slope>step*1.16)continue
          beams.push(point)
          const neighbor=previous.find(q=>q.inside===inside&&Math.abs(q.v-v)<step*.96)
          if(neighbor)ties.push((Math.floor(u/step)%2)?[neighbor,point]:[point,neighbor])
        }
        previous=current
      }
    }
    aim(x,y)
  }
  function aim(a,b){
    x=Math.max(-1,Math.min(1,a));y=Math.max(-1,Math.min(1,b))
    if(!W||!H)return
    const dx=Math.min(W*.138,height*.62)*x, dy=Math.min(H*.342,height*.62)*y
    const size=.915+.076*x, pen=Math.max(.56,Math.min(2.2,height*.006))
    g.clearRect(0,0,W,H)
    g.save();g.translate((W-dx)*.5,(H-dy)*.5)
    function outline(dx,dy,k,color,line,opacity){
      g.save();g.translate(dx,dy);g.scale(k*scale,k*scale);g.font='700 156px '+p.font
      g.globalAlpha=opacity;g.lineJoin='round'
      if(!line){g.fillStyle=color;g.fillText(copy,cx,cy)}
      else {g.strokeStyle=color;g.lineWidth=line/(k*scale);g.strokeText(copy,cx,cy)}
      g.restore()
    }
    outline(dx,dy,size,p.accent,0,.048)
    outline(dx,dy,size,p.accent,pen,.93)
    g.beginPath()
    for(const [a,b] of ties){g.moveTo(a.x,a.y);g.lineTo(dx+b.x*size,dy+b.y*size)}
    g.lineWidth=pen*.55;g.strokeStyle=p.accent;g.globalAlpha=.52;g.stroke()
    g.beginPath()
    for(const b of beams){g.moveTo(b.x,b.y);g.lineTo(dx+b.x*size,dy+b.y*size)}
    g.strokeStyle=p.ink;g.globalAlpha=.65;g.lineWidth=pen*.68;g.stroke()
    g.globalAlpha=1
    outline(0,0,1,p.paper,0,.69)
    outline(0,0,1,p.ink,pen*1.53,1)
    g.beginPath()
    const joint=pen*1.41
    for(const a of beams){g.moveTo(a.x+joint,a.y);g.arc(a.x,a.y,joint,0,Math.PI*2)}
    g.fillStyle=p.ink;g.fill()
    g.restore()
  }
  function seek(t){const theta=t*2*Math.PI-.764;aim(Math.cos(theta)*1.075,Math.sin(theta)*1.068)}
  function play(){api.tween(p.duration,seek)}
  function point(e){
    const box=stage.getBoundingClientRect()
    aim(((e.clientX-box.left)/Math.max(1,box.width)-.5)*2.3,((e.clientY-box.top)/Math.max(1,box.height)-.5)*2.3)
  }
  api.on(stage,'pointerdown',e=>{if(e.button)return;api.stop();stage.setPointerCapture(e.pointerId);point(e)})
  api.on(stage,'pointermove',e=>{if(stage.hasPointerCapture(e.pointerId))point(e)})
  api.on(stage,'click',e=>{if(!e.detail)play()})
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]}[e.key]
    if(d){e.preventDefault();api.stop();aim(x+d[0],y+d[1])}
  })
  api.resize(prepare)
  root.ownerDocument.fonts?.load('700 156px '+p.font,copy).then(()=>{if(!api.signal.aborted)prepare(W,H)}).catch(()=>{})
  return {seek,play}
}
