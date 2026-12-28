export const meta={
  id:'split-case',title:'Split case',kind:'text',
  tags:['packaging','rigid box','wrap','perspective'],
  use:'Wrap a name around two faces of a rigid box and split the lettering at the lid.',
  interaction:'Tap or press Enter to lift and replace the lid. Drag sideways or use the arrow keys to inspect the wrap.',
  ratio:1.55,defaults:{text:'FORM',paper:'#d7dbe9',ink:'#f3fa84',accent:'#2435af',font:'Archivo, Arial Black, sans-serif',duration:2900}
}

export function mount(root,p,api){
  const copy=String(p.text||'FORM').trim()||'FORM'
  api.css('button{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y;padding:0;border:0;background:transparent;outline-offset:-4px!important}button:active{cursor:grabbing}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':'Open the '+copy+' box'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button), g=canvas.getContext('2d')
  let width,height,turn=.467,open=.068,pressed,dragged=false
  const depth=.415, tall=.466,cut=.204
  function polygon(fill,alpha,...pairs){
    g.beginPath()
    for(let i=0;i<pairs.length;i+=2)g[i?'lineTo':'moveTo'](pairs[i],pairs[i+1])
    g.closePath()
    g.globalAlpha=alpha;g.fillStyle=fill;g.fill();g.globalAlpha=1
  }
  function pose(a,lift){
    turn=Math.max(0,Math.min(1,a));open=Math.max(0,Math.min(1,lift))
    if(!width||!height)return
    const theta=.335+turn*.87, lean=.282-.043*open
    const ux=Math.cos(theta),uy=Math.sin(theta)*lean,vx=Math.sin(theta),vy=-Math.cos(theta)*lean
    const unit=Math.min(.812*width,.92*height), dz=.155*open
    const originX=(width-unit*(ux+depth*vx))*.5,originY=(height-unit*(uy+depth*vy+tall-dz))*.5
    g.clearRect(0,0,width,height)
    g.save();g.translate(originX,originY);g.scale(unit,unit)
    // Ground contact and the longer shadow share the same footprint.
    for(let i=12;i>=0;i--){
      const k=.127*i/12
      polygon('#10152d',.015+k*.058,0,tall,ux,uy+tall,ux+vx*depth+k,uy+vy*depth+tall+k*.55,ux+k,uy+tall+k*.55,k,tall+k*.55)
    }
    const font='900 160px '+p.font
    g.font=font
    const m=g.measureText(copy),span=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
    const high=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    const textWidth=Math.min(1+depth-.079,span*(tall-.06)/high*1.6)
    const textHeight=Math.min(tall-.076,textWidth*high/span*1.49)
    function face(side,top,bottom,dx,dy){
      g.save()
      if(side)g.transform(vx,vy,0,1,dx+ux,dy+uy)
      else g.transform(ux,uy,0,1,dx,dy)
      const length=side?depth:1
      g.fillStyle=p.accent;g.fillRect(-.0008,top,length+.0016,bottom-top)
      g.beginPath();g.rect(0,top,length,bottom-top);g.clip()
      g.save()
      g.translate((1+depth-textWidth)*.5-(side?1:0),(tall-textHeight)*.5)
      g.scale(textWidth/span,textHeight/high)
      g.fillStyle=p.ink;g.fillText(copy,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
      g.restore()
      if(side){g.fillStyle='rgba(6,11,45,.345)';g.fillRect(0,top,length,bottom-top)}
      const edge=g.createLinearGradient(0,top,0,bottom)
      edge.addColorStop(0,'rgba(255,255,255,.19)');edge.addColorStop(.023,'rgba(255,255,255,.01)')
      edge.addColorStop(.943,'rgba(0,0,0,.03)');edge.addColorStop(1,'rgba(0,0,0,.21)')
      g.fillStyle=edge;g.fillRect(0,top,length,bottom-top)
      g.restore()
    }
    function plane(x,y,inside){
      g.save();g.transform(ux,uy,vx,vy,x,y)
      g.fillStyle=p.accent;g.fillRect(0,0,1,depth)
      g.fillStyle=inside?'rgba(0,0,0,.58)':'rgba(255,255,255,.18)';g.fillRect(0,0,1,depth)
      if(!inside){
        // A single fabric loop continues across the roof to the back lip.
        g.fillStyle=p.ink;g.fillRect(.701,.104,.074,depth-.104)
        g.fillStyle='rgba(0,0,0,.14)';g.fillRect(.701,.104,.074,.016)
        g.fillStyle='rgba(255,255,255,.22)';g.fillRect(0,0,1,.004)
      }else{
        g.strokeStyle=p.accent;g.lineWidth=.021;g.strokeRect(.011,.011,.978,depth-.022)
      }
      g.restore()
    }
    plane(0,cut,true)
    face(true,cut,tall,0,0);face(false,cut,tall,0,0)
    // Inner collar remains seated as the lid floats off.
    if(dz>.001){
      const offsetX=.014*(ux+vx),offsetY=.014*(uy+vy)
      g.save();g.translate(offsetX,offsetY+cut-dz*.53)
      g.scale(.972,1);plane(0,0,true)
      for(const side of [true,false]){
        g.save()
        if(side)g.transform(vx,vy,0,1,ux,uy)
        else g.transform(ux,uy,0,1,0,0)
        const len=side?depth:1
        g.fillStyle=p.accent;g.fillRect(0,0,len,dz*.53)
        g.fillStyle=side?'rgba(0,0,0,.55)':'rgba(0,0,0,.32)';g.fillRect(0,0,len,dz*.53);g.restore()
      }
      g.restore()
    }
    const dx=-.035*open,dy=-dz
    plane(dx,dy,false)
    face(true,0,cut,dx,dy);face(false,0,cut,dx,dy)
    g.restore()
  }
  const seek=t=>pose(.467+.317*Math.sin(t*2*Math.PI),.068+.925*Math.sin(Math.PI*t)**3)
  function play(){api.tween(p.duration,seek)}
  api.resize((w,h)=>{
    width=w;height=h
    if(!w||!h)return
    const pixel=Math.min(2,1800/w,1250/h)
    canvas.width=Math.round(pixel*w);canvas.height=Math.round(pixel*h)
    g.scale(pixel,pixel);pose(turn,open)
  })
  root.ownerDocument.fonts?.load('900 160px '+p.font,copy).then(()=>{if(!api.signal.aborted)pose(turn,open)}).catch(()=>{})
  api.on(button,'pointerdown',e=>{
    if(e.button)return
    api.stop();pressed={x:e.clientX,turn};dragged=false;button.setPointerCapture(e.pointerId)
  })
  api.on(button,'pointermove',e=>{
    if(!pressed||!button.hasPointerCapture(e.pointerId))return
    const shift=e.clientX-pressed.x
    if(Math.abs(shift)>3)dragged=true
    if(dragged)pose(pressed.turn+1.55*shift/Math.max(1,width),open)
  })
  api.on(button,'lostpointercapture',()=>{pressed=null})
  api.on(button,'click',e=>{
    if(e.detail&&dragged)return
    const start=turn,level=open
    api.tween(p.duration,t=>pose(start+.094*Math.sin(t*2*Math.PI),level+(.989-level)*Math.sin(t*Math.PI)**2))
  })
  api.on(button,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){api.stop();e.preventDefault();pose(turn+(e.key==='ArrowRight'?.09:-.09),open)}})
  return {seek,play}
}
