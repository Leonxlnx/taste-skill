export const meta={
  id:'waterline-proof',title:'Waterline proof',kind:'text',
  tags:['water','reflection','waves'],
  use:'Float the baseline of a masthead just above its broken reflection.',
  interaction:'Tap the water to send ripples out from that point. Enter rocks the title on a passing swell.',
  ratio:1.75,defaults:{text:'Marée',paper:'#d7edf0',ink:'#103e64',accent:'#429bb0',font:'Fraunces, Georgia, serif',duration:2850}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:crosshair;touch-action:manipulation}canvas:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}')
  const sheet=api.el('canvas',{role:'button',tabindex:0,'aria-label':p.text+'. Send a ripple through the reflection.'},root)
  const c=sheet.getContext('2d')
  const plate=document.createElement('canvas'), a=plate.getContext('2d')
  const mirror=document.createElement('canvas'), r=mirror.getContext('2d')
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const type='600 200px '+p.font
  let w=0,h=0,base=0,size=0,tick=0,drop=null,sky,water
  function prepare(){
    if(!w||!h)return
    base=Math.floor(h*.563)
    a.font=type
    const m=a.measureText(word)
    const asc=m.actualBoundingBoxAscent||165,desc=m.actualBoundingBoxDescent||0
    size=Math.min(.817*w/Math.max(1,m.width),.405*h/(asc+desc))
    a.clearRect(0,0,w,h)
    a.save()
    a.textAlign='center';a.fillStyle=p.ink
    a.translate(w/2,base-size*desc-.009*h);a.scale(size,size)
    a.fillText(word,0,0)
    a.restore()
    sky=c.createLinearGradient(0,0,0,base)
    sky.addColorStop(0,p.accent);sky.addColorStop(.9,p.paper)
    water=c.createLinearGradient(0,base,0,h)
    water.addColorStop(0,p.paper);water.addColorStop(.57,p.accent);water.addColorStop(1,p.ink)
    paint(tick,drop)
  }
  function paint(t,point){
    tick=t;drop=point
    if(!water)return
    const tau=Math.PI*2,phase=t*tau, swell=Math.sin(Math.PI*t)**2
    const origin=point?point[0]:.15
    const distance=Math.min(w,h*1.7)
    const offset=Math.min(.038*h,45*size)*swell
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    c.fillStyle=sky;c.globalAlpha=.31;c.fillRect(0,0,w,base);c.globalAlpha=1
    r.clearRect(0,0,w,h)
    // Advect the type along the crest. Each column and its reflection share one source.
    const slice=Math.max(1,Math.round(w/340))
    for(let i=0;i<w;i+=slice){
      const u=i/w
      const angle=Math.abs(u-origin)*7.4-phase*1.75
      const y=offset*(Math.cos(angle)-.38)
      const width=Math.min(slice,w-i)
      c.drawImage(plate,i,0,width,h,i,y,width,h)
      r.drawImage(plate,i,0,width,h,i,y,width,h)
    }
    c.fillStyle=water;c.fillRect(0,base,w,h-base)
    c.save();c.beginPath();c.rect(0,base,w,h-base);c.clip()
    const step=Math.max(1,Math.floor(h/255))
    for(let row=0;row<h-base;row+=step){
      const v=row/Math.max(1,h-base)
      const noise=Math.sin(184*v+phase*2)+.55*Math.cos(394*v-3*phase)+.41*Math.cos(712*v+phase)
      const drift=Math.sin(53*v-phase)+.41*noise
      const shift=distance*(.005+.029*v+.038*swell)*drift
      const y=base-row*.88+distance*(.003+.013*v+.011*swell)*noise
      if(y<0||y>=h) continue
      c.globalAlpha=Math.max(.026,.78-v*.68+.103*noise)
      c.drawImage(mirror,0,y,w,Math.min(2*step,h-y),shift,base+row,w,step)
    }
    c.globalAlpha=1
    if(point&&t>0&&t<1){
      const dx=point[0]*w,dy=point[1]*h
      for(let j=0;j<4;j++){
        const life=(t-j*.061)/.81
        if(life<=0||life>=1)continue
        const reach=distance*(.015+.58*(1-(1-life)**2))
        c.lineWidth=Math.max(.7,h*.004*(1-life))
        c.globalAlpha=.8*(1-life)**2
        for(let side=0;side<2;side++){
          c.strokeStyle=side?p.ink:p.paper
          c.beginPath();c.ellipse(dx,dy+side*c.lineWidth,reach,reach*.18,0,.07,Math.PI*1.97);c.stroke()
        }
      }
    }
    c.restore()
  }
  function seek(t){paint(t,null)}
  function play(){api.tween(p.duration,seek)}
  api.resize((a,b)=>{
    if(a<=0||b<=0)return
    const d=Math.min(devicePixelRatio||1,2,1450/Math.max(a,b))
    sheet.width=plate.width=mirror.width=w=Math.max(1,Math.round(a*d))
    sheet.height=plate.height=mirror.height=h=Math.max(1,Math.round(b*d))
    prepare()
  })
  document.fonts.load(type,word).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  api.on(sheet,'click',e=>{
    const b=sheet.getBoundingClientRect()
    const point=[(e.clientX-b.left)/b.width,Math.max(.63,(e.clientY-b.top)/b.height)]
    api.tween(p.duration,t=>paint(t,point))
  })
  api.on(sheet,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();play()}})
  return {seek,play}
}
