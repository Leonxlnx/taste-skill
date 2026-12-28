export const meta={
  id:'anamorphic-drum',title:'Anamorphic drum',kind:'text',
  tags:['mirror','anamorphosis','cylinder','reflection'],
  use:'Recover an exhibition name from a fan of lettering in a cylindrical mirror.',
  interaction:'Drag the inscription around the drum, use the arrows to turn it, or press Enter to rock the mirror.',
  ratio:1.55,
  defaults:{text:'VOX',paper:'#ecedf0',ink:'#0a218d',accent:'#234ef7',font:'Archivo, Arial, sans-serif',duration:4000}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim() || 'VOX'
  api.css('button{display:block;width:100%;height:100%;padding:0;border:none;background:none;cursor:grab;touch-action:pan-y}button:active{cursor:grabbing}button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}canvas{display:block;width:100%;height:100%}')
  const handle=api.el('button',{type:'button','aria-label':copy+' — rotate the cylindrical mirror'},root)
  const surface=api.el('canvas',{'aria-hidden':'true'},handle),ctx=surface.getContext('2d')
  const paint=api.el('canvas'),mirror=api.el('canvas')
  const stamp=paint.getContext('2d'),reflection=mirror.getContext('2d')
  const font='900 160px '+p.font
  const clamp=x=>Math.min(1,Math.max(-1,x))
  let w,h,r,ry,y,letterHeight,turn=-.43
  function resize(width,height){
    if(!width||!height)return
    const ratio=Math.min(2,1500/width,1450/height)
    w=surface.width=Math.max(2,Math.round(width*ratio))
    h=surface.height=Math.max(2,Math.round(height*ratio))
    r=Math.min(w*.244,h*.51)
    ry=Math.min(.191*h,r*.51)
    y=h*.5-ry*.25
    const runs=[]
    stamp.font=font
    for(const paragraph of copy.split(/\n/)){
      let line=''
      for(const token of paragraph.trim().split(/\s+/)){
        const candidate=line?line+' '+token:token
        if(line&&stamp.measureText(candidate).width>660){runs.push(line);line=token}
        else line=candidate
      }
      if(line)runs.push(line)
    }
    const box=runs.map(s=>stamp.measureText(s))
    const row=Math.max(1,...box.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
    const widest=Math.max(1,...box.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight))
    const span=row*(1.12*runs.length-.12)
    const area=1.56*r
    letterHeight=Math.min(area*span/widest,.34*h)
    const zoom=Math.min(area/widest,letterHeight/span)
    paint.width=mirror.width=Math.max(8,Math.ceil(area*1.35))
    paint.height=mirror.height=Math.max(8,Math.ceil(letterHeight*1.35)+4)
    stamp.scale(paint.width/area,paint.width/area)
    stamp.translate(area/2,1.4)
    stamp.scale(zoom,zoom)
    stamp.fillStyle=p.accent
    stamp.font=font
    box.forEach((m,i)=>stamp.fillText(runs[i],(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(1+i*1.12)*row-m.actualBoundingBoxDescent))
    reflection.drawImage(paint,0,0)
    reflection.globalCompositeOperation='source-in'
    reflection.fillStyle=p.ink
    reflection.fillRect(0,0,paint.width,paint.height)
    draw(turn)
  }
  function draw(position){
    turn=clamp(position)
    if(!w)return
    const offset=turn*.247
    ctx.setTransform(1,0,0,1,w/2,y)
    ctx.clearRect(-w/2,-y,w,h)
    // The azimuth of a reflected ray changes twice as fast as the surface normal.
    const n=paint.width
    for(let i=0;i<n;i++){
      const u=(i/n-.5)*1.56, a=Math.asin(u)+offset
      const x=Math.sin(a),z=Math.cos(a),dx=Math.sin(2*a),dz=Math.cos(2*a)
      const step=1.56/(n*Math.sqrt(1-u*u))
      ctx.setTransform(r*step*(z+2.35*dz),-ry*step*(x+2.35*dx),
        -r*dx,-ry*dz,w/2+r*(x+1.155*dx),y+ry*(z+1.155*dz))
      ctx.drawImage(paint,i,0,1,paint.height,0,0,1.42,1.035)
    }
    ctx.setTransform(1,0,0,1,w/2,y)
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(-r,-y)
    ctx.lineTo(-r,0)
    ctx.ellipse(0,0,r,ry,0,Math.PI,0,true)
    ctx.lineTo(r,-y)
    ctx.closePath()
    ctx.clip()
    const polish=ctx.createLinearGradient(-r,0,r,0)
    const roll=turn*.035
    for(const [x,color] of [[0,'#424649'],[.018,'#e1e4e6'],[.047,'#a4a8ae'],[.165+roll,'#fafbfa'],[.253+roll,'#fff'],[.45+roll,'#c7cacf'],[.68+roll,'#e4e6e8'],[.793+roll,'#fafafa'],[.86+roll,'#a9aeb3'],[.943,'#686d73'],[.973,'#f3f5f8'],[1,'#656a70']]){
      polish.addColorStop(x,color)
    }
    ctx.fillStyle=polish
    ctx.fillRect(-r,-y,2*r,y+ry)
    for(let i=0;i<n;i++){
      const u=(i/n-.5)*1.56, a=Math.asin(u)+offset
      const x=r*Math.sin(a), foot=ry*Math.cos(a)-.27*ry
      const strip=r*Math.cos(a)*1.56/(n*Math.sqrt(1-u*u))
      ctx.drawImage(mirror,i,0,1,mirror.height,x,foot-letterHeight,strip+1.1,letterHeight)
    }
    ctx.strokeStyle='rgba(20,25,30,.55)'
    ctx.lineWidth=Math.max(1,r*.022)
    ctx.stroke()
    ctx.restore()
    ctx.resetTransform()
  }
  function seek(t){draw(-.43*Math.cos(t*2*Math.PI)+.89*Math.sin(t*2*Math.PI))}
  function play(){api.tween(p.duration,seek)}
  let start,angle,moved=false
  api.on(handle,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    start=e.clientX
    angle=turn
    moved=false
    handle.setPointerCapture(e.pointerId)
  })
  api.on(handle,'pointermove',e=>{
    if(!handle.hasPointerCapture(e.pointerId))return
    const d=e.clientX-start
    if(Math.abs(d)>3)moved=true
    if(moved)draw(angle+d*3/Math.max(1,root.clientWidth))
  })
  api.on(handle,'click',e=>{
    if(e.detail&&moved)return
    if(api.reduced)draw(turn>0?-.8 : .8)
    else play()
  })
  api.on(handle,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();api.stop()
      draw(turn+(e.key==='ArrowRight' ? .2 : -.2))
    }
  })
  api.resize(resize)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)resize(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
