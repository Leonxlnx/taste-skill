export const meta={
  id:'rush-casting',title:'Rush casting',kind:'component',ratio:1.75,
  tags:['cursor','pointer','trail','hover','photo type','sports','extrusion','lettering'],
  use:'Cast a race photograph into the face of a moving word. Every change of direction leaves a striped edge in the type.',
  interaction:'Pull with the pointer, a finger or the arrow keys. Tap or use Enter to change the photograph. Home restores the casting.',
  defaults:{paper:'#eef356',ink:'#101910',accent:'#fafaf0',font:'Anton, Impact, sans-serif',text:'RUSH',
    images:['@motion/0','@motion/8','@motion/9'],duration:3640}
}

export function mount(root,p,api){
  api.css(`
    .slug{position:absolute;inset:0;width:100%;height:100%;cursor:move;touch-action:pan-y}
    .slug:focus-visible{outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'slug',role:'group',tabindex:'0','aria-label':p.text+'. '+meta.interaction},root)
  const c=canvas.getContext('2d')
  const {min,max,sin,cos,hypot,round,exp,PI}=Math,tau=2*PI
  const word=String(p.text||' ').trim()
  const slabs=Array.from({length:3},()=>api.el('canvas'))
  let W,H,U,w,h,t=0,live=false,img,index=0,start,frame,aim,trail=[],dpi
  const strokes=30
  function typeset(){
    const m=slabs[0].getContext('2d')
    const font='400 220px '+p.font
    m.font=font
    const box=m.measureText(word)
    const asc=box.actualBoundingBoxAscent||170,desc=box.actualBoundingBoxDescent||3
    const width=max(1,(box.actualBoundingBoxLeft+box.actualBoundingBoxRight)||box.width)
    const em=min(W*.722/width,H*.488/(asc+desc))
    w=max(1,width*em+U*.022);h=max(1,(asc+desc)*em+U*.022)
    slabs.forEach((slab,i)=>{
      slab.width=max(1,round(w*dpi));slab.height=max(1,round(h*dpi))
      const brush=slab.getContext('2d')
      brush.scale(slab.width/w,slab.height/h)
      brush.save();brush.translate(U*.011,U*.011);brush.scale(em||1,em||1)
      brush.font=font;brush.lineJoin='round'
      brush.strokeStyle=i===1?p.accent:p.ink;brush.fillStyle=brush.strokeStyle
      const x=box.actualBoundingBoxLeft||0
      brush.lineWidth=min(5,max(1.7,U*.008/(em||1)))
      brush.strokeText(word,x,asc);brush.fillText(word,x,asc)
      brush.restore()
      if(i===2&&img?.naturalWidth){
        const scale=max(w/img.naturalWidth,h/img.naturalHeight)
        const a=img.naturalWidth*scale,b=img.naturalHeight*scale
        brush.globalCompositeOperation='source-atop'
        brush.drawImage(img,(w-a)*.5,(h-b)*.5,a,b)
      }
    })
    draw()
  }
  function load(){
    if(!p.images.length)return
    img=api.el('img',{alt:''})
    api.on(img,'load',typeset)
    img.src=p.images[index]
  }
  function draw(){
    c.clearRect(0,0,W,H)
    for(let i=strokes;i>=0;i--){
      const k=i/strokes,a=trail[i],s=1-k*.19
      const dx=a.x*W,dy=a.y*H
      c.save();c.translate(W*.5+dx,H*.5+dy)
      c.rotate(a.y*.64-.076*(1-k))
      c.transform(s,0,-.116*s,s,0,0)
      const layer=i===0?2:i%5===3?1:0
      c.drawImage(slabs[layer],-w/2,-h/2,w,h)
      c.restore()
    }
  }
  function stop(){frame?.();frame=null}
  function seek(q){
    stop();t=q;live=false
    const u=q*tau-.47
    trail=Array.from({length:strokes+1},(_,i)=>{
      const s=i/strokes
      return {x:.092*cos(u+s*2.7),y:.151*sin(u-s*3.4-.54)}
    })
    aim={...trail[0]};draw()
  }
  function move(x,y){
    api.stop();live=true;aim={x:max(-.121,min(.121,x)),y:max(-.191,min(.191,y))}
    if(api.reduced){
      trail=trail.map((_,i)=>({x:aim.x*(1-2*i/strokes),y:aim.y*(1-2*i/strokes)}))
      draw();return
    }
    if(frame)return
    frame=api.frame((_,dt)=>{
      const k=1-exp(-min(dt,42)/48)
      let energy=0
      // The base layer pushes against the top face, leaving a permanent offset at rest.
      for(let i=0;i<=strokes;i++){
        const a=trail[i],s=i/strokes
        const lag=i?trail[i-1]:aim
        const tx=aim.x*(1-1.92*s)-.027*sin(PI*s)
        const ty=aim.y*(1-1.92*s)+.06*sin(PI*s)
        const r=i===0?1:.21+.22*s
        const dx=lag.x*(1-r)+tx*r-a.x,dy=lag.y*(1-r)+ty*r-a.y
        a.x+=dx*k;a.y+=dy*k;energy+=Math.abs(dx)+Math.abs(dy)
      }
      draw()
      if(energy<.001)stop()
    })
  }
  function track(e){
    const r=canvas.getBoundingClientRect()
    move(((e.clientX-r.left)/(r.width||1)-.5)*.32,((e.clientY-r.top)/(r.height||1)-.5)*.535)
  }
  function next(){
    if(p.images.length<2){api.stop();seek((t+.26)%1);return}
    index=(index+1)%p.images.length;load()
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(canvas,'pointermove',track)
  api.on(canvas,'pointerdown',e=>{start=e;track(e)})
  api.on(canvas,'pointerup',e=>{
    if(start&&hypot(start.clientX-e.clientX,start.clientY-e.clientY)<6)next()
    start=null
  })
  api.on(canvas,'pointercancel',()=>{start=null})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d)move(aim.x+d[0]*.036,aim.y+d[1]*.059)
    else if(e.key==='Home'){api.stop();seek(0)}
    else if(e.key===' '||e.key==='Enter')next()
    else return
    e.preventDefault()
  })
  api.resize((a,b)=>{
    W=max(1,a);H=max(1,b);U=min(W,H);dpi=min(1.8,1420/max(W,H))
    canvas.width=max(1,round(W*dpi));canvas.height=max(1,round(H*dpi))
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    if(!trail.length)trail=Array.from({length:strokes+1},()=>({x:0,y:0}))
    typeset()
    if(!live)seek(t)
  })
  load()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)typeset()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
