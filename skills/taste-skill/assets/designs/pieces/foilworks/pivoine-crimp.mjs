export const meta={
  id:'pivoine-crimp',title:'Pivoine crimp',kind:'component',ratio:1.55,
  tags:['wrapper','foil','surface','packaging'],
  use:'Wrap a botanical photograph around a soft sachet with pinched, heat-sealed ends.',
  interaction:'Press and slide to dent the packet. Hold Space to squeeze at the keyboard position and use the arrow keys to move it.',
  defaults:{paper:'#edb6c3',ink:'#ffeed3',accent:'#ba1439',font:'Fraunces, Georgia, serif',images:['@garden/3'],text:'Pivoine',line:'BAIN DE LAIT',duration:2450}
}

export function mount(root,p,api){
  api.css(`
    canvas{display:block;width:100%;height:100%;cursor:grab;user-select:none;touch-action:pan-y;
      background:radial-gradient(ellipse at 76% 10%,#ffffff26,transparent 71%)}
    canvas:active{cursor:grabbing}
    canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
  `)
  const el=api.el('canvas',{role:'button',tabindex:0,'aria-label':p.text+' '+p.line+' — hold to squeeze the wrapper'},root)
  const print=api.el('canvas',{width:1456,height:728}),pic=api.el('img')
  const ctx=el.getContext('2d'),art=print.getContext('2d')
  let width=1,height=1,scale=1,loaded=false,x=0,y=0,pressure=0,pointer=null
  const clamp=(a,b,c)=>Math.min(c,Math.max(b,a))
  function gradient(g,stops){
    for(const [t,col] of stops)g.addColorStop(t,col)
    return g
  }
  function linear(c,x1,y1,x2,y2,stops){return gradient(c.createLinearGradient(x1,y1,x2,y2),stops)}
  function flood(c,fill,x,y,w,h){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function label(){
    art.setTransform(2,0,0,2,728,364)
    flood(art,p.accent,-364,-182,728,364)
    if(loaded){
      const f=Math.max(728/pic.naturalWidth,364/pic.naturalHeight)
      art.globalAlpha=.81
      art.drawImage(pic,-pic.naturalWidth*f*.5,-pic.naturalHeight*f*.5,pic.naturalWidth*f,pic.naturalHeight*f)
      art.globalAlpha=1
    }
    art.fillStyle=p.ink;art.textAlign='center';art.textBaseline='middle'
    art.font='600 '+Math.min(145,1780/Math.max(1,p.text.length))+'px '+p.font
    art.fillText(p.text,0,-12,492)
    art.font='600 19px system-ui, sans-serif'
    art.fillText(Array.from(p.line).join(' '),0,80,330)
    // Compress the ridges toward the crimp and let the creases taper into the pillow.
    for(const direction of [-1,1]){
      art.save();art.scale(direction,1)
      for(let j=0;j<20;j++){
        const py=-188+(j+.1)*19,len=53+28*Math.sin(j*21)+15*Math.sin(j*9)
        const end=py*.78+21*Math.cos(j*11)
        art.beginPath();art.moveTo(323,py-6);art.lineTo(311-len,end);art.lineTo(324,py+13);art.closePath()
        art.fillStyle=linear(art,319,py-6,319,py+13,[[0,'#fff0'],[.47,'#ffffff3d'],[.48,'#150c2133'],[1,'#0000']])
        art.fill()
      }
      flood(art,linear(art,303,0,364,0,[[0,'#24112400'],[.18,'#240c146b'],[.26,'#fff8e585'],[.29,'#25151a6b'],[1,'#fff0f143']]),303,-182,61,364)
      for(let i=0;i<10;i++){
        flood(art,'#180b1e6b',322+i*4,-182,1.65,364)
        flood(art,'#fff9f265',324+i*4,-182,1.3,364)
      }
      art.restore()
    }
    flood(art,linear(art,0,-182,0,182,[[0,'#1304126e'],[.019,'#fff8ebbb'],[.057,'#360d2661'],[.12,'#ffefe837'],[.25,'#ffffff07'],[.42,'#21051813'],[.76,'#3a162433'],[.88,'#2607187c'],[.93,'#fff7ec57'],[.982,'#1c081469'],[1,'#ffddd9a1']]),-364,-182,728,364)
    draw(x,y,pressure)
  }
  function draw(u,v,force){
    x=clamp(u,-293,293);y=clamp(v,-124,124);pressure=force
    el.setAttribute('aria-pressed',String(pressure>.15))
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height)
    ctx.translate(width/2,height/2);ctx.scale(scale,scale);ctx.rotate(-.16+force*x/16000)
    const field=(i)=>Math.exp(-((i-x)**2)/18300)*force
    const column=i=>{
      const edge=clamp((Math.abs(i)-218)/101,0,1),puff=1-edge*edge*(3-2*edge),dent=field(i)
      const lift=2.3*Math.sin(i*.039)+1.4*Math.cos(i*.081)
      const center=lift-y*dent*.22
      const h=156+23*puff-38*dent*puff
      return [i+(x-i)*.37*dent*puff,center-h,2*h]
    }
    const cut=new Path2D()
    for(let i=-364;i<=364;i+=4){const [a,b]=column(i);if(i===-364)cut.moveTo(a,b);else cut.lineTo(a,b)}
    for(let i=0;i<=52;i++)cut.lineTo(364-(i%2)*7,-155+i*6)
    for(let i=364;i>=-364;i-=4){const [a,b,c]=column(i);cut.lineTo(a,b+c)}
    for(let i=0;i<=52;i++)cut.lineTo(-364+(i%2)*7,155-i*6)
    cut.closePath()
    ctx.save()
    ctx.shadowColor='#5417326e';ctx.shadowBlur=23*scale;ctx.shadowOffsetX=10*scale;ctx.shadowOffsetY=24*scale
    ctx.fillStyle=p.accent;ctx.fill(cut)
    ctx.restore()
    ctx.save();ctx.clip(cut)
    const overlap=.72/Math.max(.1,scale)
    for(let i=-364;i<364;i+=4){
      const [a,b,c]=column(i),[right]=column(i+4)
      ctx.drawImage(print,2*(i+364),0,8,728,a,b,right-a+overlap,c)
    }
    const shine=-90+x*.44*force
    flood(ctx,linear(ctx,shine-125,-149,shine+130,-93,[[0,'#ffffff00'],[.22,'#fff2e90d'],[.26,'#fff9fa20'],[.61,'#ffe6d925'],[.66,'#fff9fa12'],[1,'#fff0']]),-364,-190,728,380)
    if(force>0){
      ctx.globalAlpha=Math.min(1,Math.max(0,force));ctx.translate(x,y*.63);ctx.scale(1,.72)
      flood(ctx,gradient(ctx.createRadialGradient(-7,-12,0,0,0,124),[[0,'#2d061d83'],[.33,'#3305187b'],[.56,'#5d092e21'],[.7,'#fff1e545'],[.79,'#fff7e919'],[1,'#fff0']]),-136,-136,272,272)
    }
    ctx.restore()
  }
  api.resize((w,h)=>{
    const density=Math.min(2,1650/Math.max(1,w,h))
    width=el.width=Math.max(1,Math.round(w*density));height=el.height=Math.max(1,Math.round(h*density))
    scale=Math.min(width/868,height/576)
    draw(x,y,pressure)
  })
  label()
  api.on(pic,'load',()=>{loaded=pic.naturalWidth>0;if(loaded)label()})
  if(p.images?.[0])pic.src=p.images[0]
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)label()})
  function position(e){
    const r=el.getBoundingClientRect()
    const a=((e.clientX-r.left)/r.width-.5)*width/scale,b=((e.clientY-r.top)/r.height-.5)*height/scale
    return [a*.987-b*.159,a*.159+b*.987]
  }
  function press(){
    const a=pressure
    api.tween(210,t=>draw(x,y,a+(1-a)*(1-(1-t)**3)))
  }
  function release(){
    pointer=null
    const a=pressure
    api.tween(535,t=>draw(x,y,a*(1-t)**3))
  }
  api.on(el,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    pointer=e.pointerId;el.setPointerCapture(pointer)
    draw(...position(e),.3);press()
  })
  api.on(el,'pointermove',e=>{if(pointer===e.pointerId)draw(...position(e),pressure)})
  api.on(el,'lostpointercapture',release)
  api.on(el,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' ','Enter'].includes(e.key))return
    e.preventDefault()
    if(e.key===' '||e.key==='Enter'){if(!e.repeat)press();return}
    const dx=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*37
    const dy=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*24
    draw(x+dx,y+dy,Math.max(.65,pressure))
  })
  api.on(el,'keyup',e=>{if(e.key===' '||e.key==='Enter'||e.key.startsWith('Arrow'))release()})
  api.on(el,'blur',release)
  function seek(t){draw(237*Math.sin(t*Math.PI*1.6-2.1),54*Math.sin(t*7),Math.sin(t*Math.PI)**.65)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
