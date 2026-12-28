export const meta={
  id:'voir-assemblage',title:'Voir assemblage',kind:'component',ratio:1.75,
  tags:['scroll','wordmark','editorial','typography','fashion','portrait','image mask'],
  use:'Cut individual silhouettes from a lookbook, then lock the letters together over the campaign image.',
  interaction:'Pull right to cut the photographs or left to return. Tap a letter to stop on its cut. Use arrows to scrub and Enter to replay.',
  defaults:{paper:'#f3f1e8',ink:'#171714',accent:'#e11b17',font:'Anton, Impact, sans-serif',text:'VOIR',
    images:['@fashion/5','@fashion/1','@fashion/2','@fashion/4','@fashion/7'],duration:4400}
}

export function mount(root,p,api){
  api.css(`
    .plate{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none}
    .plate:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const word=(String(p.text||'VOIR').replace(/\s+/gu,'')||'VOIR').toUpperCase()
  const letters=Array.from(word).slice(0,30)
  const plate=api.el('canvas',{class:'plate',role:'slider',tabindex:0,'aria-label':'Assemble '+word,'aria-valuemin':0,'aria-valuemax':100},root)
  const ctx=plate.getContext('2d')
  const mat=api.el('canvas'),m=mat.getContext('2d')
  const n=letters.length
  const mix=(a,b,t)=>a+(b-a)*t
  const limit=x=>Math.min(1,Math.max(0,x))
  const ramp=(a,b,t)=>{const u=limit((t-a)/(b-a));return u*u*(3-2*u)}
  let W=1,H=1,time=0,columns=1,rows=1,width=1,hold
  const shots=p.images.map(src=>{
    const shot=api.el('img',{src,alt:''})
    api.on(shot,'load',()=>seek(time))
    return shot
  })
  function photo(img,x,y,w,h,pan,scale){
    if(!img?.naturalWidth)return
    const ratio=scale*Math.max(w/img.naturalWidth,h/img.naturalHeight)
    const dw=ratio*img.naturalWidth,dh=ratio*img.naturalHeight
    m.drawImage(img,x+(w-dw)*pan,y+(h-dh)*.43,dw,dh)
  }
  function glyph(ctx,g,x,y,w,h){
    ctx.save()
    ctx.font='240px '+p.font
    const metrics=ctx.measureText(g)
    const left=metrics.actualBoundingBoxLeft||0
    const top=metrics.actualBoundingBoxAscent||170
    const gw=Math.max(1,left+(metrics.actualBoundingBoxRight||metrics.width))
    const gh=Math.max(1,top+(metrics.actualBoundingBoxDescent||0))
    ctx.translate(x,y)
    ctx.scale(w/gw,h/gh)
    ctx.fillText(g,left,top)
    ctx.restore()
  }
  function seek(t){
    time=t
    plate.setAttribute('aria-valuenow',Math.round(100*t))
    const settle=ramp(.43,.88,t),unite=ramp(.63,.98,t)
    const cw=W*.946/columns,ch=H*(.84+.073*settle)/rows
    const offset=(H-ch*rows)*.5
    ctx.clearRect(0,0,W,H)
    for(let i=0;i<n;i++){
      const r=Math.floor(i/columns),c=i%columns
      const delay=i/Math.max(1,n-1),dir=i%2?-1:1
      const cut=ramp(delay*.225,.39+delay*.225,t)
      const reach=ramp(.22+.19*delay,.72+.08*delay,t)
      const lift=Math.sin(cut*Math.PI)
      const w=cw*(.932+.062*reach),h=ch*(.821+.165*reach)
      const rest=.5*(columns-Math.min(columns,n-r*columns))
      const x=.027*W+cw*(rest+c+.5)-w*.5
      const y=offset+ch*(r+.5)-h*.5+dir*ch*(.081*(1-reach)-.12*lift)
      ctx.save()
      ctx.translate(x+w/2,y+h/2)
      ctx.rotate(dir*(.035*(1-reach)+.089*lift))
      ctx.translate(-w/2,-h/2)
      // The uncut part of the proof stays rectangular until the knife reaches it.
      m.globalCompositeOperation='source-over'
      m.clearRect(0,0,mat.width,mat.height)
      m.fillStyle=p.ink
      glyph(m,letters[i],0,0,w,h)
      const tip=mix(-.29,1.3,cut)*h
      m.save()
      m.beginPath();m.rect(0,0,w,h);m.clip()
      m.beginPath();m.moveTo(0,tip);m.lineTo(w,tip+.22*h*dir);m.lineTo(w,h);m.lineTo(0,h);m.fill()
      m.restore()
      m.globalCompositeOperation='source-atop'
      photo(shots[(i+1)%shots.length],0,0,w,h,.5+dir*.22*(1-cut),1+.15*reach+.12*lift)
      const exchange=ramp(.53+delay*.14,.83+delay*.14,t)
      if(exchange>0){
        m.save()
        m.beginPath();m.rect(0,dir>0?0:h*(1-exchange),w,h*exchange);m.clip()
        photo(shots[0],-x,-y,W,H,.5,1.16-.16*unite)
        m.restore()
      }
      if(lift>.001){
        m.fillStyle=p.accent
        m.beginPath();m.moveTo(0,tip);m.lineTo(w,tip+.22*h*dir);m.lineTo(w,tip+.22*h*dir+.035*h*lift);m.lineTo(0,tip+.035*h*lift);m.fill()
      }
      ctx.fillStyle=p.accent
      glyph(ctx,letters[i],-.035*w*lift,dir*h*.035*lift,w,h)
      ctx.drawImage(mat,0,0)
      ctx.restore()
    }
  }
  api.resize((w,h)=>{
    width=Math.max(1,w)
    const scale=Math.min(2,1840/Math.max(1,w,h))
    W=plate.width=Math.max(1,Math.round(w*scale))
    H=plate.height=Math.max(1,Math.round(h*scale))
    columns=Math.min(n,Math.max(1,Math.round(Math.sqrt(2.07*n*W/H))))
    if(n<=5&&W/H>1.17)columns=n
    rows=Math.ceil(n/columns)
    mat.width=Math.ceil(W/columns)+2
    mat.height=Math.ceil(H/rows)+2
    seek(time)
  })
  const fonts=root.ownerDocument.fonts
  fonts?.load('240px '+p.font,word).then(()=>{if(!api.signal.aborted)seek(time)}).catch(()=>{})
  function play(){api.tween(p.duration,seek)}
  api.on(plate,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();plate.setPointerCapture(e.pointerId)
    hold={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(plate,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const delta=e.clientX-hold.x
    if(Math.abs(delta)>3)hold.moved=true
    if(hold.moved)seek(limit(hold.t+delta/(width*.72)))
  })
  api.on(plate,'pointerup',e=>{
    if(hold?.id!==e.pointerId)return
    if(!hold.moved){
      const rect=plate.getBoundingClientRect()
      const i=Math.floor((e.clientX-rect.left)/rect.width*columns)+columns*Math.floor((e.clientY-rect.top)/rect.height*rows)
      const from=time,to=time>.98?0:time>.38?1:.39+.225*limit(i/Math.max(1,n-1))
      api.tween(500,u=>seek(mix(from,to,ramp(0,1,u))))
    }
    hold=null
  })
  api.on(plate,'lostpointercapture',()=>hold=null)
  api.on(plate,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const step={ArrowLeft:-.04,ArrowRight:.04,ArrowUp:.04,ArrowDown:-.04,Home:-1,End:1}[e.key]
    if(step==null)return
    e.preventDefault();api.stop();seek(limit(time+step))
  })
  return {seek,play}
}
