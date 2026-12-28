export const meta={
  id:'rotary-blanket',title:'Rotary blanket',kind:'text',
  tags:['rotogravure','cylinder','machinery','printing'],
  use:'Set a publishing masthead directly on the moving rubber blanket of a rotary press.',
  interaction:'Pull sideways to feed the press. Tap it or press Enter to print a repeat. The arrow keys jog the shaft.',
  ratio:2.06,defaults:{text:'OFFSET',paper:'#f4dde5',ink:'#260c22',accent:'#fe3959',font:'Anton, Impact, sans-serif',duration:2130}
}

export function mount(root,p,api){
  const copy=String(p.text||'OFFSET').trim()||'OFFSET'
  api.css('button{display:block;width:100%;height:100%;background:none;border:0;padding:0;cursor:grab;touch-action:pan-y;outline-offset:-4px!important}button:active{cursor:grabbing}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':'Turn the '+copy+' press'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage),c=canvas.getContext('2d')
  const film=api.el('canvas'), f=film.getContext('2d')
  const barrel=api.el('canvas'), b=barrel.getContext('2d')
  let w,h,r,L,phase=0,start=null,moved=false,measured
  function setup(W,H){
    measured=[W,H];if(!W||!H)return
    const px=Math.min(2,1650/W,1200/H)
    w=canvas.width=Math.round(px*W);h=canvas.height=Math.round(px*H)
    r=Math.max(2,Math.round(Math.min(w*.189,h*.331)))
    L=Math.max(2,Math.round(.793*w))
    barrel.width=L;barrel.height=2*r
    film.width=L;film.height=Math.round(2*Math.PI*r/3)
    const fh=film.height
    f.fillStyle=p.accent;f.fillRect(0,0,L,fh)
    f.font='400 154px '+p.font
    const bounds=f.measureText(copy)
    const wide=Math.max(1,bounds.actualBoundingBoxLeft+bounds.actualBoundingBoxRight),high=Math.max(1,bounds.actualBoundingBoxAscent+bounds.actualBoundingBoxDescent)
    const sx=Math.min(L*.946/wide,fh*1.35/high), sy=Math.min(fh*.865/high,sx*1.65)
    f.save();f.translate(L/2,fh/2);f.scale(sx,sy)
    f.fillStyle=p.ink;f.fillText(copy,bounds.actualBoundingBoxLeft-wide*.5,bounds.actualBoundingBoxAscent-high*.5)
    f.restore()
    // A dry axial join reveals when one printing repeat passes into another.
    f.globalAlpha=.6;f.fillStyle=p.ink;f.fillRect(0,0,L,Math.max(1,r*.009));f.globalAlpha=1
    spin(phase)
  }
  function finish(r,stops){
    const paint=c.createLinearGradient(0,-r,0,r)
    for(const [x,color] of stops)paint.addColorStop(x,color)
    return paint
  }
  function spin(value){
    phase=value
    if(!w||!h)return
    c.clearRect(0,0,w,h)
    c.save();c.translate(w*.5,h*.5)
    c.transform(1,-.068,0,1,0,0)
    const steel=[[0,'#383740'],[.11,'#767587'],[.23,'#f9f8f2'],[.3,'#cccbd1'],[.52,'#737382'],[.56,'#1c1c25'],[.8,'#424049'],[.932,'#a8a9b5'],[1,'#2f2c37']]
    c.fillStyle=finish(r*.24,steel);c.fillRect(-w,-.24*r,w*2,r*.48)
    for(const s of [-1,1]){
      c.save();c.scale(s,1);c.translate(L*.5,0)
      function sleeve(x,width,radius,color){
        c.fillStyle=color;c.fillRect(x,-radius,width,radius*2)
      }
      sleeve(0,.248*r,.423*r,finish(.423*r,steel))
      sleeve(.235*r,.034*r,.421*r,p.ink)
      sleeve(.291*r,.024*r,.245*r,p.ink)
      sleeve(.017*r,.071*r,.909*r,finish(.909*r,steel))
      sleeve(0,.042*r,.973*r,p.ink)
      // Two recessed bolts turn with the shaft.
      for(let k=0;k<2;k++){
        const a=phase*2*Math.PI/3+k*Math.PI+s*.21
        if(Math.cos(a)<0)continue
        c.fillStyle=p.ink
        c.beginPath();c.ellipse(.125*r,.402*r*Math.sin(a),.048*r,Math.max(.5,.057*r*Math.cos(a)),0,0,2*Math.PI);c.fill()
      }
      c.restore()
    }
    const wrap=film.height
    // Cylindrical projection uses arc length, so strokes compress smoothly
    // towards the tangents even during a very slow manual turn.
    b.fillStyle=p.accent;b.fillRect(0,0,L,2*r)
    for(let i=-r;i<r;i++){
      const lo=Math.asin(i/r),hi=Math.asin((i+1)/r)
      const row=((.5+lo*3/(2*Math.PI)-phase)%1+1)%1*wrap
      const length=(hi-lo)*wrap*3/(2*Math.PI)
      if(row+length>wrap)b.drawImage(film,0,0,L,Math.max(.1,row+length-wrap),0,i+r,L,1)
      else b.drawImage(film,0,row,L,Math.max(.1,length),0,i+r,L,1)
    }
    c.drawImage(barrel,-L/2,-r)
    c.fillStyle=finish(r,[[0,'rgba(24,7,24,.82)'],[.082,'rgba(25,4,26,.29)'],[.23,'rgba(255,230,231,.12)'],[.29,'rgba(255,255,255,.21)'],[.4,'rgba(255,255,255,.035)'],[.53,'rgba(255,255,255,0)'],[.79,'rgba(26,3,20,.19)'],[.94,'rgba(26,3,20,.6)'],[1,'rgba(28,0,24,.84)']])
    c.fillRect(-L/2,-r,L,2*r)
    const lip=c.createLinearGradient(-L*.5,0,L*.5,0)
    lip.addColorStop(0,'rgba(0,0,0,.4)');lip.addColorStop(.007,'rgba(255,255,255,.1)');lip.addColorStop(.023,'transparent')
    lip.addColorStop(.985,'transparent');lip.addColorStop(.997,'rgba(0,0,0,.21)');lip.addColorStop(1,'rgba(0,0,0,.51)')
    c.fillStyle=lip;c.fillRect(-L/2,-r,L,2*r)
    c.restore()
  }
  function seek(t){spin(2*t*t*(3-2*t))}
  function play(){api.tween(p.duration,seek)}
  api.on(stage,'pointerdown',e=>{if(e.button)return;api.stop();start={x:e.clientX,phase};moved=false;stage.setPointerCapture(e.pointerId)})
  api.on(stage,'pointermove',e=>{
    if(!start||!stage.hasPointerCapture(e.pointerId))return
    const delta=e.clientX-start.x
    if(Math.abs(delta)>3)moved=true
    if(moved)spin(start.phase+delta*2.35/Math.max(1,measured[0]))
  })
  api.on(stage,'lostpointercapture',()=>{start=null})
  api.on(stage,'click',e=>{
    const from=phase,to=e.detail&&moved?Math.round(phase):Math.round(phase)+1
    api.tween(p.duration*(e.detail&&moved?.25:.63),t=>spin(from+(to-from)*(1-(1-t)**3)))
  })
  api.on(stage,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){api.stop();e.preventDefault();spin(phase+(e.key==='ArrowRight'?.09:-.09))}})
  api.resize(setup)
  root.ownerDocument.fonts?.load('400 154px '+p.font,copy).then(()=>{if(!api.signal.aborted)setup(...measured)}).catch(()=>{})
  return {seek,play}
}
