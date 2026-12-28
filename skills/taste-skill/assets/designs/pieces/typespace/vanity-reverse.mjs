export const meta={
  id:'vanity-reverse',title:'Vanity reverse',kind:'text',
  tags:['mirror','beauty','serif','reflection'],
  use:'Catch a second, reversed reading of a beauty name in a hand mirror.',
  interaction:'Pull the handle across the name or use the arrow keys to turn it. Tap or press Enter for a sweep.',
  ratio:1.55,defaults:{text:'Veil',paper:'#291b2e',ink:'#fcf1d8',accent:'#bf849b',font:'Instrument Serif, Georgia, serif',duration:3680}
}

export function mount(root,p,api){
  const copy=String(p.text||'Veil').trim()||'Veil'
  api.css('button{display:block;width:100%;height:100%;border:0;background:transparent;padding:0;cursor:grab;outline-offset:-4px!important;touch-action:pan-y}button:active{cursor:grabbing}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':'Turn the mirror behind '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage), g=canvas.getContext('2d')
  let w,h,r,position=.67,press=null,dragged=false
  function ombre(x,y,x2,y2,stops){
    const fill=g.createLinearGradient(x,y,x2,y2)
    for(const [a,b] of stops)fill.addColorStop(a,b)
    return fill
  }
  function word(x,y,flipped,color){
    g.save()
    g.font='400 174px '+p.font
    const m=g.measureText(copy), span=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight), rise=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    const s=Math.min(w*.784/span,h*.496/rise)
    g.translate(x,y)
    g.scale(flipped?-s*1.14:s,flipped?s*1.06:s)
    g.fillStyle=color;g.fillText(copy,m.actualBoundingBoxLeft-span*.5,m.actualBoundingBoxAscent-rise*.5)
    g.restore()
  }
  function mirror(q){
    position=Math.min(1,Math.max(0,q))
    if(!w||!h)return
    const turn=(position-.5)*2
    const x=w*.5+turn*w*.235,y=h*.399+r*.116*turn*turn
    const tilt=.54*turn+.136, narrow=1-.21*turn*turn
    g.clearRect(0,0,w,h)
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(r*narrow,r)
    const stops=[[0,p.paper],[.086,p.accent],[.19,p.ink],[.246,p.paper],[.51,p.accent],[.625,p.ink],[.66,p.accent],[.926,p.paper],[1,p.ink]]
    const handle=ombre(-.104,0,.104,0,stops)
    g.beginPath();g.moveTo(-.074,.89)
    g.bezierCurveTo(-.14,1.08,-.034,1.024,-.062,1.308)
    g.bezierCurveTo(-.072,1.7,-.132,2.1,-.114,2.32)
    g.bezierCurveTo(-.099,2.488,.099,2.488,.114,2.32)
    g.bezierCurveTo(.132,2.1,.072,1.7,.062,1.308)
    g.bezierCurveTo(.034,1.024,.14,1.08,.074,.89)
    g.closePath();g.fillStyle=handle;g.fill()
    for(const [y0,len] of [[1.05,.112],[1.086,.1],[1.124,.083]]){
      g.fillStyle=p.paper;g.fillRect(-len,y0-.003,len*2,.031)
      g.fillStyle=handle;g.fillRect(-len,y0,len*2,.022)
    }
    const oval=(width,height,paint,dx=0,dy=0)=>{
      g.beginPath();g.ellipse(dx,dy,width,height,0,0,Math.PI*2);g.fillStyle=paint;g.fill()
    }
    oval(.806,1.015,ombre(-1,0,1,1,stops),-.042*turn,.019)
    oval(.801,1.01,ombre(-.71,-.78,.76,.81,stops))
    oval(.787,.991,p.paper)
    oval(.782,.986,ombre(.48,-.82,-.7,.71,stops))
    oval(.753,.954,p.paper)
    oval(.741,.941,ombre(-.63,-.88,.5,.75,[[0,p.paper],[.419,p.accent],[.422,p.accent],[.78,p.paper],[1,p.accent]]))
    g.clip()
    // Counter-rotate the reflected name, keeping it upright as the handle tilts.
    g.save();g.rotate(-tilt*.62);g.scale(1/(r*narrow),1/r)
    g.globalAlpha=.87
    word((.35-turn*.76)*r,-r*.222,true,p.paper)
    g.restore()
    const inset=turn*.76
    g.fillStyle=ombre(inset-1,-.3,inset+1,.32,[[0,'transparent'],[.129,'rgba(255,255,255,.025)'],[.132,'rgba(255,250,242,.21)'],[.331,'rgba(255,250,242,.088)'],[.334,'transparent'],[.712,'rgba(255,255,255,.014)'],[.722,'rgba(255,255,255,.08)'],[.741,'transparent'],[1,'transparent']])
    g.fillRect(-1,-1,2,2)
    const rim=g.createRadialGradient(0,0,.47,0,0,.95)
    rim.addColorStop(0,'transparent');rim.addColorStop(.82,'rgba(25,4,19,.025)');rim.addColorStop(1,'rgba(25,4,19,.48)')
    g.scale(.788,1);g.fillStyle=rim;g.fillRect(-1,-1,2,2);g.restore()
    word(w*.5,h*.582,false,p.ink)
  }
  function seek(t){mirror(.5+.421*Math.sin(2*Math.PI*t+2.726))}
  function play(){api.tween(p.duration,seek)}
  api.resize((W,H)=>{
    w=W;h=H
    if(!w||!h)return
    const px=Math.min(2,1750/w,1400/h)
    canvas.width=Math.round(px*w);canvas.height=Math.round(px*h);g.scale(px,px)
    r=Math.min(w*.345,h*.361)
    mirror(position)
  })
  root.ownerDocument.fonts?.load('400 174px '+p.font,copy).then(()=>{if(!api.signal.aborted)mirror(position)}).catch(()=>{})
  api.on(stage,'pointerdown',e=>{if(e.button)return;api.stop();press={x:e.clientX,from:position};dragged=false;stage.setPointerCapture(e.pointerId)})
  api.on(stage,'pointermove',e=>{
    if(!press||!stage.hasPointerCapture(e.pointerId))return
    const d=e.clientX-press.x
    if(Math.abs(d)>2)dragged=true
    if(dragged)mirror(press.from+d*1.9/Math.max(1,w))
  })
  api.on(stage,'lostpointercapture',()=>{press=null})
  api.on(stage,'click',e=>{if(!e.detail||!dragged)play()})
  api.on(stage,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){api.stop();e.preventDefault();mirror(position+(e.key==='ArrowRight'?.09:-.09))}})
  return {seek,play}
}
