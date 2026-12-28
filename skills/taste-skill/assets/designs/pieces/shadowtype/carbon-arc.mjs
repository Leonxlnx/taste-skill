export const meta={
  id:'carbon-arc',title:'Carbon arc',kind:'text',
  tags:['cinema','projection','haze','aperture'],
  use:'Cut an opening credit into a projection mask and carry its light through a dark auditorium.',
  interaction:'Aim the projector by dragging or using the arrows. Tap or press Enter to move the lamp in an arc.',
  ratio:1.9,
  defaults:{text:'NOIR',paper:'#101416',ink:'#fffeef',accent:'#dfdaca',font:'Barlow Condensed, Impact, sans-serif',duration:4800}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'NOIR'
  const font='800 180px '+p.font
  api.css('button{display:block;width:100%;height:100%;background:none;border:0;padding:0;cursor:crosshair;touch-action:pan-y}button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}canvas{display:block;width:100%;height:100%}')
  const theatre=api.el('button',{type:'button','aria-label':copy+' — aim the projector'},root)
  const screen=api.el('canvas',{'aria-hidden':'true'},theatre)
  const c=screen.getContext('2d')
  const mask=api.el('canvas'),m=mask.getContext('2d')
  const haze=[api.el('canvas'),api.el('canvas')],planes=haze.map(layer=>layer.getContext('2d'))
  const clamp=x=>Math.min(1,Math.max(0,x))
  let w,h,rw,rh,source=[.5-.39*Math.cos(.54),.5-.46*Math.cos(.43)]
  function resize(width,height){
    if(!width||!height)return
    const scale=Math.min(2,1750/width,1400/height)
    w=screen.width=Math.max(2,Math.round(width*scale))
    h=screen.height=Math.max(2,Math.round(height*scale))
    const sample=Math.min(1,760/w,490/h)
    rw=Math.round(w*sample);rh=Math.round(h*sample)
    haze.forEach(plane=>{plane.width=rw;plane.height=rh})
    m.font=font
    const lines=[]
    for(const paragraph of copy.split(/\n/)){
      let current=''
      for(const token of paragraph.trim().split(/\s+/)){
        const next=current?current+' '+token:token
        if(current&&m.measureText(next).width>Math.max(570,380*w/h)){lines.push(current);current=token}
        else current=next
      }
      if(current)lines.push(current)
    }
    const bounds=lines.map(s=>m.measureText(s))
    const dx=Math.max(1,...bounds.map(b=>b.actualBoundingBoxLeft+b.actualBoundingBoxRight))
    const lineH=Math.max(1,...bounds.map(b=>b.actualBoundingBoxAscent+b.actualBoundingBoxDescent))
    const dy=(lines.length*1.1-.1)*lineH
    const zoom=Math.min(.695*w/dx,.482*h/dy)
    mask.width=Math.ceil(zoom*dx)+6
    mask.height=Math.ceil(zoom*dy)+6
    m.font=font
    m.fillStyle=p.ink
    m.translate(mask.width/2,3)
    m.scale(zoom,zoom)
    bounds.forEach((b,i)=>m.fillText(lines[i],.5*(b.actualBoundingBoxLeft-b.actualBoundingBoxRight),lineH*(1+1.1*i)-b.actualBoundingBoxDescent))
    aim(...source)
  }
  function aim(u,v){
    source=[u,v]
    if(!rw||!rh)return
    const cx=rw*u,cy=rh*v
    const size=.96+.07*Math.hypot(u-.5,v-.5)
    const dw=mask.width*size,dh=mask.height*size
    const x=(.5+(u-.5)*.123)*w-dw/2,y=(.5+(v-.5)*.25)*h-dh/2
    const aperture=planes[0]
    aperture.globalCompositeOperation='source-over'
    aperture.globalAlpha=1
    aperture.clearRect(0,0,rw,rh)
    aperture.drawImage(mask,x*rw/w,y*rh/h,dw*rw/w,dh*rh/h)
    aperture.globalCompositeOperation='source-in'
    aperture.fillStyle=p.accent
    aperture.fillRect(0,0,rw,rh)
    // Each pass doubles the sampled depth. Scaling about the lamp traces
    // every aperture ray through 512 sheets of haze in nine passes.
    let spread=1.0037,transmission=.9983
    for(let i=0;i<9;i++){
      const src=haze[i%2],g=planes[1-i%2]
      g.globalCompositeOperation='lighter'
      g.clearRect(0,0,rw,rh)
      g.globalAlpha=1/(1+transmission)
      g.drawImage(src,0,0)
      g.globalAlpha=transmission/(1+transmission)
      g.drawImage(src,cx*(1-spread),cy*(1-spread),rw*spread,rh*spread)
      spread*=spread
      transmission*=transmission
    }
    c.clearRect(0,0,w,h)
    c.drawImage(haze[1],0,0,w,h)
    c.drawImage(mask,x,y,dw,dh)
  }
  function seek(t){
    const a=2*Math.PI*t
    aim(.5-.39*Math.cos(a+.54),.5-.46*Math.cos(a-.43))
  }
  function play(){api.tween(p.duration,seek)}
  let first,moved=false
  api.on(theatre,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    first=[e.clientX,e.clientY];moved=false
    theatre.setPointerCapture(e.pointerId)
  })
  api.on(theatre,'pointermove',e=>{
    if(!theatre.hasPointerCapture(e.pointerId))return
    if(Math.hypot(e.clientX-first[0],e.clientY-first[1])>3)moved=true
    if(!moved)return
    const rect=theatre.getBoundingClientRect()
    aim(clamp((e.clientX-rect.left)/rect.width),clamp((e.clientY-rect.top)/rect.height))
  })
  api.on(theatre,'click',e=>{
    if(e.detail&&moved)return
    if(api.reduced)aim(1-source[0],1-source[1])
    else play()
  })
  api.on(theatre,'keydown',e=>{
    const d={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key]
    if(!d)return
    api.stop();e.preventDefault()
    aim(clamp(source[0]+d[0]),clamp(source[1]+d[1]))
  })
  api.resize(resize)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)resize(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
