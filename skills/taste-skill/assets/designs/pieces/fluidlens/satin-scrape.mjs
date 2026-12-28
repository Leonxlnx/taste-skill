export const meta={
  id:'satin-scrape',title:'Satin scrape',kind:'component',ratio:1.55,
  tags:['etched glass','reveal','portrait','brush'],
  use:'Cut clean streaks through the scattered light of a satin glass portrait.',
  interaction:'Rub the pane to polish it. Arrow keys clear neighboring areas. Enter frosts the whole pane and Escape restores the original swipe.',
  defaults:{images:['@fashion/9'],paper:'#ded7d5',ink:'#431823',accent:'#fff9f0',brush:.146,scatter:.139,cropY:.305,duration:2800}
}
export function mount(root,p,api){
  api.css(`
    canvas,img{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    canvas{cursor:crosshair;touch-action:pinch-zoom}
    canvas:focus-visible{outline-offset:-6px}
  `)
  const portrait=api.el('img',{alt:'',draggable:false},root)
  const pane=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Satin glass. Rub or use arrow keys to polish. Enter frosts the pane. Escape restores the opening swipe.'},root)
  const ctx=pane.getContext('2d',{willReadFrequently:true})
  const clip=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
  const roughness=clip(+p.scatter,.025,.32),brush=clip(+p.brush,.055,.34)
  let w,h,r,raw,etched,frost,coverage,film,progress=0,strokes=[],bare=false
  function grind(){
    if(!ctx||!portrait.naturalWidth||!w||!h)return
    pane.width=w;pane.height=h
    const ratio=1.075*Math.max(w/portrait.naturalWidth,h/portrait.naturalHeight)
    const a=ratio*portrait.naturalWidth,b=ratio*portrait.naturalHeight
    ctx.drawImage(portrait,(w-a)*.5,(h-b)*clip(+p.cropY),a,b)
    try {raw=ctx.getImageData(0,0,w,h).data} catch {raw=null;return}
    ctx.fillStyle=p.accent;ctx.fillRect(0,0,1,1)
    const tint=ctx.getImageData(0,0,1,1).data
    film=ctx.createImageData(w,h);etched=raw.slice()
    frost=new Uint8ClampedArray(w*h);coverage=new Uint8ClampedArray(w*h)
    let seed=437
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
    const grain=new Float32Array(w+h+5)
    for(let i=0;i<grain.length;i++)grain[i]=rand()
    const spread=roughness*Math.min(w,h)
    // Anisotropic grinding stretches the photograph along the abrasion direction.
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
      const channel=grain[Math.floor(x*.37+y)]
      const bias=channel*1.25+.51*Math.sin(y*.083+x*.033)+.25*Math.sin(x*.071-y*.18)
      const shear=(rand()+rand()*.63+bias)*spread
      const u=clip(Math.round(x+shear),0,w-1)
      const v=clip(Math.round(y-shear*.37+rand()*spread*.61),0,h-1)
      const l=(v*w+u)*4
      const i=4*k,j=4*(clip(y+Math.round(spread*rand()),0,h-1)*w+clip(x+Math.round(spread*rand()*2),0,w-1))
      const scratch=rand()*22+channel*18
      for(let d=0;d<3;d++)etched[i+d]=raw[l+d]*.445+raw[j+d]*.22+raw[i+d]*.1+tint[d]*.235+scratch
      frost[k]=Math.round(127+rand()*86+channel*132)
    }
    compose()
  }
  function swipe(a,b,width){
    if(!raw)return
    const dst=film.data
    const x0=w*a.x,y0=h*a.y,x1=w*b.x,y1=h*b.y
    const dx=x1-x0,dy=y1-y0,len=Math.sqrt(dx*dx+dy*dy)
    const R=r*width,n=len||1
    const left=Math.max(0,Math.floor(Math.min(x0,x1)-R*1.38)),right=Math.min(w,Math.ceil(Math.max(x0,x1)+R*1.38))
    const top=Math.max(0,Math.floor(Math.min(y0,y1)-R*1.38)),bottom=Math.min(h,Math.ceil(Math.max(y0,y1)+R*1.38))
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
      const px=x-x0,py=y-y0,t=clip((px*dx+py*dy)/(n*n))
      const sx=(px-t*dx)/R,sy=(py-t*dy)/R
      const d2=sx*sx+sy*sy
      if(d2>=1.8)continue
      const k=y*w+x,j=k*4,q=(px*dy-py*dx)/n
      const teeth=.084*Math.sin(q*.67)+.082*Math.cos(q*2.7)+.088*Math.sin(q*.21)
      const hardness=clip((1-d2+teeth+(frost[k]-128)*.0023)*6)
      if(hardness*255<=coverage[k])continue
      coverage[k]=hardness*255
      for(let i=0;i<3;i++)dst[j+i]=etched[j+i]+(raw[j+i]-etched[j+i])*hardness
    }
  }
  function compose(){
    if(!raw)return
    film.data.set(etched);coverage.fill(0)
    if(!bare){
      const f=clip(progress*1.85)
      swipe({x:.18,y:.54},{x:.71,y:.251},1.09)
      if(f>0)swipe({x:.77,y:.32},{x:.77-.56*f,y:.32+.42*f},.81)
      const g=clip((progress-.52)*2.1)
      if(g>0)swipe({x:.28,y:.78},{x:.28+.56*g,y:.78-.21*g},1.23)
    }
    for(const s of strokes)swipe(s.a,s.b,1)
    ctx.putImageData(film,0,0)
  }
  function seek(t){progress=t;strokes=[];bare=false;compose()}
  function play(){api.tween(p.duration,t=>seek(t*t*(3-2*t)))}
  let finger=null,cursor={x:.49,y:.42}
  function rub(a,b){
    strokes.push({a,b})
    if(strokes.length>720)strokes.shift()
    if(!raw)return
    swipe(a,b,1)
    ctx.putImageData(film,0,0)
  }
  function at(e){
    const rect=pane.getBoundingClientRect()
    return {x:clip((e.clientX-rect.left)/rect.width),y:clip((e.clientY-rect.top)/rect.height)}
  }
  api.on(pane,'pointerdown',e=>{
    if(e.button||finger!==null)return
    api.stop();finger=e.pointerId;pane.setPointerCapture(finger)
    cursor=at(e);rub(cursor,cursor)
  })
  api.on(pane,'pointermove',e=>{
    if(finger!==e.pointerId)return
    const to=at(e)
    if(Math.hypot((to.x-cursor.x)*w,(to.y-cursor.y)*h)<r*.082)return
    rub(cursor,to);cursor=to
  })
  api.on(pane,'lostpointercapture',e=>{if(finger===e.pointerId)finger=null})
  api.on(pane,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Escape','Enter'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='Escape'||e.key==='Enter'){
      strokes=[];bare=e.key==='Enter';progress=0;cursor={x:.49,y:.42};compose();return
    }
    const next={
      x:clip(cursor.x+(e.key==='ArrowRight'?.09:e.key==='ArrowLeft'?-.09:0)),
      y:clip(cursor.y+(e.key==='ArrowDown'?.09:e.key==='ArrowUp'?-.09:0))
    }
    rub(cursor,next);cursor=next
  })
  api.on(portrait,'load',grind)
  api.resize((a,b)=>{
    const d=Math.min(1.7,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(585000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));r=brush*Math.min(w,h)
    grind()
  })
  if(p.images?.[0])portrait.src=p.images[0]
  return {seek,play}
}
