export const meta={
  id:'einstein-letter',title:'Einstein letter',kind:'text',
  tags:['gravitational lensing','eclipse','distortion','science'],
  use:'Bend a science or culture title into the arcs of a gravitational lens.',
  interaction:'Drag the disc or use the arrow keys to pass it over a letter. Tap or press Enter for a complete orbit.',
  ratio:1.75,
  defaults:{text:'GRAVITY',paper:'#c9c4fa',ink:'#211944',accent:'#fa492e',font:'Anton, Impact, sans-serif',duration:5100}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'GRAVITY'
  const font='400 190px '+p.font
  api.css('button{display:block;width:100%;height:100%;border:0;padding:0;background:none;touch-action:pan-y;cursor:grab}button:active{cursor:grabbing}button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':copy+' — move the lens'},root)
  const screen=api.el('canvas',{'aria-hidden':'true'},button),view=screen.getContext('2d')
  const plate=api.el('canvas'),source=plate.getContext('2d',{willReadFrequently:true})
  const clamp=x=>Math.min(1,Math.max(0,x))
  let w,h,r,d,original,warp,mapX,mapY,blockW,blockH
  let bearing=0,position=null
  function resize(width,height){
    if(!width||!height)return
    const ratio=Math.min(2,1360/width,950/height)
    w=screen.width=plate.width=Math.max(2,Math.round(width*ratio))
    h=screen.height=plate.height=Math.max(2,Math.round(height*ratio))
    source.font=font
    const rows=[]
    for(const paragraph of copy.split(/\n/)){
      let line=''
      for(const token of paragraph.trim().split(/\s+/)){
        const candidate=line?line+' '+token:token
        if(line&&source.measureText(candidate).width>Math.max(510,400*w/h)){rows.push(line);line=token}
        else line=candidate
      }
      if(line)rows.push(line)
    }
    const boxes=rows.map(s=>source.measureText(s))
    const dx=Math.max(1,...boxes.map(b=>b.actualBoundingBoxLeft+b.actualBoundingBoxRight))
    const lineH=Math.max(1,...boxes.map(b=>b.actualBoundingBoxAscent+b.actualBoundingBoxDescent))
    const dy=(rows.length*1.085-.085)*lineH
    const scale=Math.min(.866*w/dx,.57*h/dy)
    blockW=dx*scale;blockH=dy*scale
    source.save()
    source.translate(w/2,(h-blockH)/2)
    source.scale(scale,scale)
    source.fillStyle=p.ink
    boxes.forEach((b,i)=>source.fillText(rows[i],.5*(b.actualBoundingBoxLeft-b.actualBoundingBoxRight),lineH*(1+i*1.085)-b.actualBoundingBoxDescent))
    source.restore()
    original=source.getImageData(0,0,w,h).data
    r=Math.max(1,Math.min(.302*blockH,.118*w,107))
    d=Math.ceil(r*3.35)
    const n=d*2+1
    warp=view.createImageData(n,n)
    mapX=new Float32Array(n*n)
    mapY=new Float32Array(n*n)
    source.fillStyle=p.ink
    source.fillRect(0,0,1,1)
    const tone=source.getImageData(0,0,1,1).data
    source.clearRect(0,0,1,1)
    for(let y=-d,i=0;y<=d;y++)for(let x=-d;x<=d;x++,i++){
      const radius2=x*x+y*y
      // Thin point lens, beta = theta - thetaE² / theta. The negative
      // solution inside the ring is the inverted secondary image.
      const taper=clamp((d-Math.sqrt(radius2))/(r*1.31))
      const pull=1-r*r*taper*taper*(3-2*taper)/Math.max(radius2,.27*r*r)
      mapX[i]=x*pull
      mapY[i]=y*pull
      warp.data[i*4]=tone[0]
      warp.data[i*4+1]=tone[1]
      warp.data[i*4+2]=tone[2]
    }
    if(position)draw(...position)
    else seek(bearing)
  }
  function draw(u,v){
    if(!w)return
    const cx=Math.round(u*w),cy=Math.round(v*h)
    const dst=warp.data
    // Re-sample only the compact lensed region, retaining antialiased edges.
    for(let i=0,k=3;i<mapX.length;i++,k+=4){
      const x=cx+mapX[i],y=cy+mapY[i]
      const a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b
      if(a<0||b<0||a>=w-1||b>=h-1){dst[k]=0;continue}
      const top=(a+b*w)*4+3,bottom=top+w*4
      dst[k]=(1-fy)*((1-fx)*original[top]+fx*original[top+4])+fy*((1-fx)*original[bottom]+fx*original[bottom+4])
    }
    view.clearRect(0,0,w,h)
    view.drawImage(plate,0,0)
    view.putImageData(warp,cx-d,cy-d)
    view.beginPath()
    view.arc(cx,cy,r*.61,0,Math.PI*2)
    view.fillStyle=p.accent
    view.fill()
  }
  function seek(t){
    bearing=t;position=null
    const a=2*Math.PI*t+.66
    draw(.5+.359*Math.cos(a)*blockW/w,.5+.453*Math.sin(a)*blockH/h)
  }
  function play(){api.tween(p.duration,seek)}
  let start,moved=false
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();moved=false
    start=[e.clientX,e.clientY];button.setPointerCapture(e.pointerId)
  })
  api.on(button,'pointermove',e=>{
    if(!button.hasPointerCapture(e.pointerId))return
    if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>3)moved=true
    if(!moved)return
    const box=button.getBoundingClientRect()
    position=[clamp((e.clientX-box.left)/box.width),clamp((e.clientY-box.top)/box.height)]
    draw(...position)
  })
  api.on(button,'click',e=>{
    if(e.detail&&moved)return
    if(api.reduced)seek((bearing+.25)%1)
    else play()
  })
  api.on(button,'keydown',e=>{
    const delta={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.045],ArrowDown:[0,.045]}[e.key]
    if(!delta)return
    api.stop();e.preventDefault()
    const a=2*Math.PI*bearing+.66
    const [x,y]=position||[.5+.359*Math.cos(a)*blockW/w,.5+.453*Math.sin(a)*blockH/h]
    position=[clamp(x+delta[0]),clamp(y+delta[1])]
    draw(...position)
  })
  api.resize(resize)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)resize(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
